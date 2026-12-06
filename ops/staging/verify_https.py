"""Read-only staging smoke checks. Run from an authorised operator machine.
Never prints headers, cookies, response contents, secrets or raw exception details.
"""
import http.client
import json
import os
import ssl
import sys
from urllib.parse import urlsplit

def origin(name):
    value=os.environ.get(name,"")
    url=urlsplit(value)
    if url.scheme!="https" or not url.hostname or url.username or url.password or url.path or url.query or url.fragment:
        raise ValueError("An exact HTTPS origin is required.")
    return url

def get(url,path,headers=None):
    with_connection=http.client.HTTPSConnection(url.hostname,url.port or 443,timeout=12,context=ssl.create_default_context())
    try:
        with_connection.request("GET",path,headers=headers or {})
        response=with_connection.getresponse()
        body=response.read(262145)
        if len(body)>262144:raise ValueError("Unexpected response size.")
        return response.status,response.getheaders(),body
    finally:with_connection.close()

def check():
    if os.environ.get("MAYPORT_ACCEPTANCE_ENV")!="staging":
        raise ValueError("Staging acceptance only.")
    frontend=origin("MAYPORT_STAGING_FRONTEND")
    backend=origin("MAYPORT_STAGING_BACKEND")
    if frontend.netloc==backend.netloc:raise ValueError("Separate origins required.")
    # Explicit target confirmation prevents using this against a live site accidentally.
    if os.environ.get("MAYPORT_CONFIRM_STAGING_HOST")!=frontend.hostname:
        raise ValueError("Confirm the authorised staging hostname.")
    secret=os.environ.get("MAYPORT_GATEWAY_SECRET","")
    if len(secret)<48:raise ValueError("Gateway secret missing.")
    status,headers,body=get(backend,"/api/v1/health/")
    assert status==200 and json.loads(body)=={"status":"ok"}
    status,_,_=get(backend,"/api/v1/ready/")
    assert status==403
    status,_,body=get(backend,"/api/v1/ready/",{"X-Mayport-Gateway":secret})
    assert status==200 and json.loads(body)=={"status":"ready"}
    status,_,_=get(backend,"/api/v1/auth/csrf/",{"X-Mayport-Gateway":"invalid","CF-Connecting-IP":"192.0.2.1"})
    assert status==403
    status,headers,body=get(frontend,"/api/platform/auth/csrf")
    assert status==200 and len(json.loads(body)["csrf_token"])==64
    cookies=[v.lower() for k,v in headers if k.lower()=="set-cookie"]
    assert any(v.startswith("__host-mayport_csrf=") and "; secure" in v and "; path=/" in v and "; samesite=lax" in v and "; domain=" not in v for v in cookies)
    assert any(k.lower()=="cache-control" and "no-store" in v.lower() for k,v in headers)
    print(json.dumps({"result":"passed","scope":"staging HTTPS, readiness, gateway boundary, CSRF cookie","physical_passkeys":"not tested"}))

if __name__=="__main__":
    try:check()
    except Exception:
        print("Staging smoke check failed; inspect protected operator diagnostics.",file=sys.stderr)
        raise SystemExit(1) from None
