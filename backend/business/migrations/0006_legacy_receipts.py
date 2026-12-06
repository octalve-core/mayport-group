import uuid
from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies=[("business","0005_audit_integrity")]
    operations=[
        migrations.CreateModel(
            name="LegacyImportReceipt",
            fields=[
                ("id",models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False,serialize=False)),
                ("source_table",models.CharField(max_length=40)),
                ("source_id",models.UUIDField()),
                ("source_sha256",models.CharField(max_length=64)),
                ("source_reference",models.CharField(max_length=40,blank=True)),
                ("source_consent_at",models.DateTimeField(null=True,blank=True)),
                ("import_actor",models.ForeignKey("accounts.user",on_delete=models.PROTECT)),
                ("imported_at",models.DateTimeField(auto_now_add=True)),
            ],
            options={"constraints":[models.UniqueConstraint(fields=["source_table","source_id"],name="biz_legacy_source_unique")]},
        ),
        migrations.RunSQL(
            "CREATE TRIGGER biz_legacy_receipt_append_only BEFORE UPDATE OR DELETE ON business_legacyimportreceipt FOR EACH ROW EXECUTE FUNCTION biz_reject_audit_change();",
            "DROP TRIGGER biz_legacy_receipt_append_only ON business_legacyimportreceipt;",
        ),
    ]
