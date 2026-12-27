import pytest

from apps.contact.models import ContactMessage

from .conftest import make_test_image, make_test_pdf


@pytest.mark.django_db
class TestAdminAPI:
    def test_dashboard_overview(self, auth_admin_client):
        res = auth_admin_client.get("/api/v1/admin/dashboard/")
        assert res.status_code == 200
        assert "projects" in res.data
        assert "messages" in res.data
        assert "active_resume" in res.data

    def test_profile_update_with_image(self, auth_admin_client):
        res = auth_admin_client.patch(
            "/api/v1/admin/profile/",
            {
                "location": "Dhaka, Bangladesh",
                "profile_image": make_test_image("avatar.png"),
            },
            format="multipart",
        )
        assert res.status_code == 200
        assert res.data["location"] == "Dhaka, Bangladesh"
        assert res.data["profile_image_url"] is not None

    def test_project_full_crud_and_gallery(self, auth_admin_client):
        create_res = auth_admin_client.post(
            "/api/v1/admin/projects/",
            {
                "title": "Portfolio CMS",
                "summary": "Custom CMS",
                "description": "Built with Django and React",
                "status": "draft",
                "is_featured": True,
                "display_order": 2,
                "technology_names": ["Python", "Django", "React"],
            },
            format="json",
        )
        assert create_res.status_code == 201
        project_id = create_res.data["id"]
        assert len(create_res.data["technologies"]) == 3

        img_res = auth_admin_client.post(
            f"/api/v1/admin/projects/{project_id}/images/",
            {"image": make_test_image("shot.png"), "caption": "Dashboard"},
            format="multipart",
        )
        assert img_res.status_code == 201
        img_id = img_res.data["id"]

        patch_res = auth_admin_client.patch(
            f"/api/v1/admin/projects/{project_id}/",
            {"status": "published", "technology_names": ["Django"]},
            format="json",
        )
        assert patch_res.status_code == 200
        assert patch_res.data["status"] == "published"
        assert [t["name"] for t in patch_res.data["technologies"]] == ["Django"]

        assert (
            auth_admin_client.delete(f"/api/v1/admin/projects/{project_id}/images/{img_id}/").status_code
            == 204
        )
        assert auth_admin_client.delete(f"/api/v1/admin/projects/{project_id}/").status_code == 204

    def test_skills_education_experience_certifications_crud(self, auth_admin_client):
        # Skill
        sk = auth_admin_client.post(
            "/api/v1/admin/skills/",
            {"name": "Docker", "category": "devops", "proficiency": 70},
            format="json",
        )
        assert sk.status_code == 201
        assert auth_admin_client.patch(f"/api/v1/admin/skills/{sk.data['id']}/", {"proficiency": 80}, format="json").status_code == 200
        assert auth_admin_client.delete(f"/api/v1/admin/skills/{sk.data['id']}/").status_code == 204

        # Education
        ed = auth_admin_client.post(
            "/api/v1/admin/education/",
            {
                "institution": "University Example",
                "degree": "B.Sc. in CSE",
                "start_date": "2020-01-01",
                "is_current": True,
            },
            format="json",
        )
        assert ed.status_code == 201
        assert auth_admin_client.delete(f"/api/v1/admin/education/{ed.data['id']}/").status_code == 204

        # Experience
        ex = auth_admin_client.post(
            "/api/v1/admin/experience/",
            {
                "organization": "Training Lab",
                "role": "Django Trainee",
                "experience_type": "training",
                "start_date": "2024-01-01",
                "end_date": "2024-06-01",
            },
            format="json",
        )
        assert ex.status_code == 201
        assert auth_admin_client.delete(f"/api/v1/admin/experience/{ex.data['id']}/").status_code == 204

        # Certification
        ce = auth_admin_client.post(
            "/api/v1/admin/certifications/",
            {
                "name": "Python Foundations",
                "issuing_organization": "Academy",
                "issue_date": "2024-03-01",
            },
            format="json",
        )
        assert ce.status_code == 201
        assert auth_admin_client.delete(f"/api/v1/admin/certifications/{ce.data['id']}/").status_code == 204

    def test_resume_publish_and_unpublish_actions(self, auth_admin_client):
        r1 = auth_admin_client.post(
            "/api/v1/admin/resume/",
            {"title": "CV 2025", "file": make_test_pdf("cv2025.pdf"), "is_published": False},
            format="multipart",
        )
        assert r1.status_code == 201
        r1_id = r1.data["id"]

        pub = auth_admin_client.post(f"/api/v1/admin/resume/{r1_id}/publish/")
        assert pub.status_code == 200
        assert pub.data["is_published"] is True

        unpub = auth_admin_client.post(f"/api/v1/admin/resume/{r1_id}/unpublish/")
        assert unpub.status_code == 200
        assert unpub.data["is_published"] is False

    def test_messages_inbox_actions(self, auth_admin_client):
        msg = ContactMessage.objects.create(
            name="Recruiter",
            email="hr@example.com",
            subject="Interview Opportunity",
            message="We would like to chat about a Django role.",
        )
        list_res = auth_admin_client.get("/api/v1/admin/messages/?is_read=false")
        assert list_res.status_code == 200
        assert list_res.data["count"] == 1

        patch_res = auth_admin_client.patch(
            f"/api/v1/admin/messages/{msg.id}/",
            {"is_read": True, "is_archived": True},
            format="json",
        )
        assert patch_res.status_code == 200
        assert patch_res.data["is_read"] is True
        assert patch_res.data["is_archived"] is True

        assert auth_admin_client.delete(f"/api/v1/admin/messages/{msg.id}/").status_code == 204
