import pytest
from django.core.management import CommandError, call_command

from apps.portfolio.models import Profile


@pytest.mark.django_db
class TestAuthAndPermissions:
    def test_health_check(self, api_client):
        res = api_client.get("/api/v1/health/")
        assert res.status_code == 200
        assert res.data == {"status": "ok", "database": "ok"}

    def test_csrf_endpoint_sets_cookie(self, csrf_client):
        res = csrf_client.get("/api/v1/auth/csrf/")
        assert res.status_code == 200
        assert "csrftoken" in res.cookies

    def test_admin_login_logout_me_with_csrf(self, csrf_client, admin_user):
        csrf_res = csrf_client.get("/api/v1/auth/csrf/")
        token = csrf_res.cookies["csrftoken"].value

        login_res = csrf_client.post(
            "/api/v1/auth/login/",
            {"username": "portfolio_admin", "password": "StrongTestPassword!123"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )
        assert login_res.status_code == 200
        assert login_res.data["user"]["username"] == "portfolio_admin"

        me_res = csrf_client.get("/api/v1/auth/me/")
        assert me_res.status_code == 200
        assert me_res.data["is_superuser"] is True

        # Refresh token after login rotation
        csrf_after = csrf_client.get("/api/v1/auth/csrf/")
        new_token = csrf_after.cookies["csrftoken"].value
        logout_res = csrf_client.post(
            "/api/v1/auth/logout/",
            HTTP_X_CSRFTOKEN=new_token,
        )
        assert logout_res.status_code == 200

        me_after = csrf_client.get("/api/v1/auth/me/")
        assert me_after.status_code == 403

    def test_non_admin_user_cannot_login_or_access_admin_api(self, api_client, regular_user):
        login_res = api_client.post(
            "/api/v1/auth/login/",
            {"username": "viewer", "password": "ViewerPassword!123"},
            format="json",
        )
        assert login_res.status_code == 403

        api_client.force_authenticate(user=regular_user)
        assert api_client.get("/api/v1/admin/dashboard/").status_code == 403
        assert api_client.get("/api/v1/admin/projects/").status_code == 403

    @pytest.mark.parametrize(
        "url",
        [
            "/api/v1/admin/dashboard/",
            "/api/v1/admin/profile/",
            "/api/v1/admin/projects/",
            "/api/v1/admin/skills/",
            "/api/v1/admin/education/",
            "/api/v1/admin/experience/",
            "/api/v1/admin/certifications/",
            "/api/v1/admin/resume/",
            "/api/v1/admin/messages/",
            "/api/v1/admin/settings/",
        ],
    )
    def test_unauthenticated_blocked_from_all_admin_endpoints(self, api_client, url):
        Profile.get_solo()
        res = api_client.get(url)
        assert res.status_code == 403

    def test_create_portfolio_admin_enforces_single_admin(self, monkeypatch):
        monkeypatch.setenv("PORTFOLIO_ADMIN_USERNAME", "firstadmin")
        monkeypatch.setenv("PORTFOLIO_ADMIN_EMAIL", "first@example.com")
        monkeypatch.setenv("PORTFOLIO_ADMIN_PASSWORD", "VerySecurePass!9876")
        call_command("create_portfolio_admin")

        with pytest.raises(CommandError, match="single admin"):
            call_command("create_portfolio_admin")

        monkeypatch.setenv("PORTFOLIO_ADMIN_USERNAME", "secondadmin")
        call_command("create_portfolio_admin", "--replace")
        from django.contrib.auth import get_user_model

        User = get_user_model()
        admins = list(User.objects.filter(is_superuser=True).values_list("username", flat=True))
        assert admins == ["secondadmin"]
