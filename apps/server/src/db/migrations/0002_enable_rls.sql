-- Migration: 0002_enable_rls.sql
-- Enable Row-Level Security on tenant-scoped tables and create example policies

BEGIN;

-- Enable RLS
ALTER TABLE IF EXISTS organization ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS organization_member ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS api_key ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS nda_document ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS nda_acceptance ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS audit_log ENABLE ROW LEVEL SECURITY;

-- Create simple policies that reference a session variable 'myapp.organization_id'
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'organization' AND policyname = 'organization_isolation'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY organization_isolation ON organization USING (id = current_setting('myapp.organization_id')::uuid);
    $sql$;
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'api_key' AND policyname = 'org_scoped'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY org_scoped ON api_key USING (organization_id = current_setting('myapp.organization_id')::uuid);
    $sql$;
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'nda_document' AND policyname = 'nda_scoped'
  ) THEN
    EXECUTE $sql$
      CREATE POLICY nda_scoped ON nda_document USING (organization_id = current_setting('myapp.organization_id')::uuid);
    $sql$;
  END IF;
END$$;

COMMIT;
