"""Explicit API contracts. No generic writable model serializers or delete routes."""
from django.conf import settings
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.cache import never_cache
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from accounts.policy import allowed
from .models import Content, Revision, Enquiry, Application, Asset, Notification, BusinessEvent
from .media_metadata import decode_body
from .policy import KINDS, content_scope, scoped, global_admin, DEPARTMENTS, locked_actor, can_draft, can_review
from .serializers import (CreateContent, ReviseContent, ContentAction, PageQuery, EnquiryChange,
                          ApplicationChange, RegisterAsset, StrictSerializer)
from .services import (create_content, revise_content, transition_content, published_revisions,
                       change_enquiry, change_application, register_asset, event)


class BusinessEnabled(BasePermission):
    def has_permission(self, request, view):
        if not settings.MAYPORT_BUSINESS_ENABLED:
            raise NotFound()
        return True


def validated(serializer, data):
    form = serializer(data=data)
    form.is_valid(raise_exception=True)
    return form.validated_data


def require_capability(request, capability):
    if not allowed(request.user,capability):
        raise PermissionDenied()


def page_response(request,qs,render,ordering=("-created_at","-id")):
    number = validated(PageQuery,request.query_params.dict())["page"]
    offset = (number-1)*50
    batch = list(qs.order_by(*ordering)[offset:offset+51])
    return Response({"results":[render(row) for row in batch[:50]],"next_page":number+1 if len(batch)>50 else None})


def content_record(obj):
    return {"id":str(obj.pk),"kind":obj.kind,"slug":obj.slug,"department":obj.department,
            "state":obj.state,"revision":obj.revision,"version":obj.version,
            "published_version":obj.published_version,"published_at":obj.published_at,
            "updated_at":obj.updated_at}


def revision_record(row, private=False, summary_only=False):
    payload={"title":row.title,"summary":row.summary,"body":row.body,"closes_at":row.closes_at,"revision":row.number}
    body, publication = decode_body(row.item.kind, row.body)
    payload["body"] = body
    if publication is not None:
        payload["publication"] = publication
    if summary_only:
        payload.pop("body")
    if private:
        payload.update({"author_id":str(row.author_id),"created_at":row.created_at})
    else:
        payload.update({"id":str(row.item_id),"kind":row.item.kind,"slug":row.item.slug,"published_at":row.item.published_at})
    return payload


def enquiry_record(obj):
    return {"id":str(obj.pk),"category":obj.category,"department":obj.department,"name":obj.name,
            "email":obj.email,"phone":obj.phone,"organisation":obj.organisation,"message":obj.message,
            "status":obj.status,"version":obj.version,"assignee_id":str(obj.assignee_id) if obj.assignee_id else None,
            "submitted_at":obj.submitted_at}


def application_record(obj):
    return {"id":str(obj.pk),"vacancy_id":str(obj.vacancy_id),"vacancy_revision_id":str(obj.vacancy_revision_id),
            "department":obj.department,"name":obj.name,"email":obj.email,"phone":obj.phone,"statement":obj.statement,"cv_url":obj.cv_url,
            "status":obj.status,"version":obj.version,"submitted_at":obj.submitted_at}


def asset_record(obj):
    # Internal object keys are not public URLs or client upload grants.
    return {"id":str(obj.pk),"department":obj.department,"purpose":obj.purpose,"filename":obj.filename,
            "mime_type":obj.mime_type,"size":obj.size,"sha256":obj.sha256,"state":obj.state,"created_at":obj.created_at}


def public_queryset(kind):
    if kind not in KINDS or kind == "staff":
        raise NotFound()
    qs=published_revisions().filter(item__kind=kind)
    if kind == "vacancy":
        qs=qs.filter(closes_at__gt=timezone.now())
    return qs


@never_cache
@api_view(["GET"])
@authentication_classes([])
@permission_classes([BusinessEnabled])
def public_content(request,kind):
    return page_response(request,public_queryset(kind),lambda row:revision_record(row,summary_only=True),("-item__published_at","-id"))


@never_cache
@api_view(["GET"])
@authentication_classes([])
@permission_classes([BusinessEnabled])
def public_detail(request,kind,slug):
    return Response(revision_record(get_object_or_404(public_queryset(kind),item__slug=slug)))


