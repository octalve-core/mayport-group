"""Disposable TLS rehearsal only. Never deploy this settings module."""
from .settings import *
from django.core.exceptions import ImproperlyConfigured
if ENVIRONMENT != "test" or DATABASES["default"]["NAME"] != "mayport_tls_rehearsal":
    raise ImproperlyConfigured("TLS rehearsal settings require disposable CI database.")
SESSION_COOKIE_NAME="__Host-mayport_django_session"
CSRF_COOKIE_NAME="__Host-mayport_csrf"
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
SECURE_SSL_REDIRECT=True
SECURE_HSTS_SECONDS=86400
