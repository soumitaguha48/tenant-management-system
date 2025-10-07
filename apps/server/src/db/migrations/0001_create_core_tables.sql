-- Migration: 0001_create_core_tables.sql
-- Creates core tables required for the multi-tenant app (idempotent)

BEGIN;

-- Users and auth (if not already present)
CREATE TABLE IF NOT EXISTS "user" (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  email_verified boolean NOT NULL,
  image text,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL
);

CREATE TABLE IF NOT EXISTS session (
  id text PRIMARY KEY,
  expires_at timestamp NOT NULL,
  token text NOT NULL UNIQUE,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL,
  ip_address text,
  user_agent text,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS account (
  id text PRIMARY KEY,
  account_id text NOT NULL,
  provider_id text NOT NULL,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamp,
  refresh_token_expires_at timestamp,
  scope text,
  password text,
  created_at timestamp NOT NULL,
  updated_at timestamp NOT NULL
);

CREATE TABLE IF NOT EXISTS verification (
  id text PRIMARY KEY,
  identifier text NOT NULL,
  value text NOT NULL,
  expires_at timestamp NOT NULL,
  created_at timestamp,
  updated_at timestamp
);

-- Organizations
CREATE TABLE IF NOT EXISTS organization (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  created_by_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS organization_slug_idx ON organization(slug);
CREATE INDEX IF NOT EXISTS organization_active_idx ON organization(is_active);

-- Organization members
CREATE TABLE IF NOT EXISTS organization_member (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'user',
  is_active boolean NOT NULL DEFAULT true,
  joined_at timestamp NOT NULL DEFAULT now(),
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS org_member_org_user_idx ON organization_member(organization_id, user_id);
CREATE INDEX IF NOT EXISTS org_member_role_idx ON organization_member(role);

-- API Keys
CREATE TABLE IF NOT EXISTS api_key (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  key_hash text NOT NULL UNIQUE,
  last_four text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  expires_at timestamp,
  last_used_at timestamp,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  created_by_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS api_key_org_idx ON api_key(organization_id);
CREATE INDEX IF NOT EXISTS api_key_active_idx ON api_key(is_active);
CREATE INDEX IF NOT EXISTS api_key_hash_idx ON api_key(key_hash);

-- API key usage
CREATE TABLE IF NOT EXISTS api_key_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  api_key_id uuid NOT NULL REFERENCES api_key(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  method text NOT NULL,
  ip_address text,
  user_agent text,
  response_status text,
  timestamp timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS api_key_usage_key_idx ON api_key_usage(api_key_id);
CREATE INDEX IF NOT EXISTS api_key_usage_timestamp_idx ON api_key_usage(timestamp);

-- NDA documents
CREATE TABLE IF NOT EXISTS nda_document (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  original_file_name text NOT NULL,
  file_size text NOT NULL,
  mime_type text NOT NULL,
  file_hash text NOT NULL,
  storage_url text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  uploaded_at timestamp NOT NULL DEFAULT now(),
  uploaded_by_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS nda_document_org_idx ON nda_document(organization_id);
CREATE INDEX IF NOT EXISTS nda_document_hash_idx ON nda_document(file_hash);
CREATE INDEX IF NOT EXISTS nda_document_active_idx ON nda_document(is_active);

-- NDA acceptance (new table)
CREATE TABLE IF NOT EXISTS nda_acceptance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organization(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES nda_document(id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  accepted_at timestamp NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organization(id) ON DELETE CASCADE,
  user_id text REFERENCES "user"(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details text,
  ip_address text,
  user_agent text,
  timestamp timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_log_org_idx ON audit_log(organization_id);
CREATE INDEX IF NOT EXISTS audit_log_user_idx ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS audit_log_timestamp_idx ON audit_log(timestamp);
CREATE INDEX IF NOT EXISTS audit_log_action_idx ON audit_log(action);

COMMIT;
