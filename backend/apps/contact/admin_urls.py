from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminContactMessageViewSet

router = DefaultRouter()
router.register("messages", AdminContactMessageViewSet, basename="admin-messages")

urlpatterns = [
    path("", include(router.urls)),
]
