"""Fail-closed scanner adapter, not an upload or promotion endpoint.

A future isolated worker must obtain an immutable private object stream, verify
its actual integrity, and submit the SAME verified bytes for malware scanning.
No caller-supplied scanner result is trusted.
"""
import socket
import struct
import tempfile
from .file_integrity import inspect_stream, InvalidAsset, MAX_ASSET_BYTES

class ScanUnavailable(RuntimeError):
    pass

def clamd_scan(stream, *, socket_path):
    """ClamAV local Unix INSTREAM transport; reject missing/ambiguous verdicts."""
    if not socket_path or not socket_path.startswith("/"):
        raise ScanUnavailable("Scanner socket must be an absolute local path.")
    try:
        with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as conn:
            conn.settimeout(10)
            conn.connect(socket_path)
            conn.sendall(b"zINSTREAM\x00")
            total=0
            while True:
                data=stream.read(65536)
                if not data:
                    break
                total+=len(data)
                if total>MAX_ASSET_BYTES:
                    raise ScanUnavailable("Scanner input exceeded limit.")
                conn.sendall(struct.pack("!I",len(data))+data)
            conn.sendall(b"\x00\x00\x00\x00")
            verdict=b""
            while b"\x00" not in verdict:
                chunk=conn.recv(256)
                if not chunk:
                    raise ScanUnavailable("Incomplete scanner response.")
                verdict+=chunk
                if len(verdict)>1024:
                    raise ScanUnavailable("Scanner response exceeded limit.")
    except OSError as exc:
        raise ScanUnavailable("Scanner unavailable.") from exc
    if verdict==b"stream: OK\x00":
        return "clean_candidate"
    if verdict.endswith(b" FOUND\x00") and verdict.startswith(b"stream: "):
        return "rejected"
    raise ScanUnavailable("Scanner did not return an authoritative verdict.")

def inspect_quarantine(stream, *, expected_size, expected_sha256, mime_type, socket_path):
    """Bound and spool once; integrity and scanner consume identical bytes."""
    if type(expected_size) is not int or not 1<=expected_size<=MAX_ASSET_BYTES:
        raise InvalidAsset("Invalid asset size.")
    with tempfile.TemporaryFile(mode="w+b") as local:
        count=0
        while True:
            chunk=stream.read(min(65536,expected_size-count+1))
            if not isinstance(chunk,bytes):
                raise InvalidAsset("Invalid binary stream.")
            if not chunk:
                break
            count+=len(chunk)
            if count>expected_size:
                raise InvalidAsset("Asset exceeds declared size.")
            local.write(chunk)
        local.seek(0)
        verified=inspect_stream(local,expected_size=expected_size,expected_sha256=expected_sha256,mime_type=mime_type)
        local.seek(0)
        verdict=clamd_scan(local,socket_path=socket_path)
        return {**verified,"scan_verdict":verdict}
