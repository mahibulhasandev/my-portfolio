from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminCertificationViewSet,
    AdminEducationViewSet,
    AdminExperienceViewSet,
    AdminProfileView,
    AdminResumeViewSet,
    AdminSiteSettingsView,
    AdminSkillViewSet,
)

router = DefaultRouter()
router.register("skills", AdminSkillViewSet, basename="admin-skills")
router.register("education", AdminEducationViewSet, basename="admin-education")
router.register("experience", AdminExperienceViewSet, basename="admin-experience")
router.register("certifications", AdminCertificationViewSet, basename="admin-certifications")
router.register("resume", AdminResumeViewSet, basename="admin-resume")

urlpatterns = [
    path("profile/", AdminProfileView.as_view(), name="admin-profile"),
    path("settings/", AdminSiteSettingsView.as_view(), name="admin-settings"),
    path("", include(router.urls)),
]
