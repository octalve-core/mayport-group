# MAY-08 — database migration and repository consolidation

## Independent applications and data authority
Frontend build root is frontend/; backend build root is backend/. Next.js does not receive database credentials. Django owns runtime authentication, business data, content state and publication. Legacy Drizzle schema/source remain evidence until actual data migration acceptance; obsolete database and password scripts are no longer exposed as frontend package commands. Do not execute archived scripts. Remove the unused packages and lockfile entries only after verified migration and a clean frozen-lockfile build.

## Legacy mapping inventory
All 17 legacy tables are counted from a repeatable-read, read-only snapshot. Mapped fields are allowlisted; passwords, MFA secrets and session tokens are never selected. The importer does not imply that the old schema contains real production records.

| Source | Target / disposition |
| --- | --- |
| users | Django User with original UUID, normalized email/name; inactive, unusable password, staff role, no department; supervised role/account re-enrollment required |
| enquiries | Business Enquiry, retained UUID and submitted timestamp; mapped category/department/status; historical reference/consent in receipt; privacy version legacy-unverified; assigned rows blocked for review |
| pages | Content kind page + revision 1, corporate, draft |
| services | Content kind service + revision 1, operations, draft |
| projects | Content kind project + revision 1, operations, draft; additional source fields retained as review text |
| news_posts | Content kind news + revision 1, communications, draft |
| vacancies | Content kind vacancy + revision 1, HR, draft; closing date required |
| announcements | Archive/review required; audience and expiry require explicit mapping |
| audit_logs | Restricted historical archive; never fabricate new audit events as old events |
| internal_notes | Archive/review; sensitivity and object relationships require mapping |
| job_applications | Archive/review; vacancy revision binding, CV storage, consent and retention need verification |
| leadership_profiles | Archive/review; profile and image approvals required |
| media_assets | Archive/review; metadata is not proof of binary identity, permissions or clean scan |
| newsletter_subscriptions | Archive/review; consent and unsubscribe history cannot be inferred |
| sessions | Retire; never import credentials or session state |
| site_settings | Archive/review; no automatic configuration or secret import |
| staff_documents | Archive/review; audience and private file binding need verification |

Unknown categories/statuses, assigned enquiries, ambiguous structured JSON, duplicate identifiers, changed snapshots/targets and every populated unmapped table block apply. This is deliberately conservative. A full real-world import may require a separately approved mapping extension or reconciled source extract with documented archive dispositions. No silent discard. The current importer handles plain JSON strings or lists of strings only; other rich content remains unresolved. The source archive remains necessary for omitted columns, historical timestamps and original workflow/role information.

## Operator rehearsal and cutover
1. Identify the actual legacy database and confirm ownership, controller approval and retention obligations. Freeze source writes for final reconciliation; make an encrypted, access-controlled backup using a direct connection and verify restoration into an isolated branch/database. Do not put dumps in Git or CI artifacts.
2. Prepare an empty independent target with Django migrations. Use a distinct database name for the source. Set MAYPORT_ENV=test or staging, all application gates false. Set MAYPORT_LEGACY_SOURCE_URL in the operator environment to a dedicated read-only source role; for staging use direct TLS verify-full. Use a direct Django target connection for migration. Create an authorised import actor through the supervised account procedure. Run the command without --apply first.
3. Review every table's count, blocked reason and snapshot digest. Resolve conflicts and unsupported rows. The report contains counts/reasons, not row PII. Run apply only with the reviewed digest and exact target database name:
   `python manage.py mayport_legacy_import --actor <uuid> --apply --expected-digest <sha256> --confirm-target <db>`
4. Re-run plan and apply against the identical snapshot before opening the app. All eligible rows should become already_imported, with zero blocked. The ledger is append-only; no existing record is overwritten. Apply is one target transaction; source reads are bounded and read-only. Import uses a maintenance advisory lock, not a substitute for disabling all other writes.
5. Repository-derived content is separate: `python manage.py mayport_seed_corporate --actor <uuid>`; review the manifest and apply with the same explicit target and digest flags. Eight draft records (company overview + seven divisions) are tied to repository source blob hashes. They are **not client-certified facts or publication approval**. Existing public page designs remain static until approved CMS records are published. Resolve collisions manually; never seed over existing content.
6. Reconcile counts, UUIDs, field mappings, historical references, consent, privacy, role assignments, draft/public isolation and append-only constraints. Run the full test suite on the isolated target. Only then seek cutover approval. Re-enroll authorised staff; do not reuse old credentials.
7. Rollback before activation: restore the verified pre-import target snapshot/dump into a separate database/branch, validate, then repoint approved staging configuration. Do not delete immutable revisions or receipts to undo imports. After activation, suspend writes and reconcile post-cutover changes before any rollback; do not revert live data blindly. Source stays intact. A rehearsal uses synthetic data only.

## Neon and deployment boundaries
Dedicated Mayport project: holy-scene-61723623 (PostgreSQL 16, AWS Frankfurt, initial staging branch br-steep-field-bh7k1jvg, database mayport). It is not connected to the deployed application. Free-plan provider defaults were used because custom suspend configuration was denied. Review hosting proximity, data residency and plan/usage before production. Use separate staging and production credentials and preferably separate projects/branches subject to approved budget and recovery policy. No Console credentials or tables are reused. Never embed connection strings in Git, frontend configuration, or logs.

Use a direct owner/migration connection for schema migration and backup, and a narrowly granted runtime role on the pooled connection for app traffic. Runtime must not own schema or have DDL, role administration, truncate, or mutation access to append-only history. Restrict grants table-by-table after Django migration inventory; test all runtime workflows with the actual role before cutover. Do not use default Neon admin role for serving application traffic.

Vercel Next.js project Root Directory must be frontend; Python service root backend. Deployment settings are not changed by this phase. References: https://neon.com/docs/connect/connection-pooling ; https://www.postgresql.org/docs/current/app-pgdump.html ; https://vercel.com/docs/monorepos .

## File processing requirements (not provisioned)
Use separate private quarantine and verified-delivery object storage; no public ACL, public bucket URL or automatic file promotion. Reserve identity/size/hash, upload under constrained expiring authorization, bind immutable object version, independently stream and verify MIME/size/hash/signature, scan via isolated worker, validate outcome and retry/failure state, then grant authorised short-lived retrieval. Use attachment-safe delivery headers, approved retention/deletion procedures, quotas and audit. Never trust client-supplied MIME or scan claims. Requires approved storage provider, region, credentials, scanner, operational monitoring and realistic attack tests. Until provisioned, keep upload and download unavailable.

## Acceptance status
Repository restructure and migration tooling are subject to CI verification. Actual legacy connection, production records, source archive, final content sign-off, hosted schema application, runtime-role grants, storage provisioning, deployment and production acceptance are separate outstanding gates.
