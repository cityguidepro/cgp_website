-- Run once as the database owner in a transaction. Provision the login secret separately.
CREATE ROLE cgp_admin_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
CREATE SCHEMA cgp_private;
REVOKE ALL ON SCHEMA cgp_private FROM PUBLIC;
GRANT USAGE ON SCHEMA cgp_private, public TO cgp_admin_app;
ALTER ROLE cgp_admin_app SET search_path = cgp_private, public;
CREATE VIEW cgp_private.users WITH (security_barrier=true) AS
  SELECT id,role,updated_at,created_at,email,NULL::varchar AS reset_password_token,
    NULL::timestamp AS reset_password_expiration,salt,hash,
    NULL::timestamp AS reset_password_requested_at,login_attempts,lock_until
  FROM public.users WHERE role='super-admin' WITH LOCAL CHECK OPTION;
GRANT SELECT,UPDATE(login_attempts,lock_until,updated_at) ON cgp_private.users TO cgp_admin_app;
CREATE TABLE cgp_private.users_sessions (LIKE public.users_sessions INCLUDING ALL);
CREATE TABLE cgp_private.payload_kv (LIKE public.payload_kv INCLUDING ALL);
CREATE TABLE cgp_private.payload_preferences (LIKE public.payload_preferences INCLUDING ALL);
CREATE TABLE cgp_private.payload_preferences_rels (LIKE public.payload_preferences_rels INCLUDING ALL);
CREATE TABLE cgp_private.payload_locked_documents (LIKE public.payload_locked_documents INCLUDING ALL);
CREATE TABLE cgp_private.payload_locked_documents_rels (
  id serial PRIMARY KEY, "order" integer, parent_id integer NOT NULL REFERENCES cgp_private.payload_locked_documents(id) ON DELETE CASCADE,
  path varchar NOT NULL, users_id integer,cgp_documents_id integer,cgp_sections_id integer,
  cgp_knowledge_id integer,knowledge_sections_id integer,cgp_providers_id integer
);
ALTER TABLE cgp_private.payload_preferences_rels ADD FOREIGN KEY(parent_id) REFERENCES cgp_private.payload_preferences(id) ON DELETE CASCADE;
DO $setup$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['payload_kv','payload_preferences','payload_preferences_rels','payload_locked_documents'] LOOP
    EXECUTE format('CREATE SEQUENCE cgp_private.%I OWNED BY cgp_private.%I.id',t||'_id_seq',t);
    EXECUTE format('ALTER TABLE cgp_private.%I ALTER COLUMN id SET DEFAULT nextval(%L)',t,'cgp_private.'||t||'_id_seq');
  END LOOP;
END $setup$;
GRANT SELECT,INSERT,UPDATE,DELETE ON cgp_private.users_sessions,cgp_private.payload_kv,cgp_private.payload_preferences,cgp_private.payload_preferences_rels,cgp_private.payload_locked_documents,cgp_private.payload_locked_documents_rels TO cgp_admin_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA cgp_private TO cgp_admin_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.cgp_documents,public._cgp_documents_v,public.cgp_sections,public.cgp_knowledge,public._cgp_knowledge_v,public.knowledge_sections,public.cgp_providers,public._cgp_providers_v TO cgp_admin_app;
GRANT USAGE ON SEQUENCE public.cgp_documents_id_seq,public._cgp_documents_v_id_seq,public.cgp_sections_id_seq,public.cgp_knowledge_id_seq,public._cgp_knowledge_v_id_seq,public.knowledge_sections_id_seq,public.cgp_providers_id_seq,public._cgp_providers_v_id_seq TO cgp_admin_app;
