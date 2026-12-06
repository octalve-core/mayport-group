"""CSRF-protected browser authentication. No Basic/JWT or public registration."""
import json
import re
import secrets
import uuid
from datetime import timedelta

from django.conf import settings
from django.core.exceptions import RequestDataTooBig
from django.contrib.auth import authenticate, logout
from django.db import DatabaseError, IntegrityError, transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_GET, require_POST
from webauthn import generate_authentication_options, generate_registration_options, options_to_json, verify_authentication_response, verify_registration_response
from webauthn.helpers import base64url_to_bytes
from webauthn.helpers.exceptions import WebAuthnException
from webauthn.helpers.structs import AuthenticatorSelectionCriteria, PublicKeyCredentialDescriptor, UserVerificationRequirement

from .models import Ceremony, EnrollmentGrant, Passkey, User
from .policy import privileged
from .security import audit, digest, establish_session, fingerprint, invalidate, role_binding, throttle


def denied(status=403):
    return JsonResponse({"detail": "Authentication could not be completed."}, status=status)


def payload(request, fields):
    if request.content_type != "application/json":
        return None
    try:
        raw = request.body
        data = json.loads(raw) if len(raw) <= 32768 else None
    except (ValueError, UnicodeError, RequestDataTooBig, RecursionError):
        return None
    return data if isinstance(data, dict) and set(data) == set(fields) else None


def limited(request, scope, identifier=None):
    try:
        wait = throttle(request, scope, identifier)
    except DatabaseError:
        return denied(503)
    if wait:
        response = denied(429)
        response["Retry-After"] = str(wait)
        return response
    return None


def valid_text(value, maximum):
    return isinstance(value, str) and 0 < len(value) <= maximum


def password_binding(user):
    return fingerprint("ceremony-password-role", user.password + ":" + role_binding(user))


def begin(request, user, purpose, options):
    # Fresh anonymous session, bound to a single short-lived server-side challenge.
    request.session.flush()
    nonce = secrets.token_urlsafe(32)
    request.session["ceremony_nonce"] = nonce
    request.session.set_expiry(300)
    record = Ceremony.objects.create(
        user=user, purpose=purpose, challenge=options.challenge,
        binding=digest(nonce.encode()), security_stamp=user.security_stamp,
        password_binding=password_binding(user),
        expires_at=timezone.now() + timedelta(minutes=2))
    return JsonResponse({"challenge_id": str(record.pk), "public_key": json.loads(options_to_json(options)),
                         "status": "passkey_required"})


@never_cache
@require_GET
def csrf_token(request):
    if not settings.MAYPORT_AUTH_ENABLED:
        return denied(404)
    return JsonResponse({"csrf_token": get_token(request)})


@never_cache
@csrf_protect
@require_POST
def sign_in(request):
    if not settings.MAYPORT_AUTH_ENABLED:
        return denied(404)
    data = payload(request, ("email", "password"))
    if not data or not valid_text(data["email"], 320) or not valid_text(data["password"], 1024):
        return denied(400)
    email = data["email"].strip().lower()
    if not email or len(email) > 320:
        return denied(400)
    limit = limited(request, "login", email)
    if limit:
        return limit
    user = authenticate(request, email=email, password=data["password"])
    if user is None:
        audit("login_denied", request=request)
        return denied()
    with transaction.atomic():
        current = User.objects.select_for_update().get(pk=user.pk)
        if not current.is_active or current.password != user.password:
            return denied()
        if privileged(current):
            credentials = list(Passkey.objects.filter(user=current, revoked_at__isnull=True))
            if not credentials:
                return denied()
            options = generate_authentication_options(
                rp_id=settings.MAYPORT_RP_ID, timeout=120000,
                allow_credentials=[PublicKeyCredentialDescriptor(id=bytes(c.credential_id)) for c in credentials],
                user_verification=UserVerificationRequirement.REQUIRED)
            return begin(request, current, "login", options)
        establish_session(request, current)
        audit("login_success", actor=current.pk, subject=current.pk, request=request)
        return JsonResponse({"status": "authenticated"})


