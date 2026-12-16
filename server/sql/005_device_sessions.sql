-- 005_device_sessions.sql
-- Device/session list support: coarse device metadata on refresh token families.
-- Backward-compatible: nullable columns only, idempotent. Run BEFORE deploying
-- server code that reads/writes these columns.
-- Privacy: coarse label/browser/OS only (no raw UA), IP truncated (no last octet).

ALTER TABLE security.refresh_token_families
  ADD COLUMN IF NOT EXISTS device_label text,
  ADD COLUMN IF NOT EXISTS browser text,
  ADD COLUMN IF NOT EXISTS os text,
  ADD COLUMN IF NOT EXISTS login_method text,
  ADD COLUMN IF NOT EXISTS last_active_at timestamptz,
  ADD COLUMN IF NOT EXISTS ip_truncated text;

-- Backfill last_active_at for existing families so the device list sorts sanely.
UPDATE security.refresh_token_families
   SET last_active_at = created_at
 WHERE last_active_at IS NULL;
