from django.urls import path

from .views import (
    PublicCertificationListView,
    PublicEducationListView,
    PublicExperienceListView,
    PublicProfileView,
    PublicResumeDownloadView,
    PublicResumeView,
    PublicSiteSettingsView,
    PublicSkillListView,
)

urlpatterns = [
    path("profile/", PublicProfileView.as_view(), name="public-profile"),
    path("skills/", PublicSkillListView.as_view(), name="public-skills"),
    path("education/", PublicEducationListView.as_view(), name="public-education"),
    path("experience/", PublicExperienceListView.as_view(), name="public-experience"),
    path("certifications/", PublicCertificationListView.as_view(), name="public-certifications"),
    path("resume/", PublicResumeView.as_view(), name="public-resume"),
    path("resume/download/", PublicResumeDownloadView.as_view(), name="public-resume-download"),
    path("settings/", PublicSiteSettingsView.as_view(), name="public-settings"),
]
