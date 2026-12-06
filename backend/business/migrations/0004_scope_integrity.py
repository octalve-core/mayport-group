from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [("business","0003_event_scope")]
    operations = [
        migrations.AddField(model_name="notification",name="department",field=models.CharField(max_length=120, db_index=True, default=""),preserve_default=False),
        migrations.AddConstraint(model_name="content",constraint=models.CheckConstraint(condition=models.Q(department__in=["corporate","communications","operations","hse","hr","procurement","general"]) | models.Q(kind="staff",department="all-staff"),name="biz_content_department_valid")),
        migrations.AddConstraint(model_name="content",constraint=models.CheckConstraint(condition=~models.Q(kind="vacancy") | models.Q(department="hr"),name="biz_vacancy_hr_only")),
        migrations.AddConstraint(model_name="revision",constraint=models.UniqueConstraint(fields=["item","id"],name="biz_revision_item_id")),
        migrations.RunSQL(
            "ALTER TABLE business_application ADD CONSTRAINT biz_application_revision_fk FOREIGN KEY (vacancy_id, vacancy_revision_id) REFERENCES business_revision (item_id,id) DEFERRABLE INITIALLY DEFERRED;",
            "ALTER TABLE business_application DROP CONSTRAINT biz_application_revision_fk;"
        ),
    ]
