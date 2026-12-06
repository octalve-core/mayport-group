# Mayport Python foundation

Independent Django/DRF application. The root Next.js frontend remains unchanged. Do not connect the backend to Console or the existing Drizzle production database.

Use Python 3.12+ and an isolated PostgreSQL database. Create a virtual environment, install requirements.txt, export the variables in .env.example (use a generated independent secret and a disposable PostgreSQL URL), then run from backend/:

```sh
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py migrate
python manage.py test
python manage.py runserver
```

The production default fails closed without explicit credentials and allowed hosts. Deployed database URLs require TLS; pooled runtime connections and direct migration connections must be evaluated in staging. No migration runs automatically at startup. No public registration, login, admin or password reset endpoint exists yet. The account endpoint is session-authenticated and read-only; the health endpoint reports process liveness only.

Django 6.0.11 is selected over the Console 6.0.9 pin after review of the December 2, 2026 security release. The minimal dependency set is independently verified through CI. Architecture patterns adapted from Console include explicit environment configuration and database sessions; no Console credentials or runtime imports are present.

The custom UUID email user is established in migration 0001. Role labels are not a complete permission system. The next security increment must implement explicit permissions, durable throttling, credential enrollment and recovery, revocation, CSRF-safe sign-in and audit events before enabling login. Production HSTS subdomain/preload policy requires verification of all affected domains. The backend intentionally does not trust a proxy SSL header by default; enable only for a verified ingress.

See Django deployment checklist and custom-user guidance: https://docs.djangoproject.com/en/6.0/howto/deployment/checklist/ and https://docs.djangoproject.com/en/6.0/topics/auth/customizing/ . DRF permission and CSRF guidance: https://www.django-rest-framework.org/api-guide/permissions/ and https://www.django-rest-framework.org/api-guide/authentication/ .
