from django.db import connection
from django.db.utils import OperationalError
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contact.models import ContactMessage
from apps.core.permissions import IsPortfolioAdmin
from apps.portfolio.models import Certification, Education, Experience, Resume, Skill
from apps.projects.models import Project


class HealthCheckView(APIView):
    """Lightweight health check endpoint for Render/monitoring."""

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        db_ok = True
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except OperationalError:
            db_ok = False

        payload = {
            "status": "ok" if db_ok else "degraded",
            "database": "ok" if db_ok else "unavailable",
        }
        return Response(
            payload,
            status=status.HTTP_200_OK if db_ok else status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class AdminDashboardOverviewView(APIView):
    """Return summary metrics and recent messages for the Admin Dashboard."""

    permission_classes = [IsPortfolioAdmin]

    def get(self, request):
        published_resume = Resume.objects.filter(is_published=True).first()
        recent_messages = list(
            ContactMessage.objects.filter(is_archived=False)
            .order_by("-created_at")
            .values("id", "name", "email", "subject", "is_read", "created_at")[:5]
        )

        return Response(
            {
                "projects": {
                    "total": Project.objects.count(),
                    "published": Project.objects.filter(status=Project.Status.PUBLISHED).count(),
                    "draft": Project.objects.filter(status=Project.Status.DRAFT).count(),
                    "featured": Project.objects.filter(is_featured=True).count(),
                },
                "skills": Skill.objects.count(),
                "education": Education.objects.count(),
                "experience": Experience.objects.count(),
                "certifications": Certification.objects.count(),
                "messages": {
                    "total": ContactMessage.objects.count(),
                    "unread": ContactMessage.objects.filter(
                        is_read=False, is_archived=False
                    ).count(),
                    "archived": ContactMessage.objects.filter(is_archived=True).count(),
                },
                "active_resume": (
                    {
                        "id": published_resume.id,
                        "title": published_resume.title,
                        "file_size": published_resume.file_size,
                        "updated_at": published_resume.updated_at,
                    }
                    if published_resume
                    else None
                ),
                "recent_messages": recent_messages,
            }
        )
