import uuid
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("accounts", "0001_initial")]
    operations = [
        migrations.AddField(model_name="user", name="security_stamp", field=models.UUIDField(default=uuid.uuid4, editable=False)),
        migrations.CreateModel(name="AuthThrottleBucket", fields=[
            ("fingerprint", models.CharField(max_length=64, primary_key=True, serialize=False)),
            ("attempts", models.PositiveIntegerField(default=0)),
            ("expires_at", models.DateTimeField(db_index=True)),
        ]),
        migrations.CreateModel(name="Passkey", fields=[
            ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
            ("credential_digest", models.CharField(max_length=64, unique=True)),
            ("credential_id", models.BinaryField()),
            ("public_key", models.BinaryField()),
            ("sign_count", models.PositiveBigIntegerField(default=0)),
            ("created_at", models.DateTimeField(auto_now_add=True)),
            ("revoked_at", models.DateTimeField(blank=True, null=True)),
            ("user", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="accounts.user")),
        ]),
        migrations.CreateModel(name="EnrollmentGrant", fields=[
            ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
            ("digest", models.CharField(max_length=64, unique=True)),
            ("expires_at", models.DateTimeField(db_index=True)),
            ("used_at", models.DateTimeField(blank=True, null=True)),
            ("user", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="accounts.user")),
        ]),
        migrations.CreateModel(name="Ceremony", fields=[
            ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
            ("purpose", models.CharField(max_length=12)),
            ("challenge", models.BinaryField()),
            ("binding", models.CharField(max_length=64)),
            ("security_stamp", models.UUIDField()),
            ("password_binding", models.CharField(max_length=64)),
            ("expires_at", models.DateTimeField(db_index=True)),
            ("used_at", models.DateTimeField(blank=True, null=True)),
            ("user", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="accounts.user")),
        ]),
        migrations.CreateModel(name="SecurityEvent", fields=[
            ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
            ("created_at", models.DateTimeField(auto_now_add=True, db_index=True)),
            ("action", models.CharField(max_length=40)),
            ("actor_id", models.UUIDField(blank=True, null=True)),
            ("subject_id", models.UUIDField(blank=True, null=True)),
            ("request_id", models.UUIDField(blank=True, null=True)),
        ]),
    ]
