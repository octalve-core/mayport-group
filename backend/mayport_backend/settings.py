"""Independent Mayport configuration. Production is the fail-closed default."""
import os
from pathlib import Path
from urllib.parse import urlsplit

import environ
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
env = environ.Env()
ENVIRONMENT = env.str("MAYPORT_ENV", default="production")
if ENVIRONMENT not in {"development", "test", "staging", "production"}:
    raise ImproperlyConfigured("Invalid MAYPORT_ENV")
DEPLOYED = ENVIRONMENT in {"staging", "production"}
DEBUG = ENVIRONMENT == "development" and env.bool("DJANGO_DEBUG", default=False)

SECRET_KEY = env.str("DJANGO_SECRET_KEY")
if len(SECRET_KEY) < 50 or len(set(SECRET_KEY)) < 5:
    raise ImproperlyConfigured("DJANGO_SECRET_KEY must be a strong independent secret")

ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=[] if DEPLOYED else ["localhost", "127.0.0.1", "testserver"])
if not ALLOWED_HOSTS or any(not host or "*" in host or host.startswith(".") for host in ALLOWED_HOSTS):
    raise ImproperlyConfigured("Explicit DJANGO_ALLOWED_HOSTS required")
CSRF_TRUSTED_ORIGINS = env.list("DJANGO_CSRF_TRUSTED_ORIGINS", default=[])
for origin in CSRF_TRUSTED_ORIGINS:
    parsed = urlsplit(origin)
    if ("*" in origin or not parsed.hostname or parsed.username or parsed.password
            or parsed.path or parsed.query or parsed.fragment
            or parsed.scheme not in ({"https"} if DEPLOYED else {"http", "https"})):
        raise ImproperlyConfigured("Invalid trusted CSRF origin")

INSTALLED_APPS = [
    "django.contrib.auth", "django.contrib.contenttypes", "django.contrib.sessions",
    "rest_framework", "accounts", "business",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "mayport_backend.middleware.RequestIDMiddleware",
    "mayport_backend.middleware.GatewayBoundaryMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "accounts.security.SessionBoundaryMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "mayport_backend.urls"
WSGI_APPLICATION = "mayport_backend.wsgi.application"
ASGI_APPLICATION = "mayport_backend.asgi.application"

# Do not import credentials from the frontend or Console automatically.
DATABASES = {"default": env.db_url("DATABASE_URL")}
database = DATABASES["default"]
if database["ENGINE"] != "django.db.backends.postgresql":
    raise ImproperlyConfigured("Mayport requires PostgreSQL")
database["CONN_MAX_AGE"] = 0
database["DISABLE_SERVER_SIDE_CURSORS"] = True
database.setdefault("OPTIONS", {})
if DEPLOYED and database["OPTIONS"].get("sslmode") != "verify-full":
    raise ImproperlyConfigured("Deployed PostgreSQL connections require TLS verify-full")

AUTH_USER_MODEL = "accounts.User"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 12}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
PASSWORD_RESET_TIMEOUT = 3600
SESSION_ENGINE = "django.contrib.sessions.backends.db"
SESSION_COOKIE_NAME = "__Host-mayport_django_session" if DEPLOYED else "mayport_django_session"
SESSION_COOKIE_SECURE = DEPLOYED
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_AGE = 8 * 60 * 60
SESSION_COOKIE_DOMAIN = None
SESSION_COOKIE_PATH = "/"
CSRF_COOKIE_NAME = "__Host-mayport_csrf" if DEPLOYED else "mayport_csrf"
CSRF_COOKIE_SECURE = DEPLOYED
CSRF_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_DOMAIN = None
CSRF_COOKIE_PATH = "/"
SECURE_SSL_REDIRECT = DEPLOYED
# Enable only after verifying the hosting ingress strips untrusted forwarded headers.
if DEPLOYED and env.bool("MAYPORT_TRUST_PROXY_SSL", default=False):
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_HSTS_SECONDS = 31536000 if ENVIRONMENT == "production" else (86400 if ENVIRONMENT == "staging" else 0)
# Subdomains/preload require domain-wide HTTPS verification before activation.
SECURE_HSTS_INCLUDE_SUBDOMAINS = ENVIRONMENT == "production" and env.bool("MAYPORT_HSTS_SUBDOMAINS_VERIFIED", default=False)
SECURE_HSTS_PRELOAD = SECURE_HSTS_INCLUDE_SUBDOMAINS and env.bool("MAYPORT_HSTS_PRELOAD_APPROVED", default=False)
MAYPORT_GATEWAY_SECRET = env.str("MAYPORT_GATEWAY_SECRET", default="")
MAYPORT_GATEWAY_REQUIRED = DEPLOYED or env.bool("MAYPORT_GATEWAY_REQUIRED", default=False)
if MAYPORT_GATEWAY_REQUIRED and (len(MAYPORT_GATEWAY_SECRET) < 48 or len(set(MAYPORT_GATEWAY_SECRET)) < 12 or MAYPORT_GATEWAY_SECRET == SECRET_KEY):
    raise ImproperlyConfigured("A separate strong gateway secret is required")
