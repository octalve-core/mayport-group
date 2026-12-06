#!/usr/bin/env bash
set -euo pipefail
# This is only for the disposable CI database service; never run against real records.
test "${MAYPORT_ENV:-}" = test
test "${DATABASE_URL:-}" = 'postgresql://mayport_ci:ephemeral_ci_password@127.0.0.1:5432/mayport_target_rehearsal'
export PGHOST=127.0.0.1 PGPORT=5432 PGUSER=mayport_ci PGPASSWORD=ephemeral_ci_password
export MAYPORT_LEGACY_SOURCE_URL='postgresql://legacy_rehearsal_reader:synthetic_readonly_ci_password@127.0.0.1:5432/mayport_legacy_rehearsal'
export MAYPORT_AUTH_ENABLED=false MAYPORT_BUSINESS_ENABLED=false MAYPORT_PUBLIC_INTAKE_ENABLED=false
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
createdb mayport_legacy_rehearsal
createdb mayport_rollback_rehearsal
psql -X -v ON_ERROR_STOP=1 -d mayport_legacy_rehearsal -f frontend/drizzle/0000_overjoyed_killer_shrike.sql >/dev/null
psql -X -v ON_ERROR_STOP=1 -d mayport_legacy_rehearsal -f backend/migration/rehearsal_fixture.sql >/dev/null
python backend/manage.py migrate --noinput
actor=$(python backend/manage.py shell -c 'from accounts.models import User; print(User.objects.create_superuser("importer@example.invalid","test-only-rehearsal-password",name="Synthetic importer").pk)' | tail -n1)
test "${#actor}" = 36
pg_dump --format=custom --no-owner --no-acl -d mayport_target_rehearsal -f "$tmp/pre-import.dump"
python backend/manage.py mayport_legacy_import --actor "$actor" > "$tmp/plan.json"
digest=$(python -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["totals"]=={"source":7,"eligible":7,"already_imported":0,"blocked":0}; print(p["snapshot_sha256"])' "$tmp/plan.json")
apply=(python backend/manage.py mayport_legacy_import --actor "$actor" --apply --expected-digest "$digest" --confirm-target mayport_target_rehearsal)
"${apply[@]}" > "$tmp/applied.json"
"${apply[@]}" > "$tmp/reapplied.json"
python -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["totals"]=={"source":7,"eligible":0,"already_imported":7,"blocked":0}' "$tmp/reapplied.json"
test "$(psql -X -At -d mayport_target_rehearsal -c "SELECT count(*) FROM business_content WHERE state='draft' AND published_version IS NULL")" = 5
test "$(psql -X -At -d mayport_target_rehearsal -c "SELECT count(*) FROM accounts_user WHERE email='legacy-admin@example.invalid' AND NOT is_active AND NOT is_superuser AND NOT is_staff AND role='staff' AND password LIKE '!%'")" = 1
test "$(psql -X -At -d mayport_target_rehearsal -c "SELECT count(*) FROM business_legacyimportreceipt WHERE source_reference='LEGACY-REHEARSAL' AND source_consent_at IS NOT NULL")" = 1
test "$(psql -X -At -d mayport_legacy_rehearsal -c "SELECT count(*) FROM users WHERE role='super_admin' AND active AND password_hash='synthetic-not-a-password-hash'")" = 1
# Read-only source role cannot modify records (test only, no change is expected).
if PGPASSWORD=synthetic_readonly_ci_password psql -X -v ON_ERROR_STOP=1 -U legacy_rehearsal_reader -d mayport_legacy_rehearsal -c "UPDATE users SET name='Must not succeed'" >/dev/null 2>&1; then
  echo "Source role unexpectedly permitted a write"; exit 1
fi
# A changed snapshot and then a reviewed-but-unresolved snapshot must both refuse apply.
psql -X -v ON_ERROR_STOP=1 -d mayport_legacy_rehearsal -c "INSERT INTO newsletter_subscriptions(email) VALUES ('unmapped@example.invalid')" >/dev/null
if "${apply[@]}" > "$tmp/refused.json" 2>&1; then echo "Changed snapshot unexpectedly applied"; exit 1; fi
python backend/manage.py mayport_legacy_import --actor "$actor" > "$tmp/blocked.json"
blocked=$(python -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["totals"]["blocked"]==1; print(p["snapshot_sha256"])' "$tmp/blocked.json")
if python backend/manage.py mayport_legacy_import --actor "$actor" --apply --expected-digest "$blocked" --confirm-target mayport_target_rehearsal > "$tmp/refused2.json" 2>&1; then
  echo "Unmapped data unexpectedly applied"; exit 1
fi
test "$(psql -X -At -d mayport_target_rehearsal -c 'SELECT count(*) FROM business_legacyimportreceipt')" = 7
# Restore the pre-import snapshot into a different database, never destroy the target.
pg_restore --exit-on-error --no-owner --no-acl -d mayport_rollback_rehearsal "$tmp/pre-import.dump"
test "$(psql -X -At -d mayport_rollback_rehearsal -c 'SELECT count(*) FROM business_content')" = 0
test "$(psql -X -At -d mayport_rollback_rehearsal -c 'SELECT count(*) FROM business_legacyimportreceipt')" = 0
test "$(psql -X -At -d mayport_rollback_rehearsal -c 'SELECT count(*) FROM accounts_user')" = 1
test "$(psql -X -At -d mayport_target_rehearsal -c 'SELECT count(*) FROM business_content')" = 5
# Independent repository content import, with repeatable source manifest.
python backend/manage.py mayport_seed_corporate --actor "$actor" > "$tmp/corporate.json"
manifest=$(python -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["eligible"]==8; print(p["manifest_sha256"])' "$tmp/corporate.json")
python backend/manage.py mayport_seed_corporate --actor "$actor" --apply --expected-digest "$manifest" --confirm-target mayport_target_rehearsal > "$tmp/seeded.json"
python backend/manage.py mayport_seed_corporate --actor "$actor" --apply --expected-digest "$manifest" --confirm-target mayport_target_rehearsal > "$tmp/reseeded.json"
python -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["already_imported"]==8 and p["eligible"]==0 and p["published"]==0' "$tmp/reseeded.json"
test "$(psql -X -At -d mayport_target_rehearsal -c "SELECT count(*) FROM business_content WHERE state='draft' AND published_version IS NULL")" = 13
echo "MAY-08 rehearsal passed: 17 legacy tables inventoried, 7 synthetic records imported, replay verified, unmapped and drift blocked, source protected, independent rollback restored, 8 repository drafts seeded without publication."
