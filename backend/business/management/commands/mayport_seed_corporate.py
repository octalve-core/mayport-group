import json
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, DatabaseError
from accounts.models import User
from business.legacy_migration import MigrationBlocked
from business.repository_seed import seed_repository

class Command(BaseCommand):
    help="Plan or apply repository-derived corporate drafts in offline test/staging only."
    def add_arguments(self,parser):
        parser.add_argument("--actor",required=True)
        parser.add_argument("--apply",action="store_true")
        parser.add_argument("--expected-digest")
        parser.add_argument("--confirm-target")

    def handle(self,*args,**options):
        if settings.ENVIRONMENT not in ("test","staging") or settings.MAYPORT_AUTH_ENABLED or settings.MAYPORT_BUSINESS_ENABLED or settings.MAYPORT_PUBLIC_INTAKE_ENABLED:
            raise CommandError("Offline test/staging only; all application gates must be disabled.")
        with connection.cursor() as cur:
            cur.execute("SELECT current_database()")
            target=cur.fetchone()[0]
        if options["apply"] and (options["confirm_target"]!=target or not options["expected_digest"]):
            raise CommandError("Explicit target and reviewed manifest digest required.")
        try:
            actor=User.objects.get(pk=options["actor"])
            result=seed_repository(actor,apply=options["apply"],expected_digest=options["expected_digest"])
        except (MigrationBlocked,User.DoesNotExist,DatabaseError,ValueError,OSError,KeyError) as exc:
            raise CommandError(str(exc) if isinstance(exc,MigrationBlocked) else "Corporate draft import failed.") from None
        self.stdout.write(json.dumps(result,sort_keys=True))
