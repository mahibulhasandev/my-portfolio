from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminProjectImageDetailView,
    AdminProjectImageListCreateView,
    AdminProjectViewSet,
)

router = DefaultRouter()
router.register("projects", AdminProjectViewSet, basename="admin-projects")

urlpatterns = [
    path(
        "projects/<int:project_id>/images/",
        AdminProjectImageListCreateView.as_view(),
        name="admin-project-images",
    ),
    path(
        "projects/<int:project_id>/images/<int:image_id>/",
        AdminProjectImageDetailView.as_view(),
        name="admin-project-image-detail",
    ),
    path("", include(router.urls)),
]
