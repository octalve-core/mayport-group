"""Disposable test fixtures only. Refuses every non-test environment."""
import json
from pathlib import Path
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from accounts.models import User
from accounts.security import issue_enrollment

class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("--output", required=True)

    def handle(self, *args, **options):
        if settings.ENVIRONMENT != "test":
            raise CommandError("Test environment required.")
        if User.objects.exists():
            raise CommandError("An empty disposable database is required.")
        password="Ephemeral-browser-fixture-2026!"
        fixtures={}
        for role,department in (("editor","communications"),("approver","communications"),("staff","operations")):
            user=User.objects.create_user(role+"@example.invalid", password, name="Fixture "+role, role=role, department=department)
            fixtures[role]={"email":user.email,"password":password,"id":str(user.pk)}
            if role != "staff":
                fixtures[role]["code"]=issue_enrollment(user.pk)
        path=Path(options["output"])
        with path.open("x", encoding="utf-8") as handle:
            json.dump(fixtures,handle)
        path.chmod(0o600)