MAYPORT_TRUST_EDGE_IP = env.bool("MAYPORT_TRUST_EDGE_IP", default=False)
if MAYPORT_TRUST_EDGE_IP and not MAYPORT_GATEWAY_REQUIRED:
    raise ImproperlyConfigured("Edge IP trust requires authenticated gateway")
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
X_FRAME_OPTIONS = "DENY"
DATA_UPLOAD_MAX_MEMORY_SIZE = 1024 * 1024
DATA_UPLOAD_MAX_NUMBER_FIELDS = 100
DATA_UPLOAD_MAX_NUMBER_FILES = 1
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PARSER_CLASSES": ["business.parsers.BoundedJSONParser"],
}
MAYPORT_AUTH_ENABLED = env.bool("MAYPORT_AUTH_ENABLED", default=False)
MAYPORT_RP_ID = env.str("MAYPORT_RP_ID", default="")
MAYPORT_WEBAUTHN_ORIGIN = env.str("MAYPORT_WEBAUTHN_ORIGIN", default="")
if MAYPORT_AUTH_ENABLED:
    origin = urlsplit(MAYPORT_WEBAUTHN_ORIGIN)
    if (not MAYPORT_RP_ID or origin.hostname != MAYPORT_RP_ID or origin.username or origin.password
            or origin.path or origin.query or origin.fragment or "*" in MAYPORT_RP_ID
            or origin.scheme not in ({"https"} if DEPLOYED else {"http", "https"})
            or (origin.scheme == "http" and origin.hostname != "localhost")):
        raise ImproperlyConfigured("Authentication requires an exact WebAuthn origin and RP ID")
# Business and public intake are independent, disabled until integration acceptance.
MAYPORT_BUSINESS_ENABLED = env.bool("MAYPORT_BUSINESS_ENABLED", default=False)
MAYPORT_PUBLIC_INTAKE_ENABLED = env.bool("MAYPORT_PUBLIC_INTAKE_ENABLED", default=False)
MAYPORT_TURNSTILE_SECRET = env.str("MAYPORT_TURNSTILE_SECRET", default="")
MAYPORT_TURNSTILE_HOSTNAME = env.str("MAYPORT_TURNSTILE_HOSTNAME", default="")
MAYPORT_PRIVACY_VERSION = env.str("MAYPORT_PRIVACY_VERSION", default="")
if MAYPORT_PUBLIC_INTAKE_ENABLED and (
    not MAYPORT_BUSINESS_ENABLED or not MAYPORT_TURNSTILE_SECRET
    or not MAYPORT_TURNSTILE_HOSTNAME or "*" in MAYPORT_TURNSTILE_HOSTNAME
    or not MAYPORT_PRIVACY_VERSION or len(MAYPORT_PRIVACY_VERSION) > 40
):
    raise ImproperlyConfigured("Public intake requires business activation, Turnstile and approved privacy version")
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_TZ = True
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Log only deliberately constructed operational events; never log request payloads.
LOGGING = {
    "version": 1, "disable_existing_loggers": False,
    "handlers": {"mayport_console": {"class": "logging.StreamHandler", "formatter": "mayport_message"}},
    "formatters": {"mayport_message": {"format": "%(message)s"}},
    "loggers": {"mayport.operations": {"handlers": ["mayport_console"], "level": "INFO", "propagate": False}},
}
