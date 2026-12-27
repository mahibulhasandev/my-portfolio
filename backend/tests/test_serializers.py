from datetime import date

import pytest

from apps.contact.serializers import ContactMessageCreateSerializer
from apps.portfolio.serializers import (
    CertificationSerializer,
    EducationSerializer,
    ExperienceSerializer,
    SiteSettingsSerializer,
    SkillSerializer,
)
from apps.projects.serializers import ProjectAdminSerializer


@pytest.mark.django_db
class TestSerializers:
    def test_skill_proficiency_bounds(self):
        serializer = SkillSerializer(data={"name": "Python", "category": "backend", "proficiency": 150})
        assert not serializer.is_valid()
        assert "proficiency" in serializer.errors

    def test_education_date_order_validation(self):
        serializer = EducationSerializer(
            data={
                "institution": "Test Uni",
                "degree": "BSc",
                "start_date": "2024-01-01",
                "end_date": "2023-01-01",
                "is_current": False,
            }
        )
        assert not serializer.is_valid()
        assert "end_date" in serializer.errors

    def test_experience_current_clears_end_date(self):
        serializer = ExperienceSerializer(
            data={
                "organization": "Acme",
                "role": "Intern",
                "experience_type": "internship",
                "start_date": "2025-01-01",
                "end_date": "2025-06-01",
                "is_current": True,
            }
        )
        assert serializer.is_valid(), serializer.errors
        assert serializer.validated_data["end_date"] is None

    def test_certification_expiration_before_issue(self):
        serializer = CertificationSerializer(
            data={
                "name": "Cert",
                "issuing_organization": "Org",
                "issue_date": str(date(2025, 5, 1)),
                "expiration_date": str(date(2025, 1, 1)),
            }
        )
        assert not serializer.is_valid()
        assert "expiration_date" in serializer.errors

    def test_site_settings_accent_color_validation(self):
        bad = SiteSettingsSerializer(data={"accent_color": "blue"})
        assert not bad.is_valid()
        good = SiteSettingsSerializer(data={"accent_color": "#2563eb"})
        assert good.is_valid(), good.errors
        assert good.validated_data["accent_color"] == "#2563EB"

    def test_project_serializer_accepts_json_encoded_technologies(self):
        serializer = ProjectAdminSerializer(
            data={
                "title": "Demo API",
                "summary": "Short summary",
                "description": "Full description",
                "status": "draft",
                "technology_names": '["Python", "Django", "python"]',
            }
        )
        assert serializer.is_valid(), serializer.errors
        project = serializer.save()
        names = list(project.technologies.values_list("name", flat=True))
        assert names == ["Python", "Django"]

    def test_contact_honeypot_rejects_spam(self):
        serializer = ContactMessageCreateSerializer(
            data={
                "name": "Bot",
                "email": "bot@example.com",
                "subject": "Spam",
                "message": "Buy something now please.",
                "website": "https://spam.example.com",
            }
        )
        assert not serializer.is_valid()
        assert "website" in serializer.errors
