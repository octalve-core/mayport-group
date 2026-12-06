from django.urls import include, path
from .views import health, readiness, current_account, security_events
from accounts import auth_views

urlpatterns = [
    path('api/v1/business/', include('business.urls')),
    path("api/v1/auth/csrf/", auth_views.csrf_token),
    path("api/v1/auth/login/", auth_views.sign_in),
    path("api/v1/auth/login/finish/", auth_views.login_finish),
    path("api/v1/auth/enroll/", auth_views.enrollment_begin),
    path("api/v1/auth/enroll/finish/", auth_views.enrollment_finish),
    path("api/v1/auth/logout/", auth_views.sign_out),
    path("api/v1/health/", health, name="health"),
    path("api/v1/ready/", readiness, name="readiness"),
    path("api/v1/accounts/me/", current_account, name="current-account"),
    path("api/v1/audit/security-events/", security_events, name="security-events"),
]
