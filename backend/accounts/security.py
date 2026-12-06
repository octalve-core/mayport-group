"""Adapted from Console's durable throttle and revocation patterns, not its JWT code."""
import hashlib
import hmac
import ipaddress
import secrets
import uuid
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import login, logout
from django.db import transaction
from django.utils import timezone

from .models import AuthThrottleBucket, Ceremony, EnrollmentGrant, Passkey, SecurityEvent, User
from .policy import privileged


def digest(value):
    return hashlib.sha256(value).hexdigest()


def fingerprint(scope, value):
    return hmac.new(settings.SECRET_KEY.encode(), (scope + ":" + value).encode(), hashlib.sha256).hexdigest()


def audit(action, *, actor=None, subject=None, request=None):
    SecurityEvent.objects.create(action=action, actor_id=actor, subject_id=subject,
                                 request_id=getattr(request, "request_id", None))


def client_ip(request):
    # Only the authenticated gateway may transmit an independently verified IP.
    # Until the edge is configured, fall back to the connection address.
    candidate=request.META.get("REMOTE_ADDR", "")
    if settings.MAYPORT_TRUST_EDGE_IP and getattr(request,"mayport_gateway_verified",False):
        candidate=request.META.get("HTTP_X_MAYPORT_CLIENT_IP",candidate)
    try:
        return ipaddress.ip_address(candidate).compressed
    except ValueError:
        return "unattributed"


@transaction.atomic
def spend(scope, value, limit, seconds):
    key = fingerprint(scope, value)
    bucket, _ = AuthThrottleBucket.objects.select_for_update().get_or_create(
        fingerprint=key, defaults={"expires_at": timezone.now() + timedelta(seconds=seconds)})
    now = timezone.now()
    if bucket.expires_at <= now:
        bucket.attempts = 0
        bucket.expires_at = now + timedelta(seconds=seconds)
    if bucket.attempts >= limit:
        return max(1, int((bucket.expires_at - now).total_seconds()) + 1)
    bucket.attempts += 1
    bucket.save(update_fields=["attempts", "expires_at"])
    return 0


def throttle(request, scope, identifier=None):
    # Count unknown accounts too. Independent global, connection and account limits.
    delay = spend(scope + ":global", "all", 600, 60)
    if delay:
        return delay
    delay = spend(scope + ":ip", client_ip(request), 30, 300)
    if delay:
        return delay
    return spend(scope + ":identity", identifier, 8, 900) if identifier else 0


def role_binding(user):
    return f"{user.role}:{int(user.is_staff)}:{int(user.is_superuser)}:{user.department}"


def establish_session(request, user, credential=None):
    # Called while holding the account row lock, after password/MFA verification.
    request.session.flush()
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    request.session["security_stamp"] = str(user.security_stamp)
    request.session["role_binding"] = role_binding(user)
    request.session["passkey"] = str(credential.pk) if credential else ""
    request.session.set_expiry(settings.SESSION_COOKIE_AGE)


class SessionBoundaryMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = request.user
        if user.is_authenticated:
            valid = (settings.MAYPORT_AUTH_ENABLED and user.is_active
                     and request.session.get("security_stamp") == str(user.security_stamp)
                     and request.session.get("role_binding") == role_binding(user))
            if valid and privileged(user):
                try:
                    credential = uuid.UUID(request.session.get("passkey", ""))
                    valid = Passkey.objects.filter(pk=credential, user=user, revoked_at__isnull=True).exists()
                except (TypeError, ValueError, AttributeError):
                    valid = False
            if not valid:
                logout(request)
        return self.get_response(request)


def invalidate(user):
    user.security_stamp = uuid.uuid4()
    user.save(update_fields=["security_stamp"])
    now = timezone.now()
    Ceremony.objects.filter(user=user, used_at__isnull=True).update(used_at=now)
    EnrollmentGrant.objects.filter(user=user, used_at__isnull=True).update(used_at=now)


@transaction.atomic
def issue_enrollment(user_id, recovery=False):
    user = User.objects.select_for_update().get(pk=user_id)
    if not user.is_active or not privileged(user):
        raise ValueError("Active privileged account required")
    active = Passkey.objects.filter(user=user, revoked_at__isnull=True)
    if active.exists() and not recovery:
        raise ValueError("Existing factor requires supervised recovery")
    invalidate(user)
    if recovery:
        active.update(revoked_at=timezone.now())
    code = secrets.token_urlsafe(32)
    EnrollmentGrant.objects.create(user=user, digest=digest(code.encode()),
                                   expires_at=timezone.now() + timedelta(minutes=15))
    audit("recovery_authorized" if recovery else "enrollment_authorized", subject=user.pk)
    return code


@transaction.atomic
def offboard(user_id):
    user = User.objects.select_for_update().get(pk=user_id)
    user.is_active = False
    user.set_unusable_password()
    user.save(update_fields=["is_active", "password"])
    invalidate(user)
    Passkey.objects.filter(user=user, revoked_at__isnull=True).update(revoked_at=timezone.now())
    audit("account_offboarded", subject=user.pk)


@transaction.atomic
def revoke_sessions(user_id):
    user = User.objects.select_for_update().get(pk=user_id)
    invalidate(user)
    audit("sessions_revoked", subject=user.pk)
