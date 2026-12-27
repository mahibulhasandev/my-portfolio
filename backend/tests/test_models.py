from datetime import date

import pytest
from django.db import IntegrityError

from apps.portfolio.models import Profile, Resume, SiteSettings, Skill
from apps.projects.models import Project, ProjectTechnology

from .conftest import make_test_pdf


@pytest.mark.django_db
class TestModels:
    def test_profile_get_solo_returns_single_instance(self):
        first = Profile.get_solo()
        second = Profile.get_solo()
        assert first.pk == second.pk
        assert first.full_name == "Mahibul Hasan"

    def test_site_settings_get_solo(self):
        first = SiteSettings.get_solo()
        second = SiteSettings.get_solo()
        assert first.pk == second.pk
        assert first.accent_color == "#2563EB"

    def test_project_auto_slug_uniqueness(self):
        p1 = Project.objects.create(
            title="HMS Software",
            summary="First",
            description="Details",
        )
        p2 = Project.objects.create(
            title="HMS Software",
            summary="Second",
            description="Details",
        )
        assert p1.slug == "hms-software"
        assert p2.slug == "hms-software-1"

    def test_project_technology_unique_constraint(self):
        project = Project.objects.create(
            title="Constraint Test",
            summary="Summary",
            description="Details",
        )
        ProjectTechnology.objects.create(project=project, name="Django")
        with pytest.raises(IntegrityError):
            ProjectTechnology.objects.create(project=project, name="Django")

    def test_skill_unique_name(self):
        Skill.objects.create(name="FastAPI", category=Skill.Category.BACKEND)
        with pytest.raises(IntegrityError):
            Skill.objects.create(name="FastAPI", category=Skill.Category.BACKEND)

    def test_resume_single_published_invariant(self):
        r1 = Resume.objects.create(
            title="Resume v1",
            file=make_test_pdf("v1.pdf"),
            is_published=True,
        )
        r2 = Resume.objects.create(
            title="Resume v2",
            file=make_test_pdf("v2.pdf"),
            is_published=True,
        )
        r1.refresh_from_db()
        r2.refresh_from_db()
        assert r1.is_published is False
        assert r2.is_published is True
        assert r2.file_size > 0
