-- [v7.7.91] Idempotency keys: scope per account + endpoint, 30-day TTL.
-- The old PK (owner_id, idempotency_key) made one key global across
-- every endpoint and stored results forever. Queue tasks now send a
-- persisted UUID key per task; replay returns the stored result,
-- payload-hash mismatch is 409, expired claims are reclaimable.
ALTER TABLE public.idempotency_keys
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

UPDATE public.idempotency_keys
   SET expires_at = created_at + interval '30 days'
 WHERE expires_at IS NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'idempotency_keys_pkey'
       AND conrelid = 'public.idempotency_keys'::regclass
  ) THEN
    ALTER TABLE public.idempotency_keys DROP CONSTRAINT idempotency_keys_pkey;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'idempotency_keys_pkey'
       AND conrelid = 'public.idempotency_keys'::regclass
  ) THEN
    ALTER TABLE public.idempotency_keys
      ADD CONSTRAINT idempotency_keys_pkey
      PRIMARY KEY (owner_id, endpoint, idempotency_key);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_idempotency_keys_expires
  ON public.idempotency_keys (expires_at);
