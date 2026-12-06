from django.core.management.base import BaseCommand
from django.utils import timezone
from accounts.models import AuthThrottleBucket, Ceremony, EnrollmentGrant


class Command(BaseCommand):
    help = "Remove expired temporary authentication state; does not remove audit events."

    def handle(self, *args, **options):
        now = timezone.now()
        for model in (AuthThrottleBucket, Ceremony, EnrollmentGrant):
            # Bounded batches; recheck expiry to avoid deleting refreshed buckets.
            while True:
                ids = list(model.objects.filter(expires_at__lt=now).values_list("pk", flat=True)[:1000])
                if not ids:
                    break
                model.objects.filter(pk__in=ids, expires_at__lt=now).delete()
