"""Container runtime; no migration or owner credentials at server startup."""
import os

bind = "0.0.0.0:" + str(int(os.environ.get("PORT", "8000")))
workers = int(os.environ.get("MAYPORT_WEB_WORKERS", "2"))
threads = 2
worker_class = "gthread"
timeout = 30
graceful_timeout = 20
keepalive = 5
max_requests = 2000
max_requests_jitter = 200
limit_request_line = 4094
limit_request_fields = 50
limit_request_field_size = 8190
accesslog = None  # Django emits privacy-minimised structured operational events.
errorlog = "-"
# Trust no arbitrary forwarded headers in Gunicorn. Django's explicit proxy
# SSL configuration is enabled only after verified platform ingress.
forwarded_allow_ips = ""
