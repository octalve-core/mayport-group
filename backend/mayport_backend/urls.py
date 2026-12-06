from django.urls import path
from .views import health, current_account

urlpatterns = [
    path("api/v1/health/", health, name="health"),
    path("api/v1/accounts/me/", current_account, name="current-account"),
]
