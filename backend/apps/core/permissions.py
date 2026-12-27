from rest_framework.permissions import BasePermission


class IsPortfolioAdmin(BasePermission):
    """Allow access strictly to the authenticated active superuser administrator."""

    message = "Administrator privileges are required."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.is_staff
            and user.is_superuser
        )
