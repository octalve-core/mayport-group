"""Exercise real clamd protocol with an inert custom test signature."""
import hashlib
import io
import os
import sys
from pathlib import Path
from business.quarantine_scan import inspect_quarantine, clamd_scan, ScanUnavailable

bad=b"Mayport inert scanner integration signature 2026"
good=b"Mayport harmless scanner integration fixture"
if sys.argv[1]=="prepare":
    directory=Path(sys.argv[2])
    directory.mkdir(parents=True,exist_ok=True)
    # Local test-only hash signature; no malware or official signature download.
    (directory/"mayport-test.hdb").write_text(f"{hashlib.md5(bad).hexdigest()}:{len(bad)}:Mayport.Inert.Test\n")
elif sys.argv[1]=="verify":
    path=sys.argv[2]
    assert clamd_scan(io.BytesIO(good),socket_path=path)=="clean_candidate"
    assert clamd_scan(io.BytesIO(bad),socket_path=path)=="rejected"
    pdf=b"%PDF-1.7\nMayport inert integrity rehearsal\n%%EOF\n"
    result=inspect_quarantine(io.BytesIO(pdf),expected_size=len(pdf),expected_sha256=hashlib.sha256(pdf).hexdigest(),mime_type="application/pdf",socket_path=path)
    assert result["scan_verdict"]=="clean_candidate"
    try:clamd_scan(io.BytesIO(good),socket_path=path+".absent")
    except ScanUnavailable:pass
    else:raise AssertionError("Missing scanner accepted")
    print("MAYPORT_CLAMD_REAL_PROTOCOL passed clean, inert signature rejection, integrity and unavailable scanner checks")
else:raise SystemExit("Unknown rehearsal action")
