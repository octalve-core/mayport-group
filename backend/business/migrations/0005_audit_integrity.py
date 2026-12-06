from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("business","0004_scope_integrity")]
    operations = [
        migrations.RunSQL(
            """
            CREATE FUNCTION biz_reject_audit_change() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Business audit events are append-only';
            END;
            $$;
            CREATE TRIGGER biz_event_append_only BEFORE UPDATE OR DELETE ON business_businessevent
                FOR EACH ROW EXECUTE FUNCTION biz_reject_audit_change();
            """,
            """
            DROP TRIGGER biz_event_append_only ON business_businessevent;
            DROP FUNCTION biz_reject_audit_change();
            """,
        ),
    ]
