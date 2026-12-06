import hashlib
from io import BytesIO
from unittest.mock import patch, MagicMock
from django.test import SimpleTestCase
from .file_integrity import InvalidAsset
from .quarantine_scan import inspect_quarantine, clamd_scan, ScanUnavailable

class QuarantineScanTests(SimpleTestCase):
    def test_same_bytes_are_verified_and_scanned(self):
        data=b"%PDF-1.7\nsynthetic"
        def verify(stream,**kwargs):
            self.assertEqual(stream.read(),data)
            return "clean_candidate"
        with patch("business.quarantine_scan.clamd_scan",side_effect=verify) as scan:
            result=inspect_quarantine(BytesIO(data),expected_size=len(data),expected_sha256=hashlib.sha256(data).hexdigest(),mime_type="application/pdf",socket_path="/fixture")
            self.assertEqual(result["scan_verdict"],"clean_candidate")
            self.assertNotIn("url",result)
            with self.assertRaises(InvalidAsset):
                inspect_quarantine(BytesIO(data),expected_size=len(data),expected_sha256="0"*64,mime_type="application/pdf",socket_path="/fixture")
            self.assertEqual(scan.call_count,1)

    def test_unavailable_and_unexpected_verdict_fail_closed(self):
        with self.assertRaises(ScanUnavailable):
            clamd_scan(BytesIO(b"fixture"),socket_path="/nonexistent-mayport-test-socket")
        for response,expected in ((b"stream: OK\x00","clean_candidate"),(b"stream: Test-Signature FOUND\x00","rejected"),(b"stream: ERROR\x00",None),(b"",None)):
            sock=MagicMock()
            sock.__enter__.return_value=sock
            sock.recv.return_value=response
            with patch("business.quarantine_scan.socket.socket",return_value=sock):
                if expected:
                    self.assertEqual(clamd_scan(BytesIO(b"fixture"),socket_path="/fixture"),expected)
                else:
                    with self.assertRaises(ScanUnavailable):
                        clamd_scan(BytesIO(b"fixture"),socket_path="/fixture")
