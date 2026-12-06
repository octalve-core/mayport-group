"""Anonymous intake is deliberately isolated from authenticated DRF endpoints."""
import http.client
import json
from urllib.parse import urlencode
from django.conf import settings
from django.core.exceptions import RequestDataTooBig
from django.db import DatabaseError, transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST
from accounts.security import throttle, spend
from .models import Content, Revision, Enquiry, Application
from .policy import CATEGORY_DEPARTMENT
from .serializers import EnquiryIntake, ApplicationIntake
from .services import event


def enabled():
    return settings.MAYPORT_BUSINESS_ENABLED and settings.MAYPORT_PUBLIC_INTAKE_ENABLED


def error(status, message="Request could not be accepted."):
    return JsonResponse({"detail":message},status=status)


def verify_turnstile(token, action):
    # Fixed TLS endpoint, no redirects, no caller-supplied hosts, no token logging.
    conn=http.client.HTTPSConnection("challenges.cloudflare.com",timeout=5)
    try:
        conn.request("POST","/turnstile/v0/siteverify",
                     body=urlencode({"secret":settings.MAYPORT_TURNSTILE_SECRET,"response":token}),
                     headers={"Content-Type":"application/x-www-form-urlencoded"})
        response=conn.getresponse()
        if response.status != 200:
            return False
        data=json.loads(response.read(16385))
        return (isinstance(data,dict) and data.get("success") is True
                and data.get("hostname")==settings.MAYPORT_TURNSTILE_HOSTNAME
                and data.get("action")==action)
    except (OSError,ValueError,http.client.HTTPException):
        return False
    finally:
        conn.close()


@never_cache
@require_GET
def csrf_token(request):
    if not enabled():
        return error(404)
    return JsonResponse({"csrf_token":get_token(request),"privacy_version":settings.MAYPORT_PRIVACY_VERSION})


def prepare(request,serializer,action):
    if not enabled():
        return None,error(404)
    if request.content_type!="application/json":
        return None,error(415)
    try:
        if len(request.body)>32768:
            return None,error(413)
        data=json.loads(request.body)
    except RequestDataTooBig:
        return None,error(413)
    except (ValueError,UnicodeError,RecursionError):
        return None,error(400)
    form=serializer(data=data)
    if not form.is_valid():
        return None,error(400)
    data=form.validated_data
    if data["privacy_version"]!=settings.MAYPORT_PRIVACY_VERSION:
        return None,error(400,"Review the current privacy notice before submitting.")
    token=data.pop("turnstile_token")
    try:
        delay=throttle(request,action,data["email"])
        if delay:
            response=error(429,"Too many requests. Try again later.")
            response["Retry-After"]=str(delay)
            return None,response
        # Local replay protection even if the external token service is eventually consistent.
        if spend("public-intake-token",token,1,600):
            return None,error(422,"Security verification failed.")
    except DatabaseError:
        return None,error(503)
    if not verify_turnstile(token,action):
        return None,error(422,"Security verification failed.")
    return data,None


@never_cache
@csrf_protect
@require_POST
def submit_enquiry(request):
    data,response=prepare(request,EnquiryIntake,"mayport-enquiry")
    if response is not None:
        return response
    with transaction.atomic():
        obj=Enquiry.objects.create(department=CATEGORY_DEPARTMENT[data["category"]],**data)
        event(request,"enquiry_received","enquiry",obj.pk,department=obj.department)
    return JsonResponse({"reference":str(obj.pk),"status":"received"},status=201)


@never_cache
@csrf_protect
@require_POST
def submit_application(request):
    data,response=prepare(request,ApplicationIntake,"mayport-application")
    if response is not None:
        return response
    with transaction.atomic():
        item=Content.objects.select_for_update().filter(pk=data.pop("vacancy"),kind="vacancy",
                department="hr",published_version__isnull=False).exclude(state="archived").first()
        if not item:
            return error(404)
        revision=Revision.objects.filter(item=item,number=item.published_version,closes_at__gt=timezone.now()).first()
        if not revision:
            return error(409,"This vacancy is no longer accepting applications.")
        obj=Application.objects.create(vacancy=item,vacancy_revision=revision,department=item.department,**data)
        event(request,"application_received","application",obj.pk,department=obj.department)
    return JsonResponse({"reference":str(obj.pk),"status":"received"},status=201)
