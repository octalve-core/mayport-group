from django.core.management.base import BaseCommand, CommandError
from accounts.models import User
from accounts.security import issue_enrollment, offboard, revoke_sessions


class Command(BaseCommand):
    help = "Trusted operator only: supervise passkey enrollment/recovery, session revocation or offboarding."

    def add_arguments(self, parser):
        parser.add_argument("operation", choices=["enroll", "recover", "revoke-sessions", "offboard"])
        parser.add_argument("user_id")
        parser.add_argument("--confirm", action="store_true")

    def handle(self, *args, **options):
        if not options["confirm"]:
            raise CommandError("Verify identity and authorization through the approved operator procedure; then pass --confirm.")
        try:
            op = options["operation"]
            user_id = options["user_id"]
            if op in {"enroll", "recover"}:
                code = issue_enrollment(user_id, recovery=op == "recover")
                self.stdout.write(code)
            elif op == "offboard":
                offboard(user_id)
            else:
                revoke_sessions(user_id)
        except (User.DoesNotExist, ValueError) as exc:
            raise CommandError("Operation rejected") from exc
