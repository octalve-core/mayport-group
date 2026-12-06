import hmac
import json
import logging
import time
from uuid import uuid4
from django.conf import settings
from django.http import JsonResponse

logger=logging.getLogger("mayport.operations")

def route_class(path):
    for prefix,name in (("/api/v1/auth/","auth"),("/api/v1/business/public/","public_intake_or_content"),
                        ("/api/v1/business/","business"),("/api/v1/accounts/","account"),
                        ("/api/v1/audit/","audit"),("/api/v1/health/","health"),("/api/v1/ready/","readiness")):
        if path.startswith(prefix):
            return name
    return "other"

class RequestIDMiddleware:
    """Server-generated correlation and privacy-minimised operational logging."""
    def __init__(self,get_response):
        self.get_response=get_response
    def __call__(self,request):
        request.request_id=str(uuid4())
        start=time.monotonic()
        response=self.get_response(request)
        response["X-Request-ID"]=request.request_id
        response["Cache-Control"]="private, no-store"
        if settings.ENVIRONMENT in ("staging","production"):
            logger.info(json.dumps({"event":"request_completed","request_id":request.request_id,
                "route":route_class(request.path),"method":request.method if request.method in ("GET","POST","PATCH","HEAD","OPTIONS") else "other",
                "status":response.status_code,"duration_ms":round((time.monotonic()-start)*1000)}))
        return response

class GatewayBoundaryMiddleware:
    """Authenticate the server-to-server hop; never use browser-supplied origin as authentication."""
    def __init__(self,get_response):
        self.get_response=get_response
    def __call__(self,request):
        if settings.MAYPORT_GATEWAY_REQUIRED and request.path != "/api/v1/health/":
            supplied=request.headers.get("X-Mayport-Gateway","")
            expected=settings.MAYPORT_GATEWAY_SECRET
            if not expected or len(supplied)>256 or not hmac.compare_digest(supplied.encode(),expected.encode()):
                return JsonResponse({"detail":"Request could not be accepted."},status=403)
            request.mayport_gateway_verified=True
        return self.get_response(request)
