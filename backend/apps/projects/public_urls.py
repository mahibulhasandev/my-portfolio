from django.urls import path

from .views import PublicProjectDetailView, PublicProjectListView

urlpatterns = [
    path("projects/", PublicProjectListView.as_view(), name="public-projects-list"),
    path("projects/<slug:slug>/", PublicProjectDetailView.as_view(), name="public-projects-detail"),
]
