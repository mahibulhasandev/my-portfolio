import io

import pytest
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework.test import APIClient

User = get_user_model()


def make_test_image(name="test.png", fmt="PNG", size=(32, 32)) -> SimpleUploadedFile:
    buf = io.BytesIO()
    img = Image.new("RGB", size, color=(37, 99, 235))
    img.save(buf, format=fmt)
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type=f"image/{fmt.lower()}")


def make_test_pdf(name="resume.pdf", body=b"%PDF-1.4\n1 0 obj<<>>endobj\n%%EOF\n") -> SimpleUploadedFile:
    return SimpleUploadedFile(name, body, content_type="application/pdf")


@pytest.fixture
def api_client() -> APIClient:
    return APIClient()


@pytest.fixture
def csrf_client() -> APIClient:
    return APIClient(enforce_csrf_checks=True)


@pytest.fixture
def admin_user(db):
    user = User.objects.create_superuser(
        username="portfolio_admin",
        email="admin@example.com",
        password="StrongTestPassword!123",
    )
    return user


@pytest.fixture
def regular_user(db):
    return User.objects.create_user(
        username="viewer",
        email="viewer@example.com",
        password="ViewerPassword!123",
    )


@pytest.fixture
def auth_admin_client(api_client: APIClient, admin_user) -> APIClient:
    api_client.force_authenticate(user=admin_user)
    return api_client
