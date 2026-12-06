"""Storage-independent first-pass integrity verification for the future quarantine worker.

This does not scan malware, parse or sanitise documents, or authorise delivery.
The caller must supply a trusted storage stream for a reserved immutable object.
"""
import hashlib
import hmac

MAX_ASSET_BYTES=10*1024*1024
SIGNATURES={"image/jpeg":b"\xff\xd8\xff","image/png":b"\x89PNG\r\n\x1a\n","application/pdf":b"%PDF-"}


class InvalidAsset(ValueError):
    pass


def inspect_stream(stream, *, expected_size, expected_sha256, mime_type):
    if type(expected_size) is not int or not 1<=expected_size<=MAX_ASSET_BYTES or mime_type not in SIGNATURES:
        raise InvalidAsset("Invalid asset declaration.")
    if not isinstance(expected_sha256,str) or len(expected_sha256)!=64:
        raise InvalidAsset("Invalid asset digest.")
    try:
        bytes.fromhex(expected_sha256)
    except ValueError as exc:
        raise InvalidAsset("Invalid asset digest.") from exc
    digest=hashlib.sha256()
    total=0
    prefix=b""
    while True:
        # Never trust Content-Length alone, and bound reads even from remote objects.
        chunk=stream.read(min(65536,expected_size-total+1))
        if not isinstance(chunk,bytes):
            raise InvalidAsset("Invalid binary stream.")
        if not chunk:
            break
        total+=len(chunk)
        if total>expected_size or total>MAX_ASSET_BYTES:
            raise InvalidAsset("Asset exceeds declared size.")
        if len(prefix)<8:
            prefix=(prefix+chunk)[:8]
        digest.update(chunk)
    if total!=expected_size or not prefix.startswith(SIGNATURES[mime_type]):
        raise InvalidAsset("Asset size or signature does not match declaration.")
    actual=digest.hexdigest()
    if not hmac.compare_digest(actual,expected_sha256.lower()):
        raise InvalidAsset("Asset digest does not match declaration.")
    return {"size":total,"sha256":actual,"mime_type":mime_type}
