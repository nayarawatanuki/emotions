BEGIN;

DO $roles$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'emotions_modern_app') THEN
    CREATE ROLE emotions_modern_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
      NOINHERIT NOREPLICATION NOBYPASSRLS;
  END IF;
  IF EXISTS (
    SELECT FROM pg_roles WHERE rolname = 'emotions_modern_app'
      AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
  ) THEN
    RAISE EXCEPTION 'The application role must not have administrative privileges';
  END IF;
END
$roles$;

REVOKE ALL ON SCHEMA emotions_modern FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA emotions_modern TO emotions_modern_app;

DO $permissions$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'accounts', 'account_tokens', 'auth_rate_limits', 'auth_sessions',
    'professionals', 'children', 'files', 'stored_image_bytes',
    'activities', 'activity_options', 'rewards', 'activity_results', 'activity_attempts'
  ] LOOP
    EXECUTE format('REVOKE ALL ON emotions_modern.%I FROM PUBLIC, anon, authenticated, service_role', table_name);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE ON emotions_modern.%I TO emotions_modern_app', table_name);
    IF NOT EXISTS (
      SELECT FROM pg_policies p
      WHERE p.schemaname = 'emotions_modern' AND p.tablename = table_name
        AND p.policyname = 'backend_read'
    ) THEN
      EXECUTE format('CREATE POLICY backend_read ON emotions_modern.%I FOR SELECT TO emotions_modern_app USING (true)', table_name);
      EXECUTE format('CREATE POLICY backend_insert ON emotions_modern.%I FOR INSERT TO emotions_modern_app WITH CHECK (true)', table_name);
      EXECUTE format('CREATE POLICY backend_update ON emotions_modern.%I FOR UPDATE TO emotions_modern_app USING (true) WITH CHECK (true)', table_name);
    END IF;
  END LOOP;
END
$permissions$;

ALTER TABLE emotions_modern.schema_migrations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON emotions_modern.schema_migrations FROM PUBLIC, anon, authenticated, service_role, emotions_modern_app;

COMMIT;
