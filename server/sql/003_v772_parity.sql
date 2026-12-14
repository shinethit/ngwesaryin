-- ============================================================================
-- NgweSarYin v7.7.2 Parity Migration (Daily Notes + User Root-Doc Preferences)
-- Idempotent migration layered cleanly over 001 + 002.
-- ============================================================================

BEGIN;

ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS savings_target_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS custom_units_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS custom_gas_stations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS deleted_category_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS deleted_budget_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS shared_wallet_scope_json JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Daily Notes (v7.7.0 နေ့စဉ်မှတ်စု): Strictly owner-only, DEK envelope-encrypted text,
-- NEVER readable by workspace members or collaborators.
CREATE TABLE IF NOT EXISTS public.daily_notes (
  id TEXT NOT NULL,
  owner_id TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE RESTRICT,
  entry_date DATE NOT NULL,
  text_enc BYTEA,
  text_iv_tag BYTEA,
  revision INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deleted')),
  created_at_ms BIGINT NOT NULL,
  updated_at_ms BIGINT NOT NULL,
  deleted_at TIMESTAMPTZ,
  PRIMARY KEY (owner_id, id)
);

CREATE INDEX IF NOT EXISTS idx_daily_notes_owner_date
  ON public.daily_notes (owner_id, status, entry_date DESC, updated_at_ms DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_notes TO ngwesaryin_app;

ALTER TABLE public.daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_notes FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_daily_notes_owner_only ON public.daily_notes;
CREATE POLICY p_daily_notes_owner_only ON public.daily_notes
  FOR ALL TO ngwesaryin_app
  USING (security.rls_bypass() OR owner_id = security.rls_uid())
  WITH CHECK (security.rls_bypass() OR owner_id = security.rls_uid());

-- Ensure 90-day account purge removes Daily Notes + user feedback/visitor traces (v7.7.2 B-13)
CREATE OR REPLACE FUNCTION security.purge_expired_pending_deletions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, security, archive
AS $$
DECLARE
  v_count INTEGER := 0;
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id, account_uuid, deletion_scheduled_for
      FROM public.accounts
     WHERE status = 'pending_deletion'
       AND deletion_scheduled_for IS NOT NULL
       AND deletion_scheduled_for <= now()
  LOOP
    UPDATE public.accounts
       SET email_enc = NULL,
           email_iv_tag = NULL,
           email_blind_idx = 'purged_' || id,
           display_name_enc = NULL,
           display_name_iv_tag = NULL,
           photo_url_enc = NULL,
           photo_url_iv_tag = NULL,
           password_hash = NULL,
           pin_hash = NULL,
           custom_units_json = '[]'::jsonb,
           custom_gas_stations_json = '[]'::jsonb,
           deleted_category_ids_json = '[]'::jsonb,
           deleted_budget_ids_json = '[]'::jsonb,
           shared_wallet_scope_json = '{}'::jsonb,
           status = 'purged',
           deleted_at = COALESCE(deleted_at, now()),
           updated_at = now()
     WHERE id = rec.id;

    DELETE FROM public.daily_notes WHERE owner_id = rec.id;
    DELETE FROM public.passkey_credentials WHERE owner_id = rec.id;
    DELETE FROM public.push_subscriptions WHERE owner_id = rec.id;
    DELETE FROM public.feedbacks WHERE owner_id = rec.id;
    DELETE FROM public.visitors WHERE owner_id = rec.id;
    DELETE FROM security.refresh_token_families WHERE account_id = rec.id;

    v_count := v_count + 1;
  END LOOP;

  DELETE FROM public.idempotency_keys WHERE created_at < now() - interval '30 days';
  DELETE FROM security.refresh_token_families WHERE expires_at < now() - interval '7 days';

  RETURN v_count;
END;
$$;

COMMIT;
