-- Execute as the Mayport database owner on the approved isolated database only.
-- mayport_runtime must be a non-owner, non-admin, login role.
-- No application data is modified by this script.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM mayport_runtime;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM mayport_runtime;
REVOKE CREATE ON SCHEMA public FROM mayport_runtime;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM mayport_runtime;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM mayport_runtime;
GRANT USAGE ON SCHEMA public TO mayport_runtime;
-- Django startup/migration inspection only, never change migration history.
GRANT SELECT ON django_migrations TO mayport_runtime;
GRANT SELECT ON accounts_user, accounts_passkey, accounts_enrollmentgrant, accounts_ceremony, accounts_auththrottlebucket, accounts_securityevent, django_session TO mayport_runtime;
GRANT UPDATE (password,last_login,security_stamp) ON accounts_user TO mayport_runtime;
GRANT INSERT ON accounts_passkey, accounts_ceremony, accounts_auththrottlebucket, accounts_securityevent TO mayport_runtime;
GRANT UPDATE ON accounts_auththrottlebucket TO mayport_runtime;
GRANT UPDATE (sign_count) ON accounts_passkey TO mayport_runtime;
GRANT UPDATE (used_at) ON accounts_enrollmentgrant, accounts_ceremony TO mayport_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON django_session TO mayport_runtime;
GRANT SELECT, INSERT, UPDATE ON business_content, business_enquiry, business_application, business_notification TO mayport_runtime;
GRANT SELECT, INSERT ON business_revision, business_asset, business_businessevent TO mayport_runtime;
GRANT USAGE, SELECT ON SEQUENCE accounts_securityevent_id_seq TO mayport_runtime;
-- No grants on legacy import receipts, Django migration history mutation, account role changes,
-- audit/revision deletion, DDL or maintenance commands. New tables default to no access.
