from django.db import migrations, models

class Migration(migrations.Migration):
    dependencies = [("business", "0007_security_audit_integrity")]
    operations = [migrations.AddField(model_name="application", name="cv_url", field=models.URLField(max_length=2048, blank=True, default=""))]
