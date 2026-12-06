# Mayport Group digital platform

Independent Mayport corporate website, administration and staff platform. Django is the sole database and authentication authority.

## Repository
- `frontend/`: Next.js, TypeScript, Tailwind, local assets and frontend/browser tests.
- `backend/`: Django, DRF, PostgreSQL models, migrations and security tests.
- `docs/architecture/`: decisions, migration and acceptance records.
- Legacy Drizzle source is retained temporarily for migration evidence only. Do not execute old database or authentication scripts.

## Local development
Frontend (Node 22.16+, pnpm 11.19):
```sh
cd frontend
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```
Public static pages can be reviewed with the Django gateway disabled.

Backend (Python 3.12+, PostgreSQL 16):
```sh
cd backend
python -m venv .venv
# Activate the virtual environment for your operating system.
python -m pip install -r requirements.txt
# Export settings from .env.example using your local secret manager/shell.
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```
For a local integrated environment, set the exact localhost browser origin and RP ID in both apps and enable the gateway and auth/business flags only against disposable development data. No frontend DATABASE_URL is needed.

## Verification
Run `pnpm --dir frontend check`, and from backend run `python manage.py check`, `python manage.py makemigrations --check --dry-run`, and `python manage.py test`. CI also runs corporate browser checks and live gateway/WebAuthn integration.

## Deployment
Configure the Next.js hosting project root directory as `frontend`; the Python service uses `backend`. Never change live project settings or activate gateway/intake flags before staging and cutover approval. Keep secrets out of Git and frontend public environment variables. See MAY-08 migration and infrastructure documents.
