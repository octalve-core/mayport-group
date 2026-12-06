from django.urls import path
from . import views, intake

urlpatterns=[
    path("public/content/<slug:kind>/",views.public_content),
    path("public/content/<slug:kind>/<slug:slug>/",views.public_detail),
    path("public/intake/csrf/",intake.csrf_token),
    path("public/enquiries/",intake.submit_enquiry),
    path("public/applications/",intake.submit_application),
    path("content/",views.content_collection),
    path("content/<uuid:pk>/",views.content_detail),
    path("content/<uuid:pk>/revisions/",views.content_revisions),
    path("content/<uuid:pk>/actions/",views.content_action),
    path("staff/resources/",views.staff_resources),
    path("staff/resources/<slug:slug>/",views.staff_detail),
    path("enquiries/",views.enquiries),
    path("enquiries/<uuid:pk>/",views.enquiry_detail),
    path("applications/",views.applications),
    path("applications/<uuid:pk>/",views.application_detail),
    path("assets/",views.assets),
    path("notifications/",views.notifications),
    path("notifications/<uuid:pk>/read/",views.notification_read),
    path("audit/",views.business_events),
]
