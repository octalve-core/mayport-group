# Mayport Group digital platform

Independent production-oriented source for Mayport Oil & Gas Company Limited. The project contains the corporate website, secure administration architecture and staff workspace. It does not depend on OpenAI services.

## Requirements

- Node.js 22.13 or newer
- pnpm 11
- PostgreSQL 15 or newer
- Cloudflare Turnstile keys for production forms
- S3-compatible object storage such as Cloudflare R2 for production uploads

## Local installation

```bash
pnpm install
cp .env.example .env.local
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Open `http://localhost:3000`.

The database commands require a working `DATABASE_URL`. Static public pages can be reviewed before a database is connected, but enquiries, authentication and administration persistence require PostgreSQL.

## Validation

```bash
pnpm typecheck
pnpm lint
pnpm build
```

Or run all three:

```bash
pnpm check
```

## Architecture

- `src/app/(corporate)` — explicit public App Router routes
- `src/features/home` — independently editable homepage components and sections
- `src/features/company` — company and leadership feature folders
- `src/features/services` — one independent folder per service
- `src/features/projects` — project overview, current, completed, cases and locations
- `src/features/sustainability` — HSE, environment, community, local content and ESG
- `src/features/media` — newsroom, releases, gallery and documents
- `src/features/careers` — careers, vacancies and graduate pages
- `src/features/admin` — independently editable administration modules
- `src/features/portal` — independently editable staff workspace modules
- `src/app/api` — server-side API endpoints
- `src/app/lib/auth` — signed sessions, password verification and role enforcement
- `src/app/lib/db/schema.ts` — PostgreSQL/Drizzle schema
- `drizzle` — generated SQL migrations
- `src/lib/validation` — Zod request contracts
- `src/lib/security` — origin, Turnstile and privacy-preserving request controls

## Images and content

Every inner page owns its text and hero image in its local `data.ts`. Temporary licensed stock references can be replaced there without changing section code. Approved Mayport leadership portraits and supplied hero assets are stored under `public/images`.

## Security notes

- Never commit `.env.local` or production credentials.
- Use separate database credentials for development, staging and production.
- Enable Cloudflare WAF, rate limits, Turnstile, DNSSEC and Full (Strict) TLS.
- Restrict `/admin` through application authentication, MFA and preferably Cloudflare Access.
- Store private documents in R2 and issue short-lived signed links.
- Run migrations, backup verification and an independent security review before launch.
