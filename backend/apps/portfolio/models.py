from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models, transaction

from apps.core.models import TimeStampedModel
from apps.core.validators import validate_image_file, validate_pdf_file


class Profile(TimeStampedModel):
    full_name = models.CharField(max_length=150)
    professional_title = models.CharField(max_length=150)
    headline = models.CharField(max_length=255)
    short_bio = models.TextField(blank=True)
    about_me = models.TextField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=40, blank=True)
    location = models.CharField(max_length=120, blank=True)
    profile_image = models.ImageField(
        upload_to="profile/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    website_url = models.URLField(blank=True)
    github_username = models.CharField(max_length=100, blank=True)
    is_available_for_work = models.BooleanField(default=False)
    availability_text = models.CharField(max_length=120, blank=True)

    class Meta:
        verbose_name = "Profile"
        verbose_name_plural = "Profile"

    def __str__(self) -> str:
        return self.full_name

    @classmethod
    def get_solo(cls) -> "Profile":
        obj = cls.objects.first()
        if obj is None:
            obj = cls.objects.create(
                full_name="Mahibul Hasan",
                professional_title="Python Django Developer",
                headline="Building reliable web applications with Python, Django & React.",
            )
        return obj


class Skill(TimeStampedModel):
    class Category(models.TextChoices):
        PROGRAMMING = "programming", "Programming"
        BACKEND = "backend", "Backend"
        FRONTEND = "frontend", "Frontend"
        DATABASE = "database", "Database"
        DEVOPS = "devops", "DevOps & Deployment"
        TOOLS = "tools", "Tools & Workflow"
        OTHER = "other", "Other"

    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.BACKEND,
        db_index=True,
    )
    proficiency = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        default=None,
        validators=[MinValueValidator(1), MaxValueValidator(100)],
    )
    icon_name = models.CharField(max_length=60, blank=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    is_featured = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["display_order", "category", "name"]
        indexes = [
            models.Index(fields=["category", "display_order"]),
        ]

    def __str__(self) -> str:
        return f"{self.name} ({self.get_category_display()})"


class Education(TimeStampedModel):
    institution = models.CharField(max_length=200, blank=True)
    degree = models.CharField(max_length=200)
    field_of_study = models.CharField(max_length=200, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    period_label = models.CharField(max_length=100, blank=True)
    is_current = models.BooleanField(default=False)
    grade = models.CharField(max_length=80, blank=True)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["display_order", "-start_date", "-created_at"]
        verbose_name_plural = "Education"

    def __str__(self) -> str:
        return f"{self.degree} — {self.institution}"


class Experience(TimeStampedModel):
    class ExperienceType(models.TextChoices):
        WORK = "work", "Work"
        INTERNSHIP = "internship", "Internship"
        TRAINING = "training", "Training"
        FREELANCE = "freelance", "Freelance"
        VOLUNTEER = "volunteer", "Volunteer"

    organization = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    experience_type = models.CharField(
        max_length=20,
        choices=ExperienceType.choices,
        default=ExperienceType.TRAINING,
        db_index=True,
    )
    location = models.CharField(max_length=150, blank=True)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    period_label = models.CharField(max_length=100, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["display_order", "-start_date", "-created_at"]

    def __str__(self) -> str:
        return f"{self.role} — {self.organization}"


class Certification(TimeStampedModel):
    name = models.CharField(max_length=200)
    issuing_organization = models.CharField(max_length=200)
    issue_date = models.DateField()
    expiration_date = models.DateField(null=True, blank=True)
    credential_id = models.CharField(max_length=120, blank=True)
    credential_url = models.URLField(blank=True)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)

    class Meta:
        ordering = ["display_order", "-issue_date"]

    def __str__(self) -> str:
        return f"{self.name} ({self.issuing_organization})"


class Resume(TimeStampedModel):
    title = models.CharField(max_length=150)
    file = models.FileField(upload_to="resumes/", validators=[validate_pdf_file])
    file_size = models.PositiveIntegerField(default=0, editable=False)
    is_published = models.BooleanField(default=False, db_index=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-is_published", "-updated_at"]

    def __str__(self) -> str:
        status = "Published" if self.is_published else "Unpublished"
        return f"{self.title} [{status}]"

    def save(self, *args, **kwargs):
        if self.file:
            try:
                self.file_size = self.file.size
            except (OSError, ValueError):
                pass
        with transaction.atomic():
            if self.is_published:
                qs = Resume.objects.filter(is_published=True)
                if self.pk:
                    qs = qs.exclude(pk=self.pk)
                qs.update(is_published=False)
            super().save(*args, **kwargs)


class SiteSettings(TimeStampedModel):
    site_title = models.CharField(max_length=150, default="Mahibul Hasan — Python Django Developer")
    meta_description = models.CharField(
        max_length=300,
        default="Portfolio of Mahibul Hasan, Python Django Developer building reliable web applications with Python, Django & React.",
    )
    accent_color = models.CharField(max_length=20, default="#2563EB")
    show_availability = models.BooleanField(default=False)
    show_github_section = models.BooleanField(default=True)
    contact_email = models.EmailField(blank=True)
    footer_text = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    def __str__(self) -> str:
        return self.site_title

    @classmethod
    def get_solo(cls) -> "SiteSettings":
        obj = cls.objects.first()
        if obj is None:
            obj = cls.objects.create()
        return obj
