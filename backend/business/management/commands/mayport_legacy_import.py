import json
import os
import psycopg
from urllib.parse import urlsplit
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, DatabaseError
from accounts.models import User
from business.legacy_migration import source_snapshot, reconcile, MigrationBlocked

class Command(BaseCommand):
    help="Plan or apply an offline legacy import into an isolated test/staging database."
    def add_arguments(self,parser):
        parser.add_argument("--actor",required=True)
        parser.add_argument("--apply",action="store_true")
        parser.add_argument("--expected-digest")
        parser.add_argument("--confirm-target")

    def handle(self,*args,**options):
        if settings.ENVIRONMENT not in ("test","staging") or settings.MAYPORT_AUTH_ENABLED or settings.MAYPORT_BUSINESS_ENABLED or settings.MAYPORT_PUBLIC_INTAKE_ENABLED:
            raise CommandError("Offline test/staging only; application gates must be disabled.")
        dsn=os.environ.get("MAYPORT_LEGACY_SOURCE_URL","")
        if not dsn:
            raise CommandError("Configure a read-only legacy source connection outside Git.")
        if settings.ENVIRONMENT=="staging" and ("-pooler" in (urlsplit(dsn).hostname or "") or "sslmode=verify-full" not in dsn):
            raise CommandError("Staging source requires direct TLS verify-full connection.")
        with connection.cursor() as cur:
            cur.execute("SELECT current_database()")
            target=cur.fetchone()[0]
        if options["apply"] and (options["confirm_target"]!=target or not options["expected_digest"]):
            raise CommandError("Explicit target and reviewed snapshot digest required.")
        try:
            actor=User.objects.get(pk=options["actor"])
            source,counts,records=source_snapshot(dsn)
            if source==target:
                raise MigrationBlocked("Source and target database names must differ.")
            report=reconcile(counts,records,actor,apply=options["apply"],expected_digest=options["expected_digest"])
        except (MigrationBlocked,User.DoesNotExist,DatabaseError,psycopg.Error,ValueError) as exc:
            raise CommandError(str(exc) if isinstance(exc,MigrationBlocked) else "Migration failed; check protected operator logs.") from None
        self.stdout.write(json.dumps(report,sort_keys=True))
