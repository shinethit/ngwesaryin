-- [v7.7.94] Shared-wallet adder name.
-- journal_entries has always stored created_by (the adder's uid),
-- but never a display name, and accounts RLS (p_accounts_isolation)
-- rightly stops one member reading another member's account row —
-- so /ledger/state could only return a uid and the client showed no
-- name for another member's entries. Debts already solved this the
-- same way (004: debts.created_by_name, stamped at write time).
--
-- DEPLOY ORDER: apply this migration BEFORE deploying the v7.7.94
-- server code — postJournalEntryInTx inserts created_by_name and
-- hydrateJournalRow reads it from the active view, so the code
-- without this column/view fails every ledger write. The migration
-- alone is safe with the old code (additive column; the view only
-- gains one trailing column).
--
-- Old rows stay NULL on purpose: the client names the proven owner
-- from the wallet, the viewer themself, or shows an honest
-- "adder unknown" — no name is ever invented here.

BEGIN;

ALTER TABLE public.journal_entries
  ADD COLUMN IF NOT EXISTS created_by_name TEXT;

-- Same view as 010, one trailing column. (A view's column list is
-- frozen at creation, so the new table column is invisible to
-- SELECT * until the view is replaced; CREATE OR REPLACE may only
-- APPEND columns, which is exactly this change.)
CREATE OR REPLACE VIEW public.v_active_journal_entries
WITH (security_invoker = true) AS
 SELECT id, entry_date, owner_id, shared_workspace_id, entry_type,
    legacy_type, category_id, sub_category_id, wallet_id,
    transfer_pair_id, transfer_direction, currency_code, amount,
    quantity, unit, unit_price, splits, items, note_enc, note_iv_tag,
    note_blind_idx, receipt_url_enc, receipt_url_iv_tag, debt_id,
    debt_repayment_id, savings_pot_id, vehicle_id, fuel_log_id,
    maintenance_id, tire_log_id, is_transfer, is_reconcile,
    reconcile_delta, reverses_entry_id, reverses_entry_date,
    supersedes_entry_id, idempotency_key, version, created_by,
    last_edited_by, entry_timestamp_ms, created_at,
    shop_name, source_enc, source_iv_tag, created_by_name
   FROM public.journal_entries je
  WHERE entry_type <> 'reversing'::text AND NOT (EXISTS ( SELECT 1
           FROM public.journal_entry_voids v
          WHERE v.owner_id = je.owner_id AND v.target_entry_id = je.id AND v.target_entry_date = je.entry_date));

COMMIT;
