from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET
from rest_framework.decorators import api_view
from rest_framework.response import Response


@never_cache
@require_GET
def health(request):
    # Liveness only: no database credentials, versions, hostnames or queries.
    return JsonResponse({"status": "ok"})


@api_view(["GET"])
def current_account(request):
    response = Response({
        "id": str(request.user.pk),
        "name": request.user.name,
        "role": request.user.role,
    })
    response["Cache-Control"] = "no-store"
    return response
