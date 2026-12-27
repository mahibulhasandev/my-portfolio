from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.core.views import AdminDashboardOverviewView, HealthCheckView

api_v1_patterns = [
    path("health/", HealthCheckView.as_view(), name="api-health"),
    path("auth/", include("apps.accounts.urls")),
    path("public/", include("apps.portfolio.public_urls")),
    path("public/", include("apps.projects.public_urls")),
    path("contact/", include("apps.contact.public_urls")),
    path("admin/dashboard/", AdminDashboardOverviewView.as_view(), name="admin-dashboard"),
    path("admin/", include("apps.portfolio.admin_urls")),
    path("admin/", include("apps.projects.admin_urls")),
    path("admin/", include("apps.contact.admin_urls")),
]

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/v1/", include(api_v1_patterns)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
