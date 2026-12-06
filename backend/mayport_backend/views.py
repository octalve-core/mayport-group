from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from accounts.policy import allowed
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
    })
    response["Cache-Control"] = "no-store"
    return response


@api_view(["GET"])
def security_events(request):
    if not allowed(request.user, "audit.read"):
        raise PermissionDenied()
    records = list(SecurityEvent.objects.order_by("-created_at", "-id").values(
        "id", "created_at", "action", "actor_id", "subject_id", "request_id")[:100])
    response = Response({"records": records})
    response["Cache-Control"] = "private, no-store"
    return response
