"""Explicit, deny-by-default capability policy; role labels alone grant nothing."""
from rest_framework.permissions import BasePermission
from .models import User

ROLE_CAPABILITIES = {
    User.Role.SUPER_ADMIN: frozenset({"account.read", "accounts.manage", "audit.read", "content.draft", "content.approve", "projects.manage", "careers.manage", "enquiries.manage", "hse.manage", "staff.read"}),
    User.Role.CORPORATE_ADMIN: frozenset({"account.read", "projects.manage", "enquiries.manage", "staff.read"}),
    User.Role.EDITOR: frozenset({"account.read", "content.draft", "staff.read"}),
    User.Role.APPROVER: frozenset({"account.read", "content.approve", "staff.read"}),
    User.Role.HR_ADMIN: frozenset({"account.read", "careers.manage", "staff.read"}),
    User.Role.HSE_OFFICER: frozenset({"account.read", "hse.manage", "staff.read"}),
    User.Role.OPERATIONS_EDITOR: frozenset({"account.read", "projects.manage", "staff.read"}),
    User.Role.ENQUIRY_OFFICER: frozenset({"account.read", "enquiries.manage", "staff.read"}),
    User.Role.STAFF: frozenset({"account.read", "staff.read"}),
    User.Role.AUDITOR: frozenset({"account.read", "audit.read", "staff.read"}),
}


def privileged(user):
    return user.is_staff or user.is_superuser or user.role != User.Role.STAFF


def allowed(user, capability):
    if not user.is_authenticated or not user.is_active:
        return False
    if user.role == User.Role.SUPER_ADMIN and not (user.is_superuser and user.is_staff):
        return False
    return capability in ROLE_CAPABILITIES.get(user.role, frozenset())


class HasCapability(BasePermission):
    def has_permission(self, request, view):
        capability = getattr(view, "required_capability", None)
        return capability is not None and allowed(request.user, capability)
