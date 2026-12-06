from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("business", "0001_initial")]
    operations = [
        migrations.RunSQL(
            sql="""
                ALTER TABLE business_content ADD CONSTRAINT biz_current_revision_fk
                    FOREIGN KEY (id, revision) REFERENCES business_revision (item_id, number)
                    DEFERRABLE INITIALLY DEFERRED;
                ALTER TABLE business_content ADD CONSTRAINT biz_published_revision_fk
                    FOREIGN KEY (id, published_version) REFERENCES business_revision (item_id, number)
                    DEFERRABLE INITIALLY DEFERRED;
                CREATE FUNCTION biz_reject_revision_change() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    RAISE EXCEPTION 'Business revisions are append-only';
                END;
                $$;
                CREATE TRIGGER biz_revision_append_only BEFORE UPDATE OR DELETE ON business_revision
                    FOR EACH ROW EXECUTE FUNCTION biz_reject_revision_change();
            """,
            reverse_sql="""
                DROP TRIGGER biz_revision_append_only ON business_revision;
                DROP FUNCTION biz_reject_revision_change();
                ALTER TABLE business_content DROP CONSTRAINT biz_published_revision_fk;
                ALTER TABLE business_content DROP CONSTRAINT biz_current_revision_fk;
            """,
        ),
    ]
