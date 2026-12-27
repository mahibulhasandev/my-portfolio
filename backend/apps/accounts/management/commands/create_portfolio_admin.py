"""Secure management command to create or replace the single portfolio admin."""
import getpass
import os
import sys

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

User = get_user_model()


class Command(BaseCommand):
    help = "Create the single portfolio administrator account without hardcoded credentials."

    def add_arguments(self, parser):
        parser.add_argument("--username", type=str, help="Admin username")
        parser.add_argument("--email", type=str, help="Admin email address")
        parser.add_argument(
            "--password",
            type=str,
            help="Admin password (prefer PORTFOLIO_ADMIN_PASSWORD env var or interactive prompt)",
        )
        parser.add_argument(
            "--replace",
            action="store_true",
            help="Replace the existing administrator account if one already exists",
        )

    def handle(self, *args, **options):
        existing_admins = User.objects.filter(is_superuser=True)
        if existing_admins.exists() and not options["replace"]:
            raise CommandError(
                "An administrator account already exists. "
                "This portfolio supports a single admin account. "
                "Re-run with --replace to replace/update the administrator."
            )

        username = options["username"] or os.environ.get("PORTFOLIO_ADMIN_USERNAME", "").strip()
        email = options["email"] or os.environ.get("PORTFOLIO_ADMIN_EMAIL", "").strip()
        password = options["password"] or os.environ.get("PORTFOLIO_ADMIN_PASSWORD", "")

        if not username:
            if not sys.stdin.isatty():
                raise CommandError("Provide --username or set PORTFOLIO_ADMIN_USERNAME.")
            username = input("Admin username: ").strip()

        if not email:
            if not sys.stdin.isatty():
                raise CommandError("Provide --email or set PORTFOLIO_ADMIN_EMAIL.")
            email = input("Admin email: ").strip()

        if not password:
            if not sys.stdin.isatty():
                raise CommandError("Provide --password or set PORTFOLIO_ADMIN_PASSWORD.")
            password = getpass.getpass("Admin password: ")
            confirm = getpass.getpass("Confirm admin password: ")
            if password != confirm:
                raise CommandError("Passwords do not match.")

        if not username or not email:
            raise CommandError("Both username and email are required.")

        candidate = User(username=username, email=email)
        try:
            validate_password(password, user=candidate)
        except ValidationError as exc:
            raise CommandError("; ".join(exc.messages)) from exc

        with transaction.atomic():
            if options["replace"]:
                existing_admins.exclude(username=username).delete()

            user, created = User.objects.update_or_create(
                username=username,
                defaults={
                    "email": email,
                    "is_staff": True,
                    "is_superuser": True,
                    "is_active": True,
                },
            )
            user.set_password(password)
            user.save()

        action = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{action} portfolio administrator '{user.username}'."))
