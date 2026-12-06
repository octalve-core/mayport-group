from django.test import TestCase
from accounts.models import User
from .models import Content, Revision, LegacyImportReceipt, BusinessEvent
from .repository_seed import seed_repository
from .legacy_migration import MigrationBlocked

class RepositorySeedTests(TestCase):
    def test_reviewed_source_drafts_are_idempotent_and_never_published(self):
        actor=User.objects.create_superuser("seed@example.invalid","test-password-123",name="Importer")
        plan=seed_repository(actor)
        self.assertEqual(plan["eligible"],8)
        self.assertEqual(Content.objects.count(),0)
        with self.assertRaises(MigrationBlocked):
            seed_repository(actor,apply=True,expected_digest="incorrect")
        seed_repository(actor,apply=True,expected_digest=plan["manifest_sha256"])
        self.assertEqual(Content.objects.count(),8)
        self.assertEqual(Content.objects.filter(kind="service").count(),7)
        self.assertEqual(Content.objects.filter(state="draft",published_version__isnull=True).count(),8)
        self.assertEqual(Revision.objects.count(),8)
        self.assertEqual(LegacyImportReceipt.objects.count(),8)
        self.assertEqual(BusinessEvent.objects.filter(action="repository_draft_imported").count(),8)
        self.assertEqual(seed_repository(actor,apply=True,expected_digest=plan["manifest_sha256"])["already_imported"],8)
