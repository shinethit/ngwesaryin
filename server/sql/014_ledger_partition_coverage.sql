-- [v7.8.1] Coverage-aware ensure_ledger_partition.
--
-- ROOT CAUSE: 001 created YEARLY partitions for 2022..2025 and
-- MONTHLY partitions for 2026-01..2027-12, but the function only
-- ever looked for the monthly name. Every backdated (pre-2026)
-- ledger write therefore tried CREATE TABLE PARTITION for a range
-- the yearly partition already covers. The app role has no DDL
-- rights, so Postgres raised 42501, which the API maps to
-- 403 {"error":"FORBIDDEN"} — every pre-2026 add/edit/delete
-- failed, deterministically, on every device. Dates after the
-- last pre-created monthly partition (2027-12) had the same DDL
-- failure waiting.
--
-- FIX: skip DDL entirely when the month is already covered — by a
-- monthly partition, by a yearly partition, or (for dates before
-- the yearly range starts, and for a month whose rows already sit
-- in the DEFAULT partition) by the DEFAULT partition. Only a
-- genuinely uncovered future month creates a partition, and that
-- DDL now runs as the function owner (SECURITY DEFINER, locked
-- search_path, EXECUTE granted to ngwesaryin_app only — never
-- PUBLIC), matching the definer convention already used in 001
-- (sync_wallet_balance_on_ledger_insert) and 003
-- (security.purge_expired_pending_deletions). The app role itself
-- still gets no DDL rights.
--
-- DEPLOY ORDER: owner-applied, BEFORE the v7.8.1 server deploy
-- (the server change is only error logging, but the client
-- recovery requeues stuck FORBIDDEN records on update, so this
-- migration must be live before users receive the client).
-- The function owner must own public.journal_entries /
-- public.ledger_lines (SECURITY DEFINER runs as the owner); the
-- guard below refuses to install a definer that could not create
-- partitions, instead of failing later at write time.
-- Safe with the old server code: same signature, strictly fewer
-- DDL attempts. Idempotent: re-running replaces the function and
-- re-asserts grants; pre-creating covered months is a no-op.

BEGIN;

DO $$
DECLARE
  v_fn_owner TEXT;
  v_je_owner TEXT;
  v_ll_owner TEXT;
BEGIN
  SELECT pg_get_userbyid(proowner) INTO v_fn_owner
    FROM pg_proc
   WHERE oid = 'public.ensure_ledger_partition(date)'::regprocedure;
  SELECT pg_get_userbyid(relowner) INTO v_je_owner
    FROM pg_class WHERE oid = 'public.journal_entries'::regclass;
  SELECT pg_get_userbyid(relowner) INTO v_ll_owner
    FROM pg_class WHERE oid = 'public.ledger_lines'::regclass;
  -- CREATE OR REPLACE keeps the existing owner. If that owner does
  -- not own both partitioned parents, SECURITY DEFINER would not
  -- help future months — stop and tell the operator exactly what
  -- to run, rather than installing a function that still 42501s.
  IF v_fn_owner IS DISTINCT FROM v_je_owner
     OR v_fn_owner IS DISTINCT FROM v_ll_owner THEN
    RAISE EXCEPTION
      'ensure_ledger_partition owner (%) must own journal_entries (%) and ledger_lines (%). Run as the table owner, or first: ALTER FUNCTION public.ensure_ledger_partition(date) OWNER TO %;',
      v_fn_owner, v_je_owner, v_ll_owner, v_je_owner;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.ensure_ledger_partition(p_month DATE)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, security, pg_temp
AS $$
DECLARE
  v_start DATE := date_trunc('month', p_month)::date;
  v_end DATE := (date_trunc('month', p_month) + interval '1 month')::date;
  v_suffix TEXT := to_char(v_start, 'YYYY_MM');
  v_year TEXT := to_char(v_start, 'YYYY');
  v_je_part TEXT := 'journal_entries_' || v_suffix;
  v_ll_part TEXT := 'ledger_lines_' || v_suffix;
  v_je_covered BOOLEAN;
  v_ll_covered BOOLEAN;
  v_default_has_rows BOOLEAN;
BEGIN
  -- Covered = monthly partition exists, OR yearly partition
  -- covers the whole month, OR the month predates the yearly
  -- range (2022) and the DEFAULT partition catches it. In every
  -- covered case the INSERT routes correctly with zero DDL.
  v_je_covered :=
       to_regclass('public.' || v_je_part) IS NOT NULL
    OR to_regclass('public.journal_entries_' || v_year) IS NOT NULL
    OR (v_start < DATE '2022-01-01'
        AND to_regclass('public.journal_entries_default') IS NOT NULL);
  v_ll_covered :=
       to_regclass('public.' || v_ll_part) IS NOT NULL
    OR to_regclass('public.ledger_lines_' || v_year) IS NOT NULL
    OR (v_start < DATE '2022-01-01'
        AND to_regclass('public.ledger_lines_default') IS NOT NULL);

  -- A month whose rows already landed in DEFAULT cannot gain a
  -- monthly partition (the bound would overlap those rows) — and
  -- does not need one: inserts keep routing to DEFAULT. Skip.
  IF NOT v_je_covered AND to_regclass('public.journal_entries_default') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.journal_entries_default WHERE entry_date >= $1 AND entry_date < $2)'
      INTO v_default_has_rows USING v_start, v_end;
    v_je_covered := v_default_has_rows;
  END IF;
  IF NOT v_ll_covered AND to_regclass('public.ledger_lines_default') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.ledger_lines_default WHERE entry_date >= $1 AND entry_date < $2)'
      INTO v_default_has_rows USING v_start, v_end;
    v_ll_covered := v_default_has_rows;
  END IF;

  IF NOT v_je_covered THEN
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

  IF NOT v_ll_covered THEN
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

-- EXECUTE for the app role only. Functions default to EXECUTE for
-- PUBLIC; a SECURITY DEFINER DDL function must never keep that.
REVOKE ALL ON FUNCTION public.ensure_ledger_partition(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_ledger_partition(date) TO ngwesaryin_app;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.ensure_ledger_partition(date) FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.ensure_ledger_partition(date) FROM authenticated';
  END IF;
END $$;

-- Pre-create a rolling window so runtime DDL is the rare path,
-- not the monthly norm (covered months are no-ops above).
DO $$
DECLARE
  i INTEGER;
BEGIN
  FOR i IN 0..24 LOOP
    PERFORM public.ensure_ledger_partition(
      (date_trunc('month', current_date) + (i || ' months')::interval)::date);
  END LOOP;
END $$;

COMMIT;
