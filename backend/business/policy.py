"""Capability plus exact department checks. Never trust a request-supplied role."""
from django.db.models import Q
from rest_framework.exceptions import PermissionDenied
from accounts.models import User, Passkey
from accounts.policy import allowed, privileged
from accounts.security import role_binding

DEPARTMENTS = ("corporate", "communications", "operations", "hse", "hr", "procurement", "general")
KINDS = ("page", "service", "project", "news", "media", "document", "vacancy", "staff")
CATEGORY_DEPARTMENT = {"service":"operations", "partnership":"corporate", "vendor":"procurement",
                       "media":"communications", "career":"hr", "general":"general"}

def global_admin(user):
    return allowed(user, "accounts.manage")

def scoped(queryset, user, field="department"):
    if global_admin(user):
        return queryset
    if user.department not in DEPARTMENTS:
        return queryset.none()
    return queryset.filter(**{field:user.department})

def in_department(user, department):
    return global_admin(user) or (user.department in DEPARTMENTS and user.department == department)

def can_draft(user, kind):
    if kind not in KINDS:
        return False
    if global_admin(user):
        return True
    if kind in ("service","project"):
        return allowed(user,"projects.manage")
    if kind == "vacancy":
        return allowed(user,"careers.manage")
    if kind == "staff":
        return user.role == User.Role.CORPORATE_ADMIN and allowed(user,"staff.read")
    return allowed(user,"content.draft") or (kind == "page" and allowed(user,"hse.manage") and user.department == "hse")

def can_review(user):
    return allowed(user,"content.approve")

def content_scope(queryset,user):
    if global_admin(user):
        return queryset
    permitted = [kind for kind in KINDS if can_draft(user,kind) or can_review(user)]
    return scoped(queryset,user).filter(kind__in=permitted)

def locked_actor(request):
    # Called inside a transaction; serialize business mutations with offboarding/recovery.
    before = request.user
    current = User.objects.select_for_update().filter(pk=before.pk).first()
    if (not current or not current.is_active or current.security_stamp != before.security_stamp
        or current.password != before.password or role_binding(current) != role_binding(before)
        or current.department != before.department):
        raise PermissionDenied()
    if privileged(current):
        credential = request.session.get("passkey")
        if not credential or not Passkey.objects.filter(pk=credential,user=current,revoked_at__isnull=True).exists():
            raise PermissionDenied()
    return current
