"""CI verification of exact SQL privilege boundaries; never uses a real account."""
import os
import psycopg
from pathlib import Path
from psycopg import errors

dsn=os.environ["DATABASE_URL"]
if os.environ.get("MAYPORT_ENV")!="test" or not dsn.endswith("/mayport_schema_rehearsal"):
    raise SystemExit("Disposable rehearsal only.")
with psycopg.connect(dsn,autocommit=True) as conn:
    conn.execute("CREATE ROLE mayport_runtime NOLOGIN NOSUPERUSER NOCREATEROLE NOCREATEDB NOINHERIT")
    conn.execute(Path(__file__).with_name("runtime_privileges.sql").read_text())
    conn.execute("SET ROLE mayport_runtime")
    for table in ("accounts_user","business_revision","business_businessevent","accounts_securityevent"):
        assert conn.execute("SELECT has_table_privilege(current_user,%s,'SELECT')",(table,)).fetchone()[0]
    assert conn.execute("SELECT has_column_privilege(current_user,'accounts_user','security_stamp','UPDATE')").fetchone()[0]
    assert not conn.execute("SELECT has_column_privilege(current_user,'accounts_user','role','UPDATE')").fetchone()[0]
    for statement in ("UPDATE accounts_user SET role='super_admin' WHERE false",
                      "DELETE FROM business_revision WHERE false",
                      "UPDATE business_businessevent SET action='invalid' WHERE false",
                      "DELETE FROM accounts_securityevent WHERE false",
                      "SELECT * FROM business_legacyimportreceipt",
                      "DELETE FROM django_migrations WHERE false",
                      "CREATE TABLE public.forbidden_test (id int)",
                      "TRUNCATE business_content"):
        try:
            conn.execute(statement)
        except errors.InsufficientPrivilege:
            continue
        raise AssertionError("Unexpected runtime permission: "+statement)
    assert conn.execute("SELECT count(*) FROM django_migrations").fetchone()[0]>0
    conn.execute("RESET ROLE")
print("MAYPORT_RUNTIME_PRIVILEGES verified restricted account fields, append-only history, migration privacy, no DDL or truncate")