@never_cache
@csrf_protect
@require_POST
def enrollment_begin(request):
    if not settings.MAYPORT_AUTH_ENABLED:
        return denied(404)
    data = payload(request, ("code", "password"))
    if not data or not isinstance(data["code"], str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}", data["code"]) or not valid_text(data["password"], 1024):
        return denied(400)
    code_digest = digest(data["code"].encode())
    limit = limited(request, "enrollment", code_digest)
    if limit:
        return limit
    candidate = EnrollmentGrant.objects.filter(digest=code_digest).values_list("user_id", flat=True).first()
    if candidate is None:
        return denied()
    with transaction.atomic():
        user = User.objects.select_for_update().get(pk=candidate)
        grant = EnrollmentGrant.objects.select_for_update().filter(digest=code_digest, user=user,
            used_at__isnull=True, expires_at__gt=timezone.now()).first()
        if not grant or not user.is_active or not privileged(user) or not user.check_password(data["password"]):
            return denied()
        grant.used_at = timezone.now()
        grant.save(update_fields=["used_at"])
        options = generate_registration_options(
            rp_id=settings.MAYPORT_RP_ID, rp_name="Mayport", user_id=user.pk.bytes,
            user_name=user.email, user_display_name=user.name, timeout=120000,
            authenticator_selection=AuthenticatorSelectionCriteria(user_verification=UserVerificationRequirement.REQUIRED))
        return begin(request, user, "enroll", options)


def finish(request, purpose):
    if not settings.MAYPORT_AUTH_ENABLED:
        return denied(404)
    data = payload(request, ("challenge_id", "credential"))
    if not data or not isinstance(data["credential"], dict):
        return denied(400)
    try:
        key = uuid.UUID(data["challenge_id"])
    except (ValueError, AttributeError, TypeError):
        return denied(400)
    limit = limited(request, "ceremony", str(key))
    if limit:
        return limit
    nonce = request.session.get("ceremony_nonce", "")
    if not nonce:
        return denied()
    candidate = Ceremony.objects.filter(pk=key, purpose=purpose).values_list("user_id", flat=True).first()
    if candidate is None:
        return denied()
    with transaction.atomic():
        user = User.objects.select_for_update().get(pk=candidate)
        record = Ceremony.objects.select_for_update().filter(pk=key, user=user, purpose=purpose,
            binding=digest(nonce.encode()), used_at__isnull=True, expires_at__gt=timezone.now()).first()
        if not record:
            return denied()
        record.used_at = timezone.now()
        record.save(update_fields=["used_at"])
        if not user.is_active or not privileged(user) or record.security_stamp != user.security_stamp or record.password_binding != password_binding(user):
            return denied()
        try:
            if purpose == "enroll":
                verified = verify_registration_response(
                    credential=data["credential"], expected_challenge=bytes(record.challenge),
                    expected_rp_id=settings.MAYPORT_RP_ID, expected_origin=settings.MAYPORT_WEBAUTHN_ORIGIN,
                    require_user_verification=True)
                with transaction.atomic():
                    Passkey.objects.create(user=user, credential_digest=digest(verified.credential_id),
                        credential_id=verified.credential_id, public_key=verified.credential_public_key,
                        sign_count=verified.sign_count)
                invalidate(user)
                request.session.flush()
                audit("passkey_enrolled", subject=user.pk, request=request)
                return JsonResponse({"status": "enrolled"})
            identifier = data["credential"].get("id")
            if not valid_text(identifier, 2048):
                return denied()
            raw_id = base64url_to_bytes(identifier)
            credential = Passkey.objects.select_for_update().filter(user=user,
                credential_digest=digest(raw_id), revoked_at__isnull=True).first()
            if not credential:
                return denied()
            verified = verify_authentication_response(
                credential=data["credential"], expected_challenge=bytes(record.challenge),
                expected_rp_id=settings.MAYPORT_RP_ID, expected_origin=settings.MAYPORT_WEBAUTHN_ORIGIN,
                credential_public_key=bytes(credential.public_key), credential_current_sign_count=credential.sign_count,
                require_user_verification=True)
            if verified.credential_id != bytes(credential.credential_id):
                return denied()
            credential.sign_count = verified.new_sign_count
            credential.save(update_fields=["sign_count"])
            establish_session(request, user, credential)
            audit("passkey_login_success", actor=user.pk, subject=user.pk, request=request)
            return JsonResponse({"status": "authenticated"})
        except (WebAuthnException, ValueError, TypeError, KeyError, IntegrityError, OverflowError):
            audit("ceremony_denied", subject=user.pk, request=request)
            return denied()


@never_cache
@csrf_protect
@require_POST
def login_finish(request):
    return finish(request, "login")


@never_cache
@csrf_protect
@require_POST
def enrollment_finish(request):
    return finish(request, "enroll")


@never_cache
@csrf_protect
@require_POST
def sign_out(request):
    if request.user.is_authenticated:
        audit("logout", actor=request.user.pk, subject=request.user.pk, request=request)
    logout(request)
    return JsonResponse({"status": "signed_out"})
