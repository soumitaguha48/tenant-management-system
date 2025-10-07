-- Row-Level Security policies for tenant isolation
-- Example: enable RLS and restrict access to rows matching the current organization

-- Enable RLS on organization scoped tables
ALTER TABLE organization ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_member ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_key ENABLE ROW LEVEL SECURITY;
ALTER TABLE nda_document ENABLE ROW LEVEL SECURITY;
ALTER TABLE nda_acceptance ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policy example: only allow access to rows where organization_id matches current_setting('myapp.organization_id')
CREATE POLICY organization_isolation ON organization USING (id = current_setting('myapp.organization_id')::uuid);

-- For other tables that have organization_id column
CREATE POLICY org_scoped ON api_key USING (organization_id = current_setting('myapp.organization_id')::uuid);
CREATE POLICY nda_scoped ON nda_document USING (organization_id = current_setting('myapp.organization_id')::uuid);
CREATE POLICY audit_scoped ON audit_log USING (organization_id = current_setting('myapp.organization_id')::uuid);

-- Note: Setting session variable example (in connection):
-- SELECT set_config('myapp.organization_id', '00000000-0000-0000-0000-000000000000', true);