@never_cache
@api_view(["GET","POST"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def content_collection(request):
    if request.method == "POST":
        return Response(content_record(create_content(request,validated(CreateContent,request.data))),status=201)
    if not can_review(request.user) and not any(can_draft(request.user,kind) for kind in KINDS):
        raise PermissionDenied()
    return page_response(request,content_scope(Content.objects.all(),request.user),content_record,("-updated_at","-id"))


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def content_detail(request,pk):
    item=get_object_or_404(content_scope(Content.objects.all(),request.user),pk=pk)
    row=Revision.objects.get(item=item,number=item.revision)
    return Response({**content_record(item),"current":revision_record(row,private=True)})


@never_cache
@api_view(["GET","POST"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def content_revisions(request,pk):
    if request.method == "POST":
        return Response(content_record(revise_content(request,pk,validated(ReviseContent,request.data))),status=201)
    item=get_object_or_404(content_scope(Content.objects.all(),request.user),pk=pk)
    return page_response(request,Revision.objects.filter(item=item),lambda row:revision_record(row,private=True),("-number",))


@never_cache
@api_view(["POST"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def content_action(request,pk):
    return Response(content_record(transition_content(request,pk,validated(ContentAction,request.data))))


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def staff_resources(request):
    return page_response(request,staff_queryset(request),lambda row:revision_record(row,summary_only=True),("-item__published_at","-id"))


def staff_queryset(request):
    require_capability(request,"staff.read")
    qs=published_revisions(staff=True)
    if not global_admin(request.user):
        departments=["all-staff"]
        if request.user.department in DEPARTMENTS:
            departments.append(request.user.department)
        qs=qs.filter(item__department__in=departments)
    return qs


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def staff_detail(request,slug):
    return Response(revision_record(get_object_or_404(staff_queryset(request),item__slug=slug)))


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def enquiries(request):
    require_capability(request,"enquiries.manage")
    return page_response(request,scoped(Enquiry.objects.all(),request.user),enquiry_record,("-submitted_at","-id"))


@never_cache
@api_view(["GET","PATCH"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def enquiry_detail(request,pk):
    require_capability(request,"enquiries.manage")
    if request.method=="PATCH":
        return Response(enquiry_record(change_enquiry(request,pk,validated(EnquiryChange,request.data))))
    return Response(enquiry_record(get_object_or_404(scoped(Enquiry.objects.all(),request.user),pk=pk)))


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def applications(request):
    require_capability(request,"careers.manage")
    return page_response(request,scoped(Application.objects.all(),request.user),application_record,("-submitted_at","-id"))


@never_cache
@api_view(["GET","PATCH"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def application_detail(request,pk):
    require_capability(request,"careers.manage")
    if request.method=="PATCH":
        return Response(application_record(change_application(request,pk,validated(ApplicationChange,request.data))))
    return Response(application_record(get_object_or_404(scoped(Application.objects.all(),request.user),pk=pk)))


@never_cache
@api_view(["GET","POST"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def assets(request):
    if request.method=="POST":
        return Response(asset_record(register_asset(request,validated(RegisterAsset,request.data))),status=201)
    permitted=[kind for kind in ("media","document","staff") if can_draft(request.user,kind)]
    if not permitted:
        raise PermissionDenied()
    return page_response(request,scoped(Asset.objects.filter(purpose__in=permitted),request.user),asset_record)


def notification_record(obj):
    return {"id":str(obj.pk),"action":obj.action,"object_id":str(obj.object_id),"read_at":obj.read_at,"created_at":obj.created_at}


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def notifications(request):
    require_capability(request,"staff.read")
    return page_response(request,scoped(Notification.objects.filter(recipient=request.user),request.user),notification_record)


@never_cache
@api_view(["POST"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def notification_read(request,pk):
    validated(StrictSerializer,request.data)
    with transaction.atomic():
        actor=locked_actor(request)
        if not allowed(actor,"staff.read"):
            raise PermissionDenied()
        obj=get_object_or_404(scoped(Notification.objects.select_for_update().filter(recipient=actor),actor),pk=pk)
        if obj.read_at is None:
            obj.read_at=timezone.now()
            obj.save(update_fields=["read_at"])
        return Response(notification_record(obj))


@never_cache
@api_view(["GET"])
@permission_classes([BusinessEnabled,IsAuthenticated])
def business_events(request):
    require_capability(request,"audit.read")
    return page_response(request,scoped(BusinessEvent.objects.all(),request.user),
        lambda row:{"id":str(row.pk),"action":row.action,"department":row.department,"object_kind":row.object_kind,
                    "object_id":str(row.object_id),"actor_id":str(row.actor_id) if row.actor_id else None,
                    "revision":row.revision,"request_id":str(row.request_id) if row.request_id else None,"created_at":row.created_at})
