from django.contrib import admin

from .models import Certification, Education, Experience, Profile, Resume, SiteSettings, Skill


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "professional_title", "location", "email", "updated_at")
    fieldsets = (
        (
            "Personal Information",
            {
                "fields": (
                    "full_name",
                    "professional_title",
                    "headline",
                    "email",
                    "phone",
                    "location",
                    "profile_image",
                )
            },
        ),
        (
            "Professional Summary & Career Objective",
            {"fields": ("short_bio", "about_me")},
        ),
        (
            "Social Links",
            {"fields": ("github_url", "github_username", "linkedin_url", "website_url")},
        ),
        (
            "Availability",
            {"fields": ("is_available_for_work", "availability_text")},
        ),
    )

    def has_add_permission(self, request) -> bool:
        if Profile.objects.exists():
            return False
        return super().has_add_permission(request)


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ("site_title", "contact_email", "accent_color", "updated_at")

    def has_add_permission(self, request) -> bool:
        if SiteSettings.objects.exists():
            return False
        return super().has_add_permission(request)


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "proficiency", "display_order", "is_featured")
    list_filter = ("category", "is_featured")
    search_fields = ("name",)
    list_editable = ("display_order", "is_featured")


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ("degree", "field_of_study", "institution", "period_label", "grade", "display_order")
    search_fields = ("degree", "institution", "field_of_study")
    list_editable = ("display_order",)


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ("role", "organization", "experience_type", "period_label", "display_order")
    list_filter = ("experience_type", "is_current")
    search_fields = ("role", "organization", "location")
    list_editable = ("display_order",)


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    list_display = ("name", "issuing_organization", "issue_date", "display_order")
    search_fields = ("name", "issuing_organization", "credential_id")
    list_editable = ("display_order",)


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("title", "is_published", "file_size", "updated_at")
    list_filter = ("is_published",)
    readonly_fields = ("file_size", "created_at", "updated_at")
