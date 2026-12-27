import json

from django.db import transaction
from django.utils.text import slugify
from rest_framework import serializers

from .models import Project, ProjectImage, ProjectTechnology


class ProjectTechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectTechnology
        fields = ["id", "name", "display_order"]
        read_only_fields = ["id"]


class ProjectImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = ProjectImage
        fields = ["id", "image", "image_url", "caption", "display_order", "created_at"]
        read_only_fields = ["id", "image_url", "created_at"]

    def get_image_url(self, obj: ProjectImage) -> str | None:
        if not obj.image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.image.url)
        return obj.image.url


class ProjectPublicListSerializer(serializers.ModelSerializer):
    technologies = ProjectTechnologySerializer(many=True, read_only=True)
    cover_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "status",
            "is_featured",
            "display_order",
            "cover_image_url",
            "repository_url",
            "live_url",
            "role",
            "started_at",
            "completed_at",
            "technologies",
            "created_at",
            "updated_at",
        ]

    def get_cover_image_url(self, obj: Project) -> str | None:
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.cover_image.url)
        return obj.cover_image.url


class ProjectPublicDetailSerializer(ProjectPublicListSerializer):
    images = ProjectImageSerializer(many=True, read_only=True)

    class Meta(ProjectPublicListSerializer.Meta):
        fields = ProjectPublicListSerializer.Meta.fields + ["description", "images"]


class ProjectAdminSerializer(serializers.ModelSerializer):
    technologies = ProjectTechnologySerializer(many=True, read_only=True)
    images = ProjectImageSerializer(many=True, read_only=True)
    cover_image_url = serializers.SerializerMethodField()
    technology_names = serializers.ListField(
        child=serializers.CharField(max_length=80, trim_whitespace=True),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Project
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "description",
            "status",
            "is_featured",
            "display_order",
            "cover_image",
            "cover_image_url",
            "repository_url",
            "live_url",
            "role",
            "started_at",
            "completed_at",
            "technologies",
            "technology_names",
            "images",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "cover_image_url", "technologies", "images", "created_at", "updated_at"]

    def to_internal_value(self, data):
        # Support JSON-encoded or comma-separated technology_names in multipart FormData
        mutable = data.copy() if hasattr(data, "copy") else dict(data)
        raw_techs = mutable.get("technology_names")
        if isinstance(raw_techs, str):
            stripped = raw_techs.strip()
            if not stripped:
                mutable.setlist("technology_names", []) if hasattr(mutable, "setlist") else mutable.update({"technology_names": []})
            else:
                try:
                    parsed = json.loads(stripped)
                    if isinstance(parsed, list):
                        if hasattr(mutable, "setlist"):
                            mutable.setlist("technology_names", [str(item) for item in parsed])
                        else:
                            mutable["technology_names"] = [str(item) for item in parsed]
                except json.JSONDecodeError:
                    items = [part.strip() for part in stripped.split(",") if part.strip()]
                    if hasattr(mutable, "setlist"):
                        mutable.setlist("technology_names", items)
                    else:
                        mutable["technology_names"] = items
        return super().to_internal_value(mutable)

    def get_cover_image_url(self, obj: Project) -> str | None:
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.cover_image.url)
        return obj.cover_image.url

    def validate_slug(self, value: str) -> str:
        if value:
            return slugify(value)
        return value

    def validate(self, attrs):
        started_at = attrs.get("started_at", getattr(self.instance, "started_at", None))
        completed_at = attrs.get("completed_at", getattr(self.instance, "completed_at", None))
        if started_at and completed_at and completed_at < started_at:
            raise serializers.ValidationError(
                {"completed_at": "Completion date cannot be earlier than start date."}
            )
        return attrs

    def _sync_technologies(self, project: Project, tech_names: list[str]) -> None:
        seen: set[str] = set()
        cleaned: list[str] = []
        for name in tech_names:
            normalized = name.strip()
            if not normalized:
                continue
            key = normalized.lower()
            if key not in seen:
                seen.add(key)
                cleaned.append(normalized)

        project.technologies.all().delete()
        ProjectTechnology.objects.bulk_create(
            [
                ProjectTechnology(project=project, name=name, display_order=idx)
                for idx, name in enumerate(cleaned)
            ]
        )

    @transaction.atomic
    def create(self, validated_data):
        tech_names = validated_data.pop("technology_names", None)
        project = Project.objects.create(**validated_data)
        if tech_names is not None:
            self._sync_technologies(project, tech_names)
        return project

    @transaction.atomic
    def update(self, instance, validated_data):
        tech_names = validated_data.pop("technology_names", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tech_names is not None:
            self._sync_technologies(instance, tech_names)
        return instance
