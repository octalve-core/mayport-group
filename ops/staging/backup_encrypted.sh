#!/usr/bin/env bash
# Run on a separately approved backup worker. Never on a public CI runner.
# Requires pg_dump, age, sha256sum, and an approved private mounted backup destination.
set -euo pipefail
umask 077
: "${MAYPORT_BACKUP_ENV:?set staging or production}"
: "${MAYPORT_BACKUP_DB_NAME:?set expected database name}"
: "${MAYPORT_BACKUP_DIR:?set dedicated private backup mount}"
: "${MAYPORT_BACKUP_AGE_RECIPIENT:?set approved public encryption recipient}"
: "${PGHOST:?set direct owner/backup connection host}"
: "${PGUSER:?set approved backup role}"
: "${PGDATABASE:?set database name}"
: "${PGPASSFILE:?set protected credential file path}"
test "$MAYPORT_BACKUP_ENV" = staging || test "$MAYPORT_BACKUP_ENV" = production
test "$PGDATABASE" = "$MAYPORT_BACKUP_DB_NAME"
test "$PGSSLMODE" = verify-full
case "$PGHOST" in *-pooler*) echo "Direct connection required" >&2; exit 1;; esac
test -d "$MAYPORT_BACKUP_DIR" && test -w "$MAYPORT_BACKUP_DIR"
test -f "$PGPASSFILE"
test "$(stat -c '%a' "$PGPASSFILE")" = 600
stamp=$(date -u +%Y%m%dT%H%M%SZ)
name="mayport-$MAYPORT_BACKUP_ENV-$stamp.dump.age"
out="$MAYPORT_BACKUP_DIR/$name"
test ! -e "$out"
tmp=$(mktemp "$MAYPORT_BACKUP_DIR/.mayport-backup.XXXXXXXX")
trap 'rm -f "$tmp"' EXIT
# Stream encryption: no plaintext database dump on disk.
pg_dump --format=custom --no-owner --no-acl | age -r "$MAYPORT_BACKUP_AGE_RECIPIENT" -o "$tmp"
test -s "$tmp"
ln "$tmp" "$out"
(cd "$MAYPORT_BACKUP_DIR"; sha256sum "$name" > "$name.sha256")
printf 'Encrypted Mayport backup created: %s\n' "$name"
