-- 008: admin Phase 4 — presence heartbeat last-seen timestamps.
-- accounts.last_seen_at: latest heartbeat across devices.
-- refresh_token_families.last_seen_at: latest heartbeat per device/session.
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;
ALTER TABLE security.refresh_token_families
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_accounts_last_seen_at
  ON public.accounts (last_seen_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_refresh_families_last_seen_at
  ON security.refresh_token_families (last_seen_at DESC NULLS LAST);

-- Backfill from existing session activity so presence is sane on day one.
UPDATE security.refresh_token_families
   SET last_seen_at = last_active_at
 WHERE last_seen_at IS NULL AND last_active_at IS NOT NULL;
UPDATE public.accounts a
   SET last_seen_at = f.max_seen
  FROM (SELECT account_id, MAX(last_seen_at) AS max_seen
          FROM security.refresh_token_families
         GROUP BY account_id) f
 WHERE f.account_id = a.id AND a.last_seen_at IS NULL;
