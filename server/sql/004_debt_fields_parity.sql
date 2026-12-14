-- ============================================================================
-- NgweSarYin Debt Sync Parity & Mis-typed Receivable Backfill Migration
-- Idempotent migration layered cleanly over 001 + 002 + 003.
-- ============================================================================

BEGIN;

ALTER TABLE public.debts
  ADD COLUMN IF NOT EXISTS phone_enc BYTEA,
  ADD COLUMN IF NOT EXISTS phone_iv_tag BYTEA,
  ADD COLUMN IF NOT EXISTS created_by TEXT,
  ADD COLUMN IF NOT EXISTS created_by_name TEXT;

ALTER TABLE public.debt_repayments
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- Repair legacy debts stored as 'borrowed' when active ledger journal_entries
-- prove they were issued as Receivable / Money Lent ('cat_debt_issued' / 'cat_debt_repayment').
UPDATE public.debts d
   SET type = 'lent',
       updated_at = now()
 WHERE d.type = 'borrowed'
   AND d.status <> 'deleted'
   AND EXISTS (
     SELECT 1
       FROM public.journal_entries je
       LEFT JOIN public.journal_entry_voids jv
         ON jv.owner_id = je.owner_id
        AND jv.target_entry_id = je.id
        AND jv.target_entry_date = je.entry_date
      WHERE je.owner_id = d.owner_id
        AND jv.void_id IS NULL
        AND (
          (je.id = 'tx_debt_' || d.id AND je.category_id = 'cat_debt_issued')
          OR (je.debt_id = d.id AND je.category_id IN ('cat_debt_issued', 'cat_debt_repayment'))
        )
   );

-- Reconcile paid_amount & status from active debt_repayments rows so double-counted
-- repayments are healed deterministically without touching debts that have 0 rows.
UPDATE public.debts d
   SET paid_amount = sub.rep_sum,
       status = CASE
         WHEN d.total_amount > 0 AND sub.rep_sum >= d.total_amount - 0.0001 THEN 'settled'
         ELSE 'pending'
       END,
       updated_at = now()
  FROM (
    SELECT owner_id, debt_id, ROUND(COALESCE(SUM(amount), 0), 4) AS rep_sum
      FROM public.debt_repayments
     WHERE deleted_at IS NULL
     GROUP BY owner_id, debt_id
  ) sub
 WHERE d.owner_id = sub.owner_id
   AND d.id = sub.debt_id
   AND d.status <> 'deleted'
   AND (
     d.paid_amount IS DISTINCT FROM sub.rep_sum
     OR d.status IS DISTINCT FROM CASE
          WHEN d.total_amount > 0 AND sub.rep_sum >= d.total_amount - 0.0001 THEN 'settled'
          ELSE 'pending'
        END
   );

COMMIT;
