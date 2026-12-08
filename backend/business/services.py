from django.db import IntegrityError, transaction
from django.db.models import F, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from accounts.models import User
from accounts.policy import allowed
from .models import Content, Revision, BusinessEvent, Notification, Enquiry, Application, Asset
from .media_metadata import encode_body
from .policy import can_draft, can_review, content_scope, global_admin, in_department, locked_actor, scoped


class Conflict(APIException):
    status_code = 409
    default_detail = "The record changed or the requested transition is not available."


def event(request, action, kind, object_id, revision=None, actor=None, *, department):
    BusinessEvent.objects.create(actor=actor, department=department, action=action, object_kind=kind, object_id=object_id,
                                 revision=revision, request_id=getattr(request,"request_id",None))


def notify(recipient_id, action, object_id, department):
    Notification.objects.create(recipient_id=recipient_id,action=action,object_id=object_id,department=department)


def snapshot_data(data,kind):
    snapshot = {key:data[key] for key in ("title","summary","body","closes_at")}
    if kind == "vacancy" and snapshot["closes_at"] is None:
        raise ValidationError("A vacancy requires a closing date.")
    if kind != "vacancy" and snapshot["closes_at"] is not None:
        raise ValidationError("Only vacancies have a closing date.")
    snapshot["body"] = encode_body(kind, snapshot["body"], data.get("publication"))
    return snapshot


def check_version(item, data):
    if item.version != data["version"]:
        raise Conflict()


@transaction.atomic
def create_content(request,data):
    actor = locked_actor(request)
    if not can_draft(actor,data["kind"]) or not in_department(actor,data["department"]):
        raise PermissionDenied()
    if data["department"] == "all-staff" and (data["kind"] != "staff" or not global_admin(actor)):
        raise PermissionDenied()
    if data["kind"] == "vacancy" and data["department"] != "hr":
        raise ValidationError("Vacancies belong to the HR department.")
    snapshot = snapshot_data(data,data["kind"])
    try:
        with transaction.atomic():
            item = Content.objects.create(kind=data["kind"], slug=data["slug"], department=data["department"],created_by=actor)
            Revision.objects.create(item=item,number=1,author=actor,**snapshot)
    except IntegrityError as exc:
        raise Conflict("That content identifier is already in use.") from exc
    event(request,"content_created","content",item.pk,1,actor,department=item.department)
    return item


@transaction.atomic
def revise_content(request,pk,data):
    actor = locked_actor(request)
    item = get_object_or_404(content_scope(Content.objects.select_for_update(),actor),pk=pk)
    check_version(item,data)
    if not can_draft(actor,item.kind):
        raise PermissionDenied()
    if item.state not in ("draft","published"):
        raise Conflict()
    item.revision += 1
    item.version += 1
    item.state = "draft"
    Revision.objects.create(item=item,number=item.revision,author=actor,**snapshot_data(data,item.kind))
    item.save()
    event(request,"content_revised","content",item.pk,item.revision,actor,department=item.department)
    return item


@transaction.atomic
def transition_content(request,pk,data):
    actor = locked_actor(request)
    item = get_object_or_404(content_scope(Content.objects.select_for_update(),actor),pk=pk)
    check_version(item,data)
    revision = Revision.objects.get(item=item,number=item.revision)
    action = data["action"]
    if action == "submit":
        if not can_draft(actor,item.kind):
            raise PermissionDenied()
        if item.state != "draft":
            raise Conflict()
        item.state = "review"
        reviewers = User.objects.filter(is_active=True).filter(
            Q(role=User.Role.APPROVER,department=item.department) |
            Q(role=User.Role.SUPER_ADMIN,is_staff=True,is_superuser=True)
        ).exclude(pk=revision.author_id)
        for recipient in reviewers.values_list("pk",flat=True):
            notify(recipient,"content_review_requested",item.pk,item.department)
    else:
        if not can_review(actor) or actor.pk == revision.author_id:
            raise PermissionDenied("A distinct authorised reviewer is required.")
        if action == "approve" and item.state == "review":
            item.state = "approved"
        elif action == "return" and item.state in ("review","approved"):
            item.state = "draft"
        elif action == "publish" and item.state == "approved":
            if item.kind == "vacancy" and (revision.closes_at is None or revision.closes_at <= timezone.now()):
                raise Conflict("Vacancy closing date has passed.")
            item.state = "published"
            item.published_version = item.revision
            item.published_at = timezone.now()
        elif action == "archive" and item.published_version is not None:
            item.state = "archived"
            item.published_version = None
            item.published_at = None
        else:
            raise Conflict()
        notify(revision.author_id,"content_"+action,item.pk,item.department)
    item.version += 1
    item.save()
    event(request,"content_"+action,"content",item.pk,item.revision,actor,department=item.department)
    return item


def published_revisions(staff=False):
    qs = Revision.objects.select_related("item").filter(number=F("item__published_version")).exclude(item__state="archived")
    return qs.filter(item__kind="staff") if staff else qs.exclude(item__kind="staff")


@transaction.atomic
def change_enquiry(request,pk,data):
    actor = locked_actor(request)
    if not allowed(actor,"enquiries.manage"):
        raise PermissionDenied()
    obj = get_object_or_404(scoped(Enquiry.objects.select_for_update(),actor),pk=pk)
    check_version(obj,data)
    if "assignee" in data:
        if not global_admin(actor) and actor.role != User.Role.CORPORATE_ADMIN:
            raise PermissionDenied()
        assignee = None
        if data["assignee"]:
            assignee = User.objects.filter(pk=data["assignee"],is_active=True,department=obj.department).first()
            if not assignee or not allowed(assignee,"enquiries.manage"):
                raise ValidationError("Assignee is not eligible for this department.")
        obj.assignee = assignee
        if assignee:
            notify(assignee.pk,"enquiry_assigned",obj.pk,obj.department)
    if "status" in data:
        transitions={"new":{"in_progress"},"in_progress":{"resolved"},"resolved":{"in_progress","closed"},"closed":set()}
        if data["status"] not in transitions[obj.status]:
            raise Conflict()
        obj.status=data["status"]
    obj.version += 1
    obj.save()
    event(request,"enquiry_updated","enquiry",obj.pk,actor=actor,department=obj.department)
    return obj


@transaction.atomic
def change_application(request,pk,data):
    actor=locked_actor(request)
    if not allowed(actor,"careers.manage"):
        raise PermissionDenied()
    obj=get_object_or_404(scoped(Application.objects.select_for_update(),actor),pk=pk)
    check_version(obj,data)
    transitions={"received":{"reviewing"},"reviewing":{"shortlisted","rejected"},"shortlisted":{"closed","rejected"},"rejected":{"closed"},"closed":set()}
    if data["status"] not in transitions[obj.status]:
        raise Conflict()
    obj.status=data["status"]
    obj.version+=1
    obj.save()
    event(request,"application_updated","application",obj.pk,actor=actor,department=obj.department)
    return obj


@transaction.atomic
def register_asset(request,data):
    actor=locked_actor(request)
    if not can_draft(actor,data["purpose"]) or not in_department(actor,data["department"]):
        raise PermissionDenied()
    # This is a quarantine reservation, not proof of a stored or scanned file.
    import uuid
    obj=Asset.objects.create(**data,object_key="quarantine/"+uuid.uuid4().hex,created_by=actor)
    event(request,"asset_reserved","asset",obj.pk,actor=actor,department=obj.department)
    return obj
