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
    shop_name, source_enc, source_iv_tag
   FROM public.journal_entries je
  WHERE entry_type <> 'reversing'::text AND NOT (EXISTS ( SELECT 1
           FROM public.journal_entry_voids v
          WHERE v.owner_id = je.owner_id AND v.target_entry_id = je.id AND v.target_entry_date = je.entry_date));
