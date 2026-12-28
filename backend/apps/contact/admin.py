from django.contrib import admin

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "is_read", "is_archived", "created_at")
    list_filter = ("is_read", "is_archived")
    search_fields = ("name", "email", "subject", "message")
    readonly_fields = (
        "name",
        "email",
        "subject",
        "message",
        "ip_address",
        "user_agent",
        "created_at",
        "updated_at",
    )
