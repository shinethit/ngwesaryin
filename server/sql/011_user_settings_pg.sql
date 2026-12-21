-- [v7.7.90] journalEnabled + globalWalletPick PostgreSQL storage.
-- Previously these root-doc settings had no PG home: every queued
-- write failed honest-false forever and dead-lettered on devices.
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS journal_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS journal_enabled_updated_at BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS global_wallet_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS global_wallet_explicit BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS global_wallet_updated_at BIGINT NOT NULL DEFAULT 0;
