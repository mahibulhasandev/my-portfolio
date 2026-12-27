import mimetypes

from django.http import FileResponse
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsPortfolioAdmin

from .models import Certification, Education, Experience, Profile, Resume, SiteSettings, Skill
from .serializers import (
    CertificationSerializer,
    EducationSerializer,
    ExperienceSerializer,
    ProfileSerializer,
    ResumeSerializer,
    SiteSettingsSerializer,
    SkillSerializer,
)


# ---------------------------------------------------------------------------
# Public Views
# ---------------------------------------------------------------------------
class PublicProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        profile = Profile.get_solo()
        serializer = ProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)


class PublicSkillListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = SkillSerializer
    pagination_class = None
    filterset_fields = ["category", "is_featured"]
    search_fields = ["name"]

    def get_queryset(self):
        return Skill.objects.all()


class PublicEducationListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = EducationSerializer
    pagination_class = None
    queryset = Education.objects.all()


class PublicExperienceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ExperienceSerializer
    pagination_class = None
    filterset_fields = ["experience_type"]
    queryset = Experience.objects.all()


class PublicCertificationListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CertificationSerializer
    pagination_class = None
    queryset = Certification.objects.all()


class PublicResumeView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        resume = Resume.objects.filter(is_published=True).first()
        if not resume:
            return Response({"detail": "No published resume available."}, status=status.HTTP_404_NOT_FOUND)
        data = ResumeSerializer(resume, context={"request": request}).data
        data.pop("file", None)
        return Response(data)


class PublicResumeDownloadView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        resume = Resume.objects.filter(is_published=True).first()
        if not resume or not resume.file:
            return Response({"detail": "No published resume available."}, status=status.HTTP_404_NOT_FOUND)

        content_type, _ = mimetypes.guess_type(resume.file.name)
        filename = resume.file.name.split("/")[-1]
        response = FileResponse(
            resume.file.open("rb"),
            as_attachment=True,
            filename=filename,
            content_type=content_type or "application/pdf",
        )
        response["X-Content-Type-Options"] = "nosniff"
        return response


class PublicSiteSettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_obj = SiteSettings.get_solo()
        return Response(SiteSettingsSerializer(settings_obj).data)


# ---------------------------------------------------------------------------
# Admin Views
# ---------------------------------------------------------------------------
class AdminProfileView(APIView):
    permission_classes = [IsPortfolioAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        profile = Profile.get_solo()
        return Response(ProfileSerializer(profile, context={"request": request}).data)

    def put(self, request):
        return self._update(request, partial=False)

    def patch(self, request):
        return self._update(request, partial=True)

    def _update(self, request, partial: bool):
        profile = Profile.get_solo()
        serializer = ProfileSerializer(
            profile, data=request.data, partial=partial, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminSkillViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = SkillSerializer
    queryset = Skill.objects.all()
    filterset_fields = ["category", "is_featured"]
    search_fields = ["name"]
    ordering_fields = ["display_order", "name", "proficiency", "created_at"]


class AdminEducationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = EducationSerializer
    queryset = Education.objects.all()
    filterset_fields = ["is_current"]
    search_fields = ["institution", "degree", "field_of_study"]
    ordering_fields = ["display_order", "start_date", "created_at"]


class AdminExperienceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = ExperienceSerializer
    queryset = Experience.objects.all()
    filterset_fields = ["experience_type", "is_current"]
    search_fields = ["organization", "role", "location", "description"]
    ordering_fields = ["display_order", "start_date", "created_at"]


class AdminCertificationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = CertificationSerializer
    queryset = Certification.objects.all()
    search_fields = ["name", "issuing_organization", "credential_id"]
    ordering_fields = ["display_order", "issue_date", "created_at"]


class AdminResumeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsPortfolioAdmin]
    serializer_class = ResumeSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Resume.objects.all()
    filterset_fields = ["is_published"]
    search_fields = ["title", "notes"]
    ordering_fields = ["created_at", "updated_at", "title"]

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        resume = self.get_object()
        resume.is_published = True
        resume.save()
        return Response(self.get_serializer(resume).data)

    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        resume = self.get_object()
        resume.is_published = False
        resume.save()
        return Response(self.get_serializer(resume).data)

    def perform_destroy(self, instance: Resume):
        file_field = instance.file
        super().perform_destroy(instance)
        if file_field:
            file_field.delete(save=False)


class AdminSiteSettingsView(APIView):
    permission_classes = [IsPortfolioAdmin]

    def get(self, request):
        settings_obj = SiteSettings.get_solo()
        return Response(SiteSettingsSerializer(settings_obj).data)

    def put(self, request):
        return self._update(request, partial=False)

    def patch(self, request):
        return self._update(request, partial=True)

    def _update(self, request, partial: bool):
        settings_obj = SiteSettings.get_solo()
        serializer = SiteSettingsSerializer(settings_obj, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
