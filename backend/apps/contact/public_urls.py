from django.urls import path

from .views import PublicContactMessageCreateView

urlpatterns = [
    path("messages/", PublicContactMessageCreateView.as_view(), name="public-contact-messages"),
]
