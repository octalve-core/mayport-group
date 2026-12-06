from django.test import TestCase, override_settings
from django.db import DatabaseError, transaction
from accounts.models import SecurityEvent
from accounts.security import client_ip
from types import SimpleNamespace

SECRET="test-only-gateway-secret-with-sufficient-entropy-1234567890"

class GatewayHardeningTests(TestCase):
    @override_settings(MAYPORT_GATEWAY_REQUIRED=True,MAYPORT_GATEWAY_SECRET=SECRET,MAYPORT_AUTH_ENABLED=True)
    def test_direct_access_and_forged_gateway_rejected(self):
        self.assertEqual(self.client.get("/api/v1/health/").status_code,200)
        for headers in ({},{"HTTP_X_MAYPORT_GATEWAY":"wrong"},{"HTTP_CF_CONNECTING_IP":"192.0.2.1","HTTP_X_FORWARDED_FOR":"192.0.2.2"}):
            self.assertEqual(self.client.get("/api/v1/auth/csrf/",**headers).status_code,403)
        response=self.client.get("/api/v1/auth/csrf/",HTTP_X_MAYPORT_GATEWAY=SECRET)
        self.assertEqual(response.status_code,200)
        self.assertIn("no-store",response["Cache-Control"])
        self.assertNotIn(SECRET,response.content.decode())

    @override_settings(MAYPORT_GATEWAY_REQUIRED=True,MAYPORT_GATEWAY_SECRET=SECRET)
    def test_readiness_is_not_public(self):
        self.assertEqual(self.client.get("/api/v1/ready/").status_code,403)
        self.assertEqual(self.client.get("/api/v1/ready/",HTTP_X_MAYPORT_GATEWAY=SECRET).json(),{"status":"ready"})

    def test_forwarding_headers_are_not_ip_authority(self):
        request=SimpleNamespace(META={"REMOTE_ADDR":"192.0.2.4","HTTP_CF_CONNECTING_IP":"203.0.113.1","HTTP_X_FORWARDED_FOR":"203.0.113.2"})
        self.assertEqual(client_ip(request),"192.0.2.4")

    def test_security_audit_append_only(self):
        row=SecurityEvent.objects.create(action="fixture")
        with self.assertRaises(DatabaseError),transaction.atomic():
            SecurityEvent.objects.filter(pk=row.pk).update(action="changed")
        with self.assertRaises(DatabaseError),transaction.atomic():
            SecurityEvent.objects.filter(pk=row.pk).delete()


    @override_settings(MAYPORT_TRUST_EDGE_IP=True)
    def test_only_authenticated_gateway_can_supply_ip(self):
        meta={"REMOTE_ADDR":"192.0.2.4","HTTP_X_MAYPORT_CLIENT_IP":"203.0.113.1"}
        self.assertEqual(client_ip(SimpleNamespace(META=meta)),"192.0.2.4")
        self.assertEqual(client_ip(SimpleNamespace(META=meta,mayport_gateway_verified=True)),"203.0.113.1")
        self.assertEqual(client_ip(SimpleNamespace(META={**meta,"HTTP_X_MAYPORT_CLIENT_IP":"bad"},mayport_gateway_verified=True)),"unattributed")
