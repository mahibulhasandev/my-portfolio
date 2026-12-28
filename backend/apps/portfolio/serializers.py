import re

from rest_framework import serializers

from .models import Certification, Education, Experience, Profile, Resume, SiteSettings, Skill

HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")


class ProfileSerializer(serializers.ModelSerializer):
    profile_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            "id",
            "full_name",
            "professional_title",
            "headline",
            "short_bio",
            "about_me",
            "email",
            "phone",
            "location",
            "profile_image",
            "profile_image_url",
            "github_url",
            "linkedin_url",
            "website_url",
            "github_username",
            "is_available_for_work",
            "availability_text",
            "updated_at",
        ]
        read_only_fields = ["id", "profile_image_url", "updated_at"]

    def get_profile_image_url(self, obj: Profile) -> str | None:
        if not obj.profile_image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.profile_image.url)
        return obj.profile_image.url


class SkillSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = Skill
        fields = [
            "id",
            "name",
            "category",
            "category_display",
            "proficiency",
            "icon_name",
            "display_order",
            "is_featured",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "category_display", "created_at", "updated_at"]

    def validate_proficiency(self, value: int | None) -> int | None:
        if value is not None and not 1 <= value <= 100:
            raise serializers.ValidationError("Proficiency must be between 1 and 100.")
        return value


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = [
            "id",
            "institution",
            "degree",
            "field_of_study",
            "start_date",
            "end_date",
            "period_label",
            "is_current",
            "grade",
            "description",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        is_current = attrs.get("is_current", getattr(self.instance, "is_current", False))
        if is_current:
            attrs["end_date"] = None
        elif start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({"end_date": "End date cannot be earlier than start date."})
        return attrs


class ExperienceSerializer(serializers.ModelSerializer):
    experience_type_display = serializers.CharField(
        source="get_experience_type_display", read_only=True
    )

    class Meta:
        model = Experience
        fields = [
            "id",
            "organization",
            "role",
            "experience_type",
            "experience_type_display",
            "location",
            "start_date",
            "end_date",
            "period_label",
            "is_current",
            "description",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "experience_type_display", "created_at", "updated_at"]

    def validate(self, attrs):
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        is_current = attrs.get("is_current", getattr(self.instance, "is_current", False))
        if is_current:
            attrs["end_date"] = None
        elif start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({"end_date": "End date cannot be earlier than start date."})
        return attrs


class CertificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certification
        fields = [
            "id",
            "name",
            "issuing_organization",
            "issue_date",
            "expiration_date",
            "credential_id",
            "credential_url",
            "description",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        issue_date = attrs.get("issue_date", getattr(self.instance, "issue_date", None))
        expiration_date = attrs.get("expiration_date", getattr(self.instance, "expiration_date", None))
        if issue_date and expiration_date and expiration_date < issue_date:
            raise serializers.ValidationError(
                {"expiration_date": "Expiration date cannot be earlier than issue date."}
            )
        return attrs


class ResumeSerializer(serializers.ModelSerializer):
    download_url = serializers.SerializerMethodField()
    filename = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = [
            "id",
            "title",
            "file",
            "filename",
            "file_size",
            "is_published",
            "notes",
            "download_url",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "filename", "file_size", "download_url", "created_at", "updated_at"]

    def get_filename(self, obj: Resume) -> str:
        return obj.file.name.split("/")[-1] if obj.file else ""

    def get_download_url(self, obj: Resume) -> str | None:
        if not obj.file:
            return None
        if obj.is_published:
            return "/api/v1/public/resume/download/"
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            "id",
            "site_title",
            "meta_description",
            "accent_color",
            "show_availability",
            "show_github_section",
            "contact_email",
            "footer_text",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]

    def validate_accent_color(self, value: str) -> str:
        if not HEX_COLOR_RE.match(value):
            raise serializers.ValidationError("Accent color must be a valid 6-digit hex color (e.g. #2563EB).")
        return value.upper()
