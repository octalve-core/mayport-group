from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [("business","0002_integrity")]
    operations = [
        migrations.AddField(model_name="businessevent", name="department", field=models.CharField(max_length=120, blank=True, db_index=True, default=""), preserve_default=False),
        migrations.RemoveConstraint(model_name="content",name="biz_content_publication_valid"),
        migrations.AddConstraint(model_name="content",constraint=models.CheckConstraint(
            condition=models.Q(published_version__isnull=True,published_at__isnull=True) | models.Q(published_version__isnull=False,published_version__gte=1,published_version__lte=models.F("revision"),published_at__isnull=False),
            name="biz_content_publication_valid")),
    ]
