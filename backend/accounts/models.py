import uuid
from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        if not email or not email.strip():
            raise ValueError("Email is required")
        email = self.normalize_email(email.strip()).lower()
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Role.SUPER_ADMIN)
        if not password or extra_fields["is_staff"] is not True or extra_fields["is_superuser"] is not True or extra_fields["role"] != User.Role.SUPER_ADMIN:
            raise ValueError("Superuser requires password and privileged flags")
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    class Role(models.TextChoices):
        SUPER_ADMIN = "super_admin", "Super administrator"
        CORPORATE_ADMIN = "corporate_admin", "Corporate administrator"
        EDITOR = "editor", "Communications editor"
        APPROVER = "approver", "Content approver"
        HR_ADMIN = "hr_admin", "HR administrator"
        HSE_OFFICER = "hse_officer", "HSE officer"
        OPERATIONS_EDITOR = "operations_editor", "Operations editor"
        ENQUIRY_OFFICER = "enquiry_officer", "Enquiry officer"
        STAFF = "staff", "Staff"
        AUDITOR = "auditor", "Auditor"

    username = None
    first_name = None
    last_name = None
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(max_length=320, unique=True)
    name = models.CharField(max_length=160)
    role = models.CharField(max_length=40, choices=Role.choices, default=Role.STAFF)
    department = models.CharField(max_length=120, blank=True)
    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        constraints = [models.UniqueConstraint(Lower("email"), name="accounts_user_email_ci_unique")]

    def get_full_name(self):
        return self.name

    def get_short_name(self):
        return self.name
