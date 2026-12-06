from django.http import JsonResponse
from django.db import connection, DatabaseError
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from accounts.policy import allowed, ROLE_CAPABILITIES
from business.policy import KINDS, can_draft, can_review, global_admin
from accounts.models import SecurityEvent


@never_cache
@require_GET
def health(request):
    # Liveness only: no database credentials, versions, hostnames or queries.
    return JsonResponse({"status": "ok"})


@api_view(["GET"])
def current_account(request):
    if not allowed(request.user, 'account.read'):
        raise PermissionDenied()
    response = Response({
        "id": str(request.user.pk),
        "name": request.user.name,
        "role": request.user.role,
        "department": request.user.department,
        "capabilities": sorted(ROLE_CAPABILITIES.get(request.user.role, ())),
        "draft_kinds": [kind for kind in KINDS if can_draft(request.user,kind)],
        "can_review": can_review(request.user),
        "global_scope": global_admin(request.user),
    })
    response["Cache-Control"] = "private, no-store"
    return response


@api_view(["GET"])
def security_events(request):
    if not allowed(request.user, "audit.read") or not global_admin(request.user):
        raise PermissionDenied()
    records = list(SecurityEvent.objects.order_by("-created_at", "-id").values(
        "id", "created_at", "action", "actor_id", "subject_id", "request_id")[:100])
    response = Response({"records": records})
    response["Cache-Control"] = "private, no-store"
    return response


@never_cache
@require_GET
def readiness(request):
    try:
        with connection.cursor() as cur:
            cur.execute("SELECT to_regclass('public.business_legacyimportreceipt') IS NOT NULL, to_regclass('public.accounts_securityevent') IS NOT NULL")
            if not all(cur.fetchone()):
                return JsonResponse({"status":"unavailable"},status=503)
            cur.execute("SELECT EXISTS(SELECT 1 FROM django_migrations WHERE app='business' AND name='0007_security_audit_integrity')")
            if not cur.fetchone()[0]:
                return JsonResponse({"status":"unavailable"},status=503)
    except DatabaseError:
        return JsonResponse({"status":"unavailable"},status=503)
    return JsonResponse({"status":"ready"})
