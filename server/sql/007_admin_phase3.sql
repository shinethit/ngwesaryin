-- 007: admin Phase 3 — accounts.status gains 'disabled'.
-- Idempotent: drop the status CHECK whatever its name, recreate with
-- the extended value list.
DO $$
DECLARE
  con_name TEXT;
BEGIN
  SELECT con.conname INTO con_name
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
   WHERE nsp.nspname = 'public'
     AND rel.relname = 'accounts'
     AND con.contype = 'c'
     AND pg_get_constraintdef(con.oid) LIKE '%status%'
     AND pg_get_constraintdef(con.oid) LIKE '%pending_deletion%';
  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.accounts DROP CONSTRAINT %I', con_name);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
     WHERE nsp.nspname = 'public'
       AND rel.relname = 'accounts'
       AND con.conname = 'accounts_status_check'
  ) THEN
    ALTER TABLE public.accounts
      ADD CONSTRAINT accounts_status_check
      CHECK (status IN ('active', 'disabled', 'pending_deletion', 'archived', 'purged'));
  END IF;
END $$;
