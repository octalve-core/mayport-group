from django.db import migrations

class Migration(migrations.Migration):
    dependencies=[("business","0006_legacy_receipts"),("accounts","0002_security")]
    operations=[migrations.RunSQL(
        "CREATE TRIGGER mayport_security_event_append_only BEFORE UPDATE OR DELETE ON accounts_securityevent FOR EACH ROW EXECUTE FUNCTION biz_reject_audit_change();",
        "DROP TRIGGER mayport_security_event_append_only ON accounts_securityevent;"
    )]
