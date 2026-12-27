import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.contact.models import ContactMessage


@pytest.mark.django_db
class TestContactAndUploads:
    def test_contact_submission_success(self, api_client):
        res = api_client.post(
            "/api/v1/contact/messages/",
            {
                "name": "Alice Smith",
                "email": "alice@example.com",
                "subject": "Backend Role",
                "message": "Interested in discussing a junior Python Django developer position.",
                "website": "",
            },
            format="json",
        )
        assert res.status_code == 201
        assert ContactMessage.objects.count() == 1
        saved = ContactMessage.objects.first()
        assert saved.email == "alice@example.com"
        assert saved.is_read is False

    def test_contact_validation_rejects_short_message_and_honeypot(self, api_client):
        short_res = api_client.post(
            "/api/v1/contact/messages/",
            {
                "name": "A",
                "email": "invalid-email",
                "subject": "Hi",
                "message": "Short",
            },
            format="json",
        )
        assert short_res.status_code == 400
        assert {"name", "email", "subject", "message"}.issubset(short_res.data.keys())

        spam_res = api_client.post(
            "/api/v1/contact/messages/",
            {
                "name": "Spam Bot",
                "email": "bot@example.com",
                "subject": "Hello",
                "message": "This is a long enough spam message.",
                "website": "http://evil.example",
            },
            format="json",
        )
        assert spam_res.status_code == 400
        assert ContactMessage.objects.count() == 0

    def test_invalid_image_upload_rejected(self, auth_admin_client):
        fake_img = SimpleUploadedFile("not_an_image.png", b"not real image bytes", content_type="image/png")
        res = auth_admin_client.patch(
            "/api/v1/admin/profile/",
            {"profile_image": fake_img},
            format="multipart",
        )
        assert res.status_code == 400
        assert "profile_image" in res.data

        bad_ext = SimpleUploadedFile("script.svg", b"<svg></svg>", content_type="image/svg+xml")
        res2 = auth_admin_client.patch(
            "/api/v1/admin/profile/",
            {"profile_image": bad_ext},
            format="multipart",
        )
        assert res2.status_code == 400

    def test_invalid_pdf_upload_rejected(self, auth_admin_client):
        fake_pdf = SimpleUploadedFile("resume.pdf", b"NOT A REAL PDF FILE", content_type="application/pdf")
        res = auth_admin_client.post(
            "/api/v1/admin/resume/",
            {"title": "Bad CV", "file": fake_pdf},
            format="multipart",
        )
        assert res.status_code == 400
        assert "file" in res.data

        txt_file = SimpleUploadedFile("resume.txt", b"%PDF-1.4 fake", content_type="text/plain")
        res2 = auth_admin_client.post(
            "/api/v1/admin/resume/",
            {"title": "Wrong Ext", "file": txt_file},
            format="multipart",
        )
        assert res2.status_code == 400
