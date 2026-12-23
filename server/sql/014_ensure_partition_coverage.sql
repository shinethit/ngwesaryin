-- [v7.8.1] ensure_ledger_partition coverage + SECURITY DEFINER.
--
-- Bug (2026-12-23, teacher iPhone): every record dated outside the
-- monthly range 2026-01..2027-12 failed FORBIDDEN. Pre-2026 dates
-- are covered by the yearly partitions (journal_entries_2022..2025)
-- and post-2027 dates by the default partition, but the function
-- only checked for the MONTHLY partition name, so it tried to
-- CREATE journal_entries_2025_MM — overlapping the yearly bound and,
-- first, denied: the app role has no CREATE on schema public
-- (42501 "permission denied for schema public").
--
-- Fix: (1) return early when a yearly partition already covers the
-- month; (2) SECURITY DEFINER (owner = migration role) with a pinned
-- search_path so the app role can still trigger creation of future
-- monthly partitions; (3) execute granted to ngwesaryin_app only.
-- The server also wraps the call in a savepoint (ledger.ts) so
-- partition maintenance can never block a record write again.

CREATE OR REPLACE FUNCTION public.ensure_ledger_partition(p_month DATE)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_start DATE := date_trunc('month', p_month)::date;
  v_end DATE := (date_trunc('month', p_month) + interval '1 month')::date;
  v_suffix TEXT := to_char(v_start, 'YYYY_MM');
  v_year TEXT := to_char(v_start, 'YYYY');
  v_je_part TEXT := 'journal_entries_' || v_suffix;
  v_ll_part TEXT := 'ledger_lines_' || v_suffix;
BEGIN
  -- [v7.8.1] Yearly partition (2022..2025) already covers this
  -- month — creating a monthly partition would overlap its bound.
  IF to_regclass('public.journal_entries_' || v_year) IS NOT NULL
     AND to_regclass('public.ledger_lines_' || v_year) IS NOT NULL THEN
    RETURN;
  END IF;

  IF to_regclass('public.' || v_je_part) IS NULL THEN
    EXECUTE format(
      'CREATE TABLE public.%I PARTITION OF public.journal_entries FOR VALUES FROM (%L) TO (%L)',
      v_je_part, v_start, v_end
    );
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_je_part);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', v_je_part);
    EXECUTE format('GRANT SELECT, INSERT ON public.%I TO ngwesaryin_app', v_je_part);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', v_je_part);
    EXECUTE format(
      'CREATE POLICY p_part_isolation ON public.%I FOR ALL TO ngwesaryin_app USING (security.rls_bypass() OR owner_id = security.rls_uid() OR security.is_shared_member(shared_workspace_id)) WITH CHECK (security.rls_bypass() OR owner_id = security.rls_uid() OR security.is_shared_member(shared_workspace_id))',
      v_je_part
    );
    EXECUTE format(
      'CREATE TRIGGER trg_immutable BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.prevent_immutable_mutation()',
      v_je_part
    );
  END IF;

  IF to_regclass('public.' || v_ll_part) IS NULL THEN
    EXECUTE format(
      'CREATE TABLE public.%I PARTITION OF public.ledger_lines FOR VALUES FROM (%L) TO (%L)',
      v_ll_part, v_start, v_end
    );
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_ll_part);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', v_ll_part);
    EXECUTE format('GRANT SELECT, INSERT ON public.%I TO ngwesaryin_app', v_ll_part);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', v_ll_part);
    EXECUTE format(
      'CREATE POLICY p_part_isolation ON public.%I FOR ALL TO ngwesaryin_app USING (security.rls_bypass() OR owner_id = security.rls_uid() OR EXISTS (SELECT 1 FROM public.journal_entries je WHERE je.owner_id = %I.owner_id AND je.id = %I.journal_entry_id AND je.entry_date = %I.entry_date AND security.is_shared_member(je.shared_workspace_id))) WITH CHECK (security.rls_bypass() OR owner_id = security.rls_uid() OR EXISTS (SELECT 1 FROM public.journal_entries je WHERE je.owner_id = %I.owner_id AND je.id = %I.journal_entry_id AND je.entry_date = %I.entry_date AND security.is_shared_member(je.shared_workspace_id)))',
      v_ll_part, v_ll_part, v_ll_part, v_ll_part, v_ll_part, v_ll_part, v_ll_part
    );
    EXECUTE format(
      'CREATE TRIGGER trg_immutable BEFORE UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.prevent_immutable_mutation()',
      v_ll_part
    );
    EXECUTE format(
      'CREATE CONSTRAINT TRIGGER trg_balance_check AFTER INSERT ON public.%I DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.verify_journal_entry_balanced()',
      v_ll_part
    );
    EXECUTE format(
      'CREATE TRIGGER trg_sync_wallet_balance AFTER INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION public.sync_wallet_balance_on_ledger_insert()',
      v_ll_part
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_ledger_partition(DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_ledger_partition(DATE) TO ngwesaryin_app;
