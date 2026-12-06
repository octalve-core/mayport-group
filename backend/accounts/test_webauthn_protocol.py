"""Exercise the actual WebAuthn library with synthetic ES256 credentials.

No physical authenticator or browser is claimed: these are protocol-level fixtures.
"""
import base64
import hashlib
import json
import struct

import cbor2
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from django.test import Client, TestCase, override_settings

from accounts.models import Passkey, User
from accounts.security import issue_enrollment


def b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


@override_settings(MAYPORT_AUTH_ENABLED=True, MAYPORT_RP_ID="localhost", MAYPORT_WEBAUTHN_ORIGIN="http://localhost")
class WebAuthnProtocolTests(TestCase):
    def setUp(self):
        self.password = "Synthetic-test-password-123"
        self.user = User.objects.create_superuser("fixture@example.com", self.password, name="Fixture")
        self.client = Client(enforce_csrf_checks=True)
        self.key = ec.generate_private_key(ec.SECP256R1())
        self.credential_id = b"mayport-protocol-fixture-credential"
        self.rp_hash = hashlib.sha256(b"localhost").digest()

    def post(self, path, data):
        csrf = self.client.get("/api/v1/auth/csrf/").json()["csrf_token"]
        return self.client.post("/api/v1/auth/" + path + "/", data, content_type="application/json", HTTP_X_CSRFTOKEN=csrf)

    def client_data(self, kind, challenge, origin="http://localhost"):
        return json.dumps({"type": kind, "challenge": challenge, "origin": origin, "crossOrigin": False}, separators=(",", ":")).encode()

    def register(self):
        code = issue_enrollment(self.user.pk)
        start = self.post("enroll", {"code": code, "password": self.password})
        self.assertEqual(start.status_code, 200)
        options = start.json()
        numbers = self.key.public_key().public_numbers()
        cose = cbor2.dumps({1: 2, 3: -7, -1: 1, -2: numbers.x.to_bytes(32, "big"), -3: numbers.y.to_bytes(32, "big")})
        auth_data = self.rp_hash + bytes([0x45]) + struct.pack(">I", 0) + bytes(16) + struct.pack(">H", len(self.credential_id)) + self.credential_id + cose
        client_data = self.client_data("webauthn.create", options["public_key"]["challenge"])
        credential = {"id": b64(self.credential_id), "rawId": b64(self.credential_id), "type": "public-key",
                      "response": {"clientDataJSON": b64(client_data), "attestationObject": b64(cbor2.dumps({"fmt": "none", "attStmt": {}, "authData": auth_data}))}}
        response = self.post("enroll/finish", {"challenge_id": options["challenge_id"], "credential": credential})
        self.assertEqual(response.status_code, 200, response.content)
        self.assertTrue(Passkey.objects.filter(user=self.user, revoked_at__isnull=True).exists())

    def assertion(self, origin="http://localhost", valid_signature=True, uv=True):
        start = self.post("login", {"email": self.user.email, "password": self.password})
        self.assertEqual(start.status_code, 200)
        options = start.json()
        client_data = self.client_data("webauthn.get", options["public_key"]["challenge"], origin)
        auth_data = self.rp_hash + bytes([0x05 if uv else 0x01]) + struct.pack(">I", 1)
        signing_key = self.key if valid_signature else ec.generate_private_key(ec.SECP256R1())
        signature = signing_key.sign(auth_data + hashlib.sha256(client_data).digest(), ec.ECDSA(hashes.SHA256()))
        credential = {"id": b64(self.credential_id), "rawId": b64(self.credential_id), "type": "public-key",
                      "response": {"clientDataJSON": b64(client_data), "authenticatorData": b64(auth_data), "signature": b64(signature), "userHandle": b64(self.user.pk.bytes)}}
        return self.post("login/finish", {"challenge_id": options["challenge_id"], "credential": credential})

    def test_real_registration_and_signature_verification(self):
        self.register()
        self.assertEqual(self.assertion().status_code, 200)
        self.assertEqual(self.client.get("/api/v1/accounts/me/").status_code, 200)
        self.assertEqual(Passkey.objects.get(user=self.user).sign_count, 1)

    def test_wrong_origin_rejected(self):
        self.register()
        self.assertEqual(self.assertion(origin="https://wrong.example").status_code, 403)

    def test_invalid_signature_rejected(self):
        self.register()
        self.assertEqual(self.assertion(valid_signature=False).status_code, 403)

    def test_missing_user_verification_rejected(self):
        self.register()
        self.assertEqual(self.assertion(uv=False).status_code, 403)
