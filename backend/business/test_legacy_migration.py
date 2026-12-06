from uuid import uuid4
from django.test import TestCase
from django.utils import timezone
from accounts.models import User
from .models import Content, Revision, Enquiry, LegacyImportReceipt
from .legacy_migration import TABLES, MAPPED, reconcile, MigrationBlocked

class LegacyMigrationTests(TestCase):
    def setUp(self):
        self.actor=User.objects.create_superuser("import@example.invalid","test-password-123",name="Importer")
        self.rows={t:[] for t in MAPPED}
        self.rows["users"]=[dict(id=uuid4(),email="Old@example.invalid",name="Legacy administrator",role="super_admin",department="hr",active=True)]
        self.rows["pages"]=[dict(id=uuid4(),slug="legacy-page",title="Legacy page",excerpt="Summary",content="Body",status="published")]
        self.rows["enquiries"]=[dict(id=uuid4(),reference="LEGACY-001",type="general",name="Visitor",email="visitor@example.invalid",phone=None,organisation=None,message="A historical enquiry",status="new",assigned_to=None,consent_at=timezone.now(),created_at=timezone.now())]
        self.counts={t:len(self.rows.get(t,[])) for t in TABLES}

    def plan(self):
        return reconcile(self.counts,self.rows,self.actor)

    def apply(self):
        return reconcile(self.counts,self.rows,self.actor,apply=True,expected_digest=self.plan()["snapshot_sha256"])

    def test_plan_idempotence_and_safety(self):
        plan=self.plan()
        self.assertEqual(plan["totals"]["eligible"],3)
        self.assertEqual(Content.objects.count(),0)
        self.apply()
        user=User.objects.get(email="old@example.invalid")
        self.assertFalse(user.is_active);self.assertFalse(user.has_usable_password());self.assertFalse(user.is_superuser)
        self.assertEqual(user.role,"staff")
        item=Content.objects.get()
        self.assertEqual(item.state,"draft");self.assertIsNone(item.published_version)
        self.assertEqual(Revision.objects.get().body,"Body")
        self.assertEqual(Enquiry.objects.get().privacy_version,"legacy-unverified")
        self.assertEqual(LegacyImportReceipt.objects.get(source_table="enquiries").source_reference,"LEGACY-001")
        self.assertEqual(self.apply()["totals"]["already_imported"],3)
        self.assertEqual(Revision.objects.count(),1)

    def test_unmapped_table_blocks_all_writes(self):
        self.counts["job_applications"]=1
        self.assertEqual(self.plan()["totals"]["blocked"],1)
        with self.assertRaises(MigrationBlocked):self.apply()
        self.assertEqual(Content.objects.count(),0)
        self.assertEqual(LegacyImportReceipt.objects.count(),0)

    def test_changed_source_and_collisions_block(self):
        plan=self.plan()
        self.rows["pages"][0]["title"]="Changed"
        with self.assertRaises(MigrationBlocked):
            reconcile(self.counts,self.rows,self.actor,apply=True,expected_digest=plan["snapshot_sha256"])
        self.apply()
        self.rows["pages"][0]["title"]="Another change"
        self.assertEqual(self.plan()["totals"]["blocked"],1)
        with self.assertRaises(MigrationBlocked):self.apply()

    def test_structured_content_not_silently_flattened(self):
        self.rows["pages"][0]["content"]={"blocks":[{"type":"unknown"}]}
        self.assertEqual(self.plan()["tables"]["pages"]["reasons"],{"structured_content_requires_review":1})
