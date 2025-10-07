-- Migration: 0000_enable_extensions.sql
-- Ensure required extensions exist (pgcrypto for gen_random_uuid)

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

COMMIT;
