-- Synthetic data only, used by the disposable CI migration rehearsal.
INSERT INTO users(id,email,name,password_hash,role,department,active,mfa_enabled,mfa_secret_encrypted)
VALUES ('10000000-0000-4000-8000-000000000001','legacy-admin@example.invalid','Legacy administrator','synthetic-not-a-password-hash','super_admin','hr',true,true,'synthetic-secret-not-imported');
INSERT INTO enquiries(id,reference,type,name,email,message,consent_at,created_at)
VALUES ('20000000-0000-4000-8000-000000000001','LEGACY-REHEARSAL','general','Synthetic visitor','visitor@example.invalid','Synthetic enquiry for the migration rehearsal.','2026-01-01T09:00:00Z','2026-01-01T09:01:00Z');
INSERT INTO pages(id,slug,title,excerpt,content,status)
VALUES ('30000000-0000-4000-8000-000000000001','legacy-page','Legacy page','Summary',to_jsonb('Synthetic body'::text),'published');
INSERT INTO services(id,slug,title,summary,content,status)
VALUES ('40000000-0000-4000-8000-000000000001','legacy-service','Legacy service','Summary','["First","Second"]'::jsonb,'published');
INSERT INTO projects(id,slug,title,category,summary,content,status,client_name,location)
VALUES ('50000000-0000-4000-8000-000000000001','legacy-project','Legacy project','Synthetic category','Summary',to_jsonb('Synthetic body'::text),'published','Synthetic client','Synthetic location');
INSERT INTO news_posts(id,slug,title,category,excerpt,content,status)
VALUES ('60000000-0000-4000-8000-000000000001','legacy-news','Legacy news','Synthetic category','Summary',to_jsonb('Synthetic body'::text),'published');
INSERT INTO vacancies(id,slug,title,department,location,employment_type,description,status,closes_at)
VALUES ('70000000-0000-4000-8000-000000000001','legacy-vacancy','Legacy vacancy','Engineering','Synthetic location','Full time',to_jsonb('Synthetic description'::text),'published','2027-01-01T00:00:00Z');

CREATE ROLE legacy_rehearsal_reader LOGIN PASSWORD 'synthetic_readonly_ci_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
GRANT CONNECT ON DATABASE mayport_legacy_rehearsal TO legacy_rehearsal_reader;
GRANT USAGE ON SCHEMA public TO legacy_rehearsal_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO legacy_rehearsal_reader;
