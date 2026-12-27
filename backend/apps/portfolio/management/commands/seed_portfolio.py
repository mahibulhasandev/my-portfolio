"""Idempotent management command to seed safe, non-fabricated initial portfolio data."""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.portfolio.models import Profile, SiteSettings, Skill
from apps.projects.models import Project, ProjectTechnology


class Command(BaseCommand):
    help = "Seed initial editable portfolio data for Mahibul Hasan."

    @transaction.atomic
    def handle(self, *args, **options):
        # Profile (editable placeholder — does not overwrite user edits if already present)
        profile, profile_created = Profile.objects.get_or_create(
            pk=1,
            defaults={
                "full_name": "Mahibul Hasan",
                "professional_title": "Python Django Developer",
                "headline": "Building reliable web applications with Python, Django & React.",
                "short_bio": (
                    "Full-stack web developer focused on building structured, database-driven "
                    "applications using Python, Django, Django REST Framework, PostgreSQL, and React."
                ),
                "about_me": (
                    "Hi, I'm Mahibul Hasan — a Python Django Developer focused on clean backend "
                    "architecture, RESTful APIs, relational databases, and modern responsive user "
                    "interfaces. This portfolio is powered by a custom Django REST Framework CMS "
                    "where projects, skills, education, experience, certifications, and resume "
                    "updates can be managed directly."
                ),
                "is_available_for_work": False,
                "availability_text": "",
            },
        )
        self.stdout.write(
            f"Profile: {'created' if profile_created else 'already exists'} ({profile.full_name})"
        )

        # Site Settings
        settings_obj, settings_created = SiteSettings.objects.get_or_create(
            pk=1,
            defaults={
                "site_title": "Mahibul Hasan — Python Django Developer",
                "meta_description": (
                    "Portfolio of Mahibul Hasan, Python Django Developer building reliable web "
                    "applications with Python, Django & React."
                ),
                "accent_color": "#2563EB",
                "show_availability": False,
                "show_github_section": True,
                "footer_text": "Built with Python, Django, React & PostgreSQL.",
            },
        )
        self.stdout.write(
            f"SiteSettings: {'created' if settings_created else 'already exists'}"
        )

        # Core technical skills (stack declared by the owner)
        initial_skills = [
            ("Python", Skill.Category.BACKEND, 85, 1),
            ("Django", Skill.Category.BACKEND, 85, 2),
            ("Django REST Framework", Skill.Category.BACKEND, 80, 3),
            ("PostgreSQL", Skill.Category.DATABASE, 80, 4),
            ("React", Skill.Category.FRONTEND, 75, 5),
            ("TypeScript", Skill.Category.FRONTEND, 70, 6),
            ("Tailwind CSS", Skill.Category.FRONTEND, 75, 7),
            ("Git", Skill.Category.TOOLS, 80, 8),
        ]
        skills_created = 0
        for name, category, proficiency, order in initial_skills:
            _, created = Skill.objects.get_or_create(
                name=name,
                defaults={
                    "category": category,
                    "proficiency": proficiency,
                    "display_order": order,
                    "is_featured": True,
                },
            )
            if created:
                skills_created += 1
        self.stdout.write(f"Skills: created {skills_created} new records")

        # Initial project — strictly no invented URLs, metrics, or accomplishments
        project, project_created = Project.objects.get_or_create(
            slug="hms-software-mechanics-m10",
            defaults={
                "title": "HMS Software Mechanics M10",
                "summary": (
                    "Initial portfolio project entry. Detailed scope, repository links, and "
                    "screenshots can be updated anytime from the Admin Dashboard."
                ),
                "description": (
                    "HMS Software Mechanics M10 is included as the initial project entry in this "
                    "portfolio.\n\n"
                    "Additional project overview details, technical architecture notes, screenshots, "
                    "repository link, and live demo link can be added directly through the "
                    "Admin Dashboard once ready."
                ),
                "status": Project.Status.PUBLISHED,
                "is_featured": True,
                "display_order": 1,
                "repository_url": "",
                "live_url": "",
                "role": "",
            },
        )
        if project_created:
            for idx, tech in enumerate(["Python", "Django"]):
                ProjectTechnology.objects.get_or_create(
                    project=project,
                    name=tech,
                    defaults={"display_order": idx},
                )
        self.stdout.write(
            f"Project: {'created' if project_created else 'already exists'} ({project.title})"
        )
        self.stdout.write(self.style.SUCCESS("Portfolio seed completed successfully."))
