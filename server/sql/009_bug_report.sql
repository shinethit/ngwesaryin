-- 009: bug report Phase 1+2.
-- Guardrail: bug reports are NEVER public (context bundle/screenshot).
ALTER TABLE public.feedbacks ADD COLUMN IF NOT EXISTS context JSONB;
ALTER TABLE public.feedbacks ADD COLUMN IF NOT EXISTS severity TEXT
  CHECK (severity IN ('critical', 'major', 'minor'));
ALTER TABLE public.feedbacks ADD COLUMN IF NOT EXISTS stack_hash TEXT;
ALTER TABLE public.feedbacks ADD COLUMN IF NOT EXISTS screenshot BYTEA;
ALTER TABLE public.feedbacks ADD COLUMN IF NOT EXISTS screenshot_mime TEXT;

-- Existing bug reports may carry private comments; force private.
UPDATE public.feedbacks SET is_public = false
 WHERE category = 'bug_report' AND is_public = true;

-- Status workflow: add in_progress/fixed, keep existing values.
DO $$
DECLARE con_name TEXT;
BEGIN
  SELECT con.conname INTO con_name
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
   WHERE nsp.nspname = 'public' AND rel.relname = 'feedbacks'
     AND con.contype = 'c'
     AND pg_get_constraintdef(con.oid) LIKE '%status%'
     AND pg_get_constraintdef(con.oid) LIKE '%pending%';
  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.feedbacks DROP CONSTRAINT %I', con_name);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
     WHERE nsp.nspname = 'public' AND rel.relname = 'feedbacks'
       AND con.conname = 'feedbacks_status_check'
  ) THEN
    ALTER TABLE public.feedbacks
      ADD CONSTRAINT feedbacks_status_check
      CHECK (status IN ('pending', 'reviewed', 'in_progress', 'fixed', 'resolved'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS feedbacks_stack_hash_idx
  ON public.feedbacks (stack_hash) WHERE stack_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS feedbacks_bug_open_idx
  ON public.feedbacks (category, status);
