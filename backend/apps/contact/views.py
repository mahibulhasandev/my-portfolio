from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsPortfolioAdmin

from .models import ContactMessage
from .serializers import ContactMessageAdminSerializer, ContactMessageCreateSerializer


def _get_client_ip(request) -> str | None:
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


class PublicContactMessageCreateView(APIView):
    permission_classes = [AllowAny]
    throttle_scope = "contact"

    def post(self, request):
        serializer = ContactMessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(
            ip_address=_get_client_ip(request),
            user_agent=(request.META.get("HTTP_USER_AGENT") or "")[:255],
        )
        return Response(
            {
                "id": instance.id,
                "detail": "Your message has been sent successfully. Thank you for reaching out!",
            },
            status=status.HTTP_201_CREATED,
        )


class AdminContactMessageViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = ContactMessageAdminSerializer
    queryset = ContactMessage.objects.all()
    http_method_names = ["get", "patch", "delete", "head", "options"]
    filterset_fields = ["is_read", "is_archived"]
    search_fields = ["name", "email", "subject", "message"]
    ordering_fields = ["created_at", "is_read", "is_archived"]
