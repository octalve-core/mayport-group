# MAY-09B — Infrastructure completion and staging acceptance

## Status and decision boundaries
MAY-09 passed seven workflows at c6c5f53. On 2026-12-06 rechecked connected Vercel: Octalve Vault remains Hobby, no Mayport linked project. No commercial deployment or subscription change is authorized by an explicit billing decision. Vercel Hobby is non-commercial; commercial deployment needs Vercel Pro or an approved alternative. Railway Pro is an alternative for long-lived Python/worker containers. Keep the established Next.js/Django/Neon architecture; choose commercial hosting and cost limits first.

## Deployment package
Two Dockerfiles with separate roots frontend/ and backend/, non-root runtime, locked frontend packages, pinned Gunicorn, no secrets baked into image, no automatic schema migration on app startup. Build and scan images on approved hosting/CI; tags must be resolved to reviewed image digests before production. Dockerfiles are deployment recipes, not proof of a remote deployment. Python health endpoint is /api/v1/health/. Set gateway and runtime DB secrets only in the server secret manager, not frontend build or browser values. Use separate staging/production secret sets and a stable staging hostname. Disable public intake until Turnstile and privacy notice verified. On hosting ingress, independently verify proxy header sanitization before enabling SSL trust.

### Hosting options for owner decision
A. Vercel Pro frontend, approved long-lived Python container hosting plus scanner worker.
B. Railway Pro for both independent services and scanner worker, while retaining Neon PostgreSQL.
C. Existing approved commercial container infrastructure (if available).
Do not choose a paid subscription, upgrade a shared team, create bills, or change production routing automatically.

## Secrets matrix
Frontend runtime: MAYPORT_DJANGO_ENABLED, MAYPORT_DJANGO_URL, MAYPORT_BROWSER_ORIGIN, MAYPORT_GATEWAY_SECRET, MAYPORT_TRUST_EDGE_IP (false until verified), MAYPORT_EDGE_IP_SECRET if used. Public Turnstile site key only, at build time.
Backend runtime: MAYPORT_ENV=staging, DJANGO_SECRET_KEY, exact DJANGO_ALLOWED_HOSTS and DJANGO_CSRF_TRUSTED_ORIGINS, DATABASE_URL restricted mayport_runtime with sslmode=verify-full, gateway secret shared with Next, exact RP ID and WebAuthn origin, auth/business flags, intake disabled. Separate owner credentials only in migration/operator job. No real secrets are in Git. Generate independent secrets with an approved manager, restrict access, test rotation.
Cloudflare: account/zone access, TLS Full (strict), WAF and rate limits for login/enrollment/intake, prevent direct-origin bypass, authenticated edge header, private cache bypass. Do not modify production DNS. Use staging-only records and least-privilege scoped API token through approved account tooling.
Private media: two private R2 buckets (quarantine and verified delivery), separate worker credentials and bucket-level access, no r2.dev/public ACL, immutable version binding, short-lived authorized retrieval. ClamAV worker must have fresh official signatures and private Unix socket, fail closed; no clean-file delivery until full processing, sanitization and permission tests. Current scanner CI uses an inert custom signature only to prove protocol. Not production detection coverage.

## Database, backup and operational monitoring
Hosted Neon staging project holy-scene-61723623 / br-steep-field-bh7k1jvg. Rechecked 24 migration records; zero users, business content and import receipts. Snapshot snap-odd-glitter-bhsxmfo5 expires 2026-12-13; restoration branch br-falling-credit-bhu82gbu verified in MAY-09. Schedule still empty, automatic snapshots unavailable on current plan. Six-hour PITR is not a production backup policy. ops/staging/backup_encrypted.sh is an operator recipe, not a deployed schedule. Configure dedicated backup worker, direct TLS connection, protected PGPASSFILE, public age recipient, private mounted storage and daily scheduler; test encrypted restore into separate isolated database. Agree retention, RPO/RTO, monitoring and failure alerts. Never upload private dumps as CI artifacts. Monitor liveness, protected readiness, p95, errors, 429/403 spikes, backup success, scanner signature freshness and Neon consumption. External uptime/alert delivery requires approved endpoint and recipients.

## Staging acceptance
1. Confirm hosting commercial plan and approved cost ceiling; allocate separate staging services and hostnames. No production aliases.
2. Provision secret-manager values with least privilege and verify no secret in build logs, browser bundle, Docker image or Git.
3. Apply or verify schema using owner connection, runtime role separately; existing schema must not be overwritten.
4. Run ops/staging/verify_https.py from authorized operator environment. It uses real certificate validation, checks direct-origin denial, authenticated readiness, secure host-only CSRF cookie and no-store. It does not test physical devices, Cloudflare WAF, passkey enrollment or session cookie.
5. Perform actual physical passkey enrollment/login, recovery/revocation on iOS Safari, Android Chrome and desktop browsers/security key; record device/browser and pass/fail, not credential material. Test wrong origin, untrusted proxy and direct origin with approved scope.
6. Run browser acceptance for every corporate route, desktop/mobile, zoom, screen-reader, keyboard, contrast, reduced motion. Automated axe and local navigation timings are not full WCAG compliance or field Core Web Vitals. Measure real staging on representative network/device and review actual assets.
7. Configure real Turnstile test widget, run enquiry and application smoke with synthetic records only; validate no unexpected data and check retention.
8. Provision private storage and scanner; verify actual object integrity, stale signatures, scan failure, wrong content type/size, cross-department authorization and no public exposure. Keep uploads disabled until passed.
9. Review the eight repository-derived draft records with Mayport's authorized owner. Verify each claim, logo, leadership image, project references and source evidence. No new facts or public publication without independent approval. Confirm legacy DB identity and read-only access; run MAY-08 plan, reconcile all 17 tables and resolve every blocked table before approved apply. No live record import in this increment.
10. Record named security/operations/content owner sign-offs. Do not merge or deploy production until all blockers resolved.

## Current external blockers
Commercial hosting billing/account selection; Cloudflare zone access; private storage/worker credentials; backup schedule and alert destination; stable staging domains and real physical devices; source legacy database and verified corporate factual approval. CI rehearsals are disposable tests, not hosted acceptance. Remaining moderate frontend advisory requires review. No production change is authorized.

References: https://vercel.com/docs/plans/hobby ; https://docs.railway.com/pricing ; https://developers.cloudflare.com/r2/api/s3/presigned-urls/ ; https://docs.clamav.net/manual/Usage/ClamdProtocol.html ; https://playwright.dev/docs/accessibility-testing .
