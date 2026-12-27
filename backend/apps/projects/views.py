from django.shortcuts import get_object_or_404
from rest_framework import generics, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsPortfolioAdmin

from .models import Project, ProjectImage
from .serializers import (
    ProjectAdminSerializer,
    ProjectImageSerializer,
    ProjectPublicDetailSerializer,
    ProjectPublicListSerializer,
)


class PublicProjectListView(generics.ListAPIView):
    """Return strictly published projects with search, technology filter, featured filter, and pagination."""

    permission_classes = [AllowAny]
    serializer_class = ProjectPublicListSerializer
    search_fields = ["title", "summary", "description", "technologies__name"]
    ordering_fields = ["display_order", "created_at", "title"]

    def get_queryset(self):
        qs = (
            Project.objects.filter(status=Project.Status.PUBLISHED)
            .prefetch_related("technologies")
            .distinct()
        )
        featured = self.request.query_params.get("featured")
        if featured and featured.lower() in {"true", "1", "yes"}:
            qs = qs.filter(is_featured=True)

        technology = self.request.query_params.get("technology")
        if technology and technology.strip():
            qs = qs.filter(technologies__name__iexact=technology.strip())

        return qs


class PublicProjectDetailView(generics.RetrieveAPIView):
    """Return a single published project by slug. Draft projects return 404."""

    permission_classes = [AllowAny]
    serializer_class = ProjectPublicDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Project.objects.filter(status=Project.Status.PUBLISHED).prefetch_related(
            "technologies", "images"
        )


class AdminProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = ProjectAdminSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ["status", "is_featured"]
    search_fields = ["title", "slug", "summary", "description", "technologies__name"]
    ordering_fields = ["display_order", "created_at", "updated_at", "title"]

    def get_queryset(self):
        return Project.objects.prefetch_related("technologies", "images").distinct()

    def perform_destroy(self, instance: Project):
        cover = instance.cover_image
        gallery_files = [img.image for img in instance.images.all() if img.image]
        super().perform_destroy(instance)
        if cover:
            cover.delete(save=False)
        for img_file in gallery_files:
            img_file.delete(save=False)


class AdminProjectImageListCreateView(APIView):
    permission_classes = [IsPortfolioAdmin]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request, project_id: int):
        project = get_object_or_404(Project, pk=project_id)
        images = project.images.all()
        return Response(ProjectImageSerializer(images, many=True, context={"request": request}).data)

    def post(self, request, project_id: int):
        project = get_object_or_404(Project, pk=project_id)
        serializer = ProjectImageSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save(project=project)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class AdminProjectImageDetailView(APIView):
    permission_classes = [IsPortfolioAdmin]

    def delete(self, request, project_id: int, image_id: int):
        image = get_object_or_404(ProjectImage, pk=image_id, project_id=project_id)
        file_field = image.image
        image.delete()
        if file_field:
            file_field.delete(save=False)
        return Response(status=status.HTTP_204_NO_CONTENT)
