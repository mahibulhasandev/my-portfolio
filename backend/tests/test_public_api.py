import pytest
from django.core.management import call_command

from apps.portfolio.models import Resume
from apps.projects.models import Project, ProjectTechnology

from .conftest import make_test_pdf


@pytest.mark.django_db
class TestPublicAPI:
    def test_public_endpoints_return_seeded_data(self, api_client):
        call_command("seed_portfolio")

        assert api_client.get("/api/v1/public/profile/").data["full_name"] == "Mahibul Hasan"
        assert api_client.get("/api/v1/public/settings/").data["accent_color"] == "#2563EB"
        assert len(api_client.get("/api/v1/public/skills/").data) >= 8
        assert api_client.get("/api/v1/public/education/").status_code == 200
        assert api_client.get("/api/v1/public/experience/").status_code == 200
        assert api_client.get("/api/v1/public/certifications/").status_code == 200

        projects_res = api_client.get("/api/v1/public/projects/")
        assert projects_res.status_code == 200
        titles = [p["title"] for p in projects_res.data["results"]]
        assert "HMS Software Mechanics M10" in titles

    def test_draft_projects_hidden_from_public_list_and_detail(self, api_client):
        draft = Project.objects.create(
            title="Secret Draft",
            summary="Should not be public",
            description="Hidden",
            status=Project.Status.DRAFT,
            is_featured=True,
        )
        pub = Project.objects.create(
            title="Public App",
            summary="Visible app",
            description="Public details",
            status=Project.Status.PUBLISHED,
            is_featured=True,
        )
        ProjectTechnology.objects.create(project=pub, name="React")

        list_res = api_client.get("/api/v1/public/projects/")
        slugs = [p["slug"] for p in list_res.data["results"]]
        assert pub.slug in slugs
        assert draft.slug not in slugs

        assert api_client.get(f"/api/v1/public/projects/{draft.slug}/").status_code == 404
        assert api_client.get(f"/api/v1/public/projects/{pub.slug}/").status_code == 200

        tech_res = api_client.get("/api/v1/public/projects/?technology=react")
        assert len(tech_res.data["results"]) == 1
        assert tech_res.data["results"][0]["slug"] == pub.slug

    def test_resume_visibility_and_download(self, api_client):
        assert api_client.get("/api/v1/public/resume/").status_code == 404
        assert api_client.get("/api/v1/public/resume/download/").status_code == 404

        draft_resume = Resume.objects.create(
            title="Draft CV",
            file=make_test_pdf("draft_cv.pdf"),
            is_published=False,
        )
        assert api_client.get("/api/v1/public/resume/").status_code == 404

        draft_resume.is_published = True
        draft_resume.save()

        info_res = api_client.get("/api/v1/public/resume/")
        assert info_res.status_code == 200
        assert info_res.data["title"] == "Draft CV"

        dl_res = api_client.get("/api/v1/public/resume/download/")
        assert dl_res.status_code == 200
        assert dl_res["Content-Type"] == "application/pdf"
        assert "attachment" in dl_res["Content-Disposition"]
