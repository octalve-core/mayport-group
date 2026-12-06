from unittest.mock import patch
from types import SimpleNamespace
from django.test import Client, TestCase, override_settings
from django.utils import timezone
from accounts.models import AuthThrottleBucket, Ceremony, Passkey, SecurityEvent, User
from accounts.policy import allowed
from accounts.security import digest, issue_enrollment, offboard, revoke_sessions, spend

PASSWORD = "Mayport-test-password-123"


@override_settings(MAYPORT_AUTH_ENABLED=True, MAYPORT_RP_ID="localhost", MAYPORT_WEBAUTHN_ORIGIN="http://localhost")
class SecurityTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user("staff@example.com", PASSWORD, name="Staff")
        self.admin = User.objects.create_superuser("admin@example.com", PASSWORD, name="Admin")
        self.browser = Client(enforce_csrf_checks=True)

    def post(self, path, data):
        token = self.browser.get("/api/v1/auth/csrf/").json()["csrf_token"]
        return self.browser.post("/api/v1/auth/" + path + "/", data, content_type="application/json", HTTP_X_CSRFTOKEN=token)

    def login(self, user):
        return self.post("login", {"email": user.email, "password": PASSWORD})

    def test_csrf_and_staff_session(self):
        response = self.browser.post("/api/v1/auth/login/", {"email": self.user.email, "password": PASSWORD}, content_type="application/json")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(self.login(self.user).status_code, 200)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 200)
        revoke_sessions(self.user.pk)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)

    def test_admin_cannot_use_password_only(self):
        self.assertEqual(self.login(self.admin).status_code, 403)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)

    def test_privileged_session_without_passkey_rejected(self):
        self.browser.force_login(self.admin)
        session = self.browser.session
        session["security_stamp"] = str(self.admin.security_stamp)
        session.save()
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)

    def test_passkey_enroll_login_replay_and_revocation(self):
        code = issue_enrollment(self.admin.pk)
        start = self.post("enroll", {"code": code, "password": PASSWORD})
        self.assertEqual(start.status_code, 200)
        with patch("accounts.auth_views.verify_registration_response", return_value=SimpleNamespace(credential_id=b"test-id", credential_public_key=b"test-key", sign_count=0)) as verifier:
            self.assertEqual(self.post("enroll/finish", {"challenge_id": start.json()["challenge_id"], "credential": {}}).status_code, 200)
            self.assertTrue(verifier.call_args.kwargs["require_user_verification"])
        self.assertEqual(self.post("enroll", {"code": code, "password": PASSWORD}).status_code, 403)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)
        challenge = self.login(self.admin).json()["challenge_id"]
        assertion = {"challenge_id": challenge, "credential": {"id": "dGVzdC1pZA"}}
        with patch("accounts.auth_views.verify_authentication_response", return_value=SimpleNamespace(credential_id=b"test-id", new_sign_count=1)) as verifier:
            self.assertEqual(self.post("login/finish", assertion).status_code, 200)
            self.assertEqual(verifier.call_args.kwargs["expected_origin"], "http://localhost")
            self.assertTrue(verifier.call_args.kwargs["require_user_verification"])
            self.assertEqual(self.post("login/finish", assertion).status_code, 403)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 200)
        issue_enrollment(self.admin.pk, recovery=True)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)
        self.assertFalse(Passkey.objects.filter(user=self.admin, revoked_at__isnull=True).exists())

    def test_offboard(self):
        self.assertEqual(self.login(self.user).status_code, 200)
        offboard(self.user.pk)
        self.assertEqual(self.browser.get("/api/v1/accounts/me/").status_code, 403)
        self.user.refresh_from_db()
        self.assertFalse(self.user.is_active)
        self.assertFalse(self.user.has_usable_password())
        self.assertTrue(SecurityEvent.objects.filter(action="account_offboarded", subject_id=self.user.pk).exists())

    def test_role_separation(self):
        self.user.role = User.Role.EDITOR
        self.assertTrue(allowed(self.user, "content.draft"))
        self.assertFalse(allowed(self.user, "content.approve"))
        self.assertFalse(allowed(self.user, "accounts.manage"))
        self.user.role = "unknown"
        self.assertFalse(allowed(self.user, "account.read"))

    def test_durable_limit(self):
        self.assertEqual(spend("test", "identity", 2, 60), 0)
        self.assertEqual(spend("test", "identity", 2, 60), 0)
        self.assertGreater(spend("test", "identity", 2, 60), 0)
        self.assertEqual(AuthThrottleBucket.objects.count(), 1)
        AuthThrottleBucket.objects.update(expires_at=timezone.now())
        self.assertEqual(spend("test", "identity", 2, 60), 0)

    def test_unknown_identity_throttled(self):
        for _ in range(8):
            self.assertEqual(self.post("login", {"email": "missing@example.com", "password": PASSWORD}).status_code, 403)
        self.assertEqual(self.post("login", {"email": "missing@example.com", "password": PASSWORD}).status_code, 429)

    @override_settings(MAYPORT_AUTH_ENABLED=False)
    def test_feature_gate(self):
        self.assertEqual(self.browser.get("/api/v1/auth/csrf/").status_code, 404)
