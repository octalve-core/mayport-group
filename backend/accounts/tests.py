from uuid import UUID
from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase, override_settings

User = get_user_model()


class FoundationTests(TestCase):
    def test_user_email_and_password(self):
        user = User.objects.create_user("  Staff@Example.com ", "test-password-123", name="Staff")
        self.assertEqual(user.email, "staff@example.com")
        self.assertTrue(user.check_password("test-password-123"))
        self.assertNotEqual(user.password, "test-password-123")
        self.assertEqual(user.role, User.Role.STAFF)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_case_insensitive_email_unique(self):
        User.objects.create_user("staff@example.com", name="Staff")
        with self.assertRaises(IntegrityError), transaction.atomic():
            User.objects.create(email="STAFF@example.com", name="Duplicate")

    def test_superuser_requires_privileged_flags(self):
        with self.assertRaises(ValueError):
            User.objects.create_superuser("admin@example.com", "test-password-123", name="Admin", is_staff=False)

    def test_health_is_minimal_and_uncached(self):
        response = self.client.get("/api/v1/health/", HTTP_X_REQUEST_ID="untrusted")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
        UUID(response["X-Request-ID"])
        self.assertIn("no-store", response["Cache-Control"])
        self.assertEqual(self.client.post("/api/v1/health/").status_code, 405)

    def test_account_requires_authentication(self):
        self.assertEqual(self.client.get("/api/v1/accounts/me/").status_code, 403)

    @override_settings(MAYPORT_AUTH_ENABLED=True)
    def test_account_view_is_read_only_and_revokes_inactive_user(self):
        user = User.objects.create_user("staff@example.com", name="Staff")
        self.client.force_login(user)
        session = self.client.session
        session['security_stamp'] = str(user.security_stamp)
        session['role_binding'] = 'staff:0:0:'
        session.save()
        response = self.client.get("/api/v1/accounts/me/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"id": str(user.pk), "name": "Staff", "role": "staff", "department": "", "capabilities": ["account.read", "staff.read"], "draft_kinds": [], "can_review": False, "global_scope": False})
        self.assertEqual(response["Cache-Control"], "no-store")
        self.assertEqual(self.client.post("/api/v1/accounts/me/").status_code, 405)
        user.is_active = False
        user.save(update_fields=["is_active"])
        self.assertEqual(self.client.get("/api/v1/accounts/me/").status_code, 403)

    def test_no_login_or_admin_bypass_routes(self):
        self.assertEqual(self.client.get("/admin/").status_code, 404)
        self.assertEqual(self.client.post("/api/v1/auth/login/").status_code, 404)
