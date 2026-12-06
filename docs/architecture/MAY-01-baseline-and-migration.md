# MAY-01 — Architecture decision and baseline gate

Approved 2026-12-06. Development only; no production deployment or production database operations.

## Approved decisions
- Consolidate Mayport into frontend/ and backend/ in one repository. Preserve the existing frontend at root until its baseline is verified.
- Use Django and Django REST Framework. Adapt only authorised Octalve-owned source and security patterns from octalve-console (read-only).
- Django ORM becomes the sole authoritative business-data layer after a rehearsed migration to independent Mayport PostgreSQL (Neon).
- Preserve all explicit routes and independent feature folders; redesign individual components and sections using Chevron-inspired editorial discipline and Mayport's approved identity.
- Implement server-enforced permissions, durable throttles, revocable sessions and administrator passkeys.
- Retain admin and staff portal architecture; client delivery remains subject to the agreed commercial scope.
- Use a separate development branch, reviewable commits and explicit production approval.

## Pinned reference revisions
- Mayport starting commit: 3b994d3b66a67d6c30906477d6d4bbc30a798417
- Console reference revision: bd9e66e68e248e6371176f44b837623a4ae4808d

## Baseline acceptance
Run from a fresh checkout with Node >=22.13.0 and pnpm 11.19.0:
```sh
pnpm install --frozen-lockfile
pnpm exec next typegen
pnpm check
```
The existing check script runs integrity tests, type checking, ESLint and production build. A successful run is required before moving frontend files or changing runtime code. Browser and integration tests are separate gates. At document creation no fresh run has been verified. Record the exact commit, runner, versions and check result; never substitute an earlier local result for a new run.

## Migration sequence
1. Verify unchanged root frontend and inventory routes, aliases, assets, environment variables, scripts and deployment roots.
2. Introduce a separately testable Python foundation with a custom user model from the first migration, explicit settings, independent secrets and no Console runtime dependency. Do not enable competing database writes.
3. Refine the design system and page-specific sections without changing public URLs.
4. Map existing Drizzle schemas to Django models. Rehearse on a disposable database with synthetic or authorised data; preserve identifiers, relationships, timestamps and audit history. Validate password compatibility or require secure password reset. Invalidate legacy sessions rather than importing live credentials.
5. Integrate through a controlled Next.js server-side API boundary. Verify CSRF, cookies, permissions and revocation. Switch database authority only after reconciliation and an approved rollback plan.
6. Relocate the frontend with history-preserving Git moves, update workspace/build paths and repeat all route and build checks.
7. Complete independent staging, access control, backup/recovery, content verification and launch acceptance. No production activation without explicit approval.

## Boundaries
Do not copy Console credentials, customer data, passkey records, billing, domain registration, hosting provisioning, payment integrations or Console-specific environment values. Reuse candidates are subject to dependency, ownership and security review. Keep detailed security findings in an appropriately restricted review channel, not in public repository documentation.

No secret values are required for this documentation or the baseline CI. No deployment steps are part of the baseline workflow.
