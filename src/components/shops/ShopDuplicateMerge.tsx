// [v7.6.88] Duplicate public-shop merge — Admin Panel section.
//
// Placement: the Admin Panel overview tab, directly after the Shops
// Import card and before the Shop Reports card — the shop-management
// cluster where bulk public-directory work already lives. The panel
// itself renders only for admins (AdminPanel returns null otherwise),
// which is the strictest reading of the rules gate: only the adder
// or an admin may delete a public doc, and an admin may update any
// of them. No other Admin Panel part is touched, and the Public tab
// gets NO display-dedupe layer — this fixes the data, it does not
// hide duplicates.
//
// Flow: Scan (on demand, one getDocs — the same read the import flow
// already makes) → candidate pairs → per-pair Preview (merged fields
// + menu union + the record to be deleted) → confirm →
// update-survivor-then-delete. A pair with no shared phone and no
// matching township is REFUSED with the reason shown, never merged.
// All strings are filed in four languages in shopMergeStrings.ts (the
// BROADCAST_TYPE_LABELS pattern in AdminPanel) so th/zh never fall
// back to English.
import React, { useState } from 'react';
import { collection, doc, getDocs } from 'firebase/firestore';
import { db, safeDeleteDoc, safeUpdateDoc } from '../../lib/firebase';
import type { Lang } from '../../utils/i18n';
import { labelOf, textOf } from '../../utils/i18nText';
import { resolveShopTaxonomy, SHOP_CATEGORIES } from './shopConstants';
import {
  buildMergePreview,
  countSameNameUngroupedShops,
  executeShopMerge,
  findDuplicateGroups,
  planMergeAllGroups,
  shopPhones,
  type DuplicateGroup,
  type MergeableShop,
  type MergePreview,
} from '../../utils/shopMerge';
import { AlertTriangle, Check, Search, Store, X } from 'lucide-react';

import { SHOP_MERGE_STRINGS as STR } from './shopMergeStrings';

function locationLine(shop: MergeableShop): string {
  return [shop.stateRegion, shop.township, shop.city, shop.ward]
    .map((s) => (s || '').trim())
    .filter(Boolean)
    .join(' • ');
}

export const ShopDuplicateMerge: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = (key: string): string => textOf(STR[key], lang);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(false);
  const [scannedTotal, setScannedTotal] = useState<number | null>(null);
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  // [v7.6.91] Same-name shops the last scan loaded but grouping
  // left ungrouped (different type) — counted from the same
  // already-loaded array, for the honest 0-groups wording.
  const [sameNameUngroupedCount, setSameNameUngroupedCount] = useState(0);
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [preview, setPreview] = useState<MergePreview | null>(null);
  const [merging, setMerging] = useState(false);
  const [resultKind, setResultKind] = useState<'ok' | 'update-failed' | 'delete-failed' | null>(null);
  const [mergedCount, setMergedCount] = useState(0);
  // [v7.6.89] Merge-all: one summary list + one confirmation for
  // every pair. The plan is derived from the scanned groups (the
  // same scan the per-pair list uses — no second scan, no auto-scan).
  const [showMergeAllSummary, setShowMergeAllSummary] = useState(false);
  const [mergingAll, setMergingAll] = useState(false);
  // [v7.6.90] Results carry names, not just counts: merged /
  // refused pairs are listed by shop name so the user can see
  // what happened. pairResult is the per-pair equivalent and
  // is set AFTER the trailing rescan, mirroring merge-all.
  const [mergeAllResult, setMergeAllResult] = useState<{
    merged: number; refused: number; failed: number;
    mergedPairs: { kept: string; dropped: string }[];
    refusedPairs: { kept: string; dropped: string }[];
  } | null>(null);
  const [pairResult, setPairResult] = useState<{
    kind: 'ok' | 'update-failed' | 'delete-failed'; kept: string; dropped: string;
  } | null>(null);
  const mergeAllPlan = planMergeAllGroups(groups);
  // [v7.6.91] Honest 0-groups text, shared by the reason line
  // under the button and the standalone none box below: never
  // claim "no duplicates found" when same-name shops were
  // loaded but their types kept them ungrouped.
  const zeroGroupsText =
    sameNameUngroupedCount > 0
      ? t('noneSameTypeWithSameName').split('{0}').join(String(sameNameUngroupedCount))
      : t('noneSameType');

  const fetchPublicShops = async (): Promise<MergeableShop[]> => {
    const snap = await getDocs(collection(db, 'public_shops'));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Partial<MergeableShop>),
    })) as MergeableShop[];
  };

  const runMergeAll = async (): Promise<void> => {
    if (mergingAll || mergeAllPlan.mergeable.length === 0) return;
    if (
      !window.confirm(
        `${t('mergeAllConfirmPrefix')}\n\n${t('mergeAllToMerge')}: ${mergeAllPlan.mergeable.length}\n${t('mergeAllRefused')}: ${mergeAllPlan.refused.length}`,
      )
    ) {
      return;
    }
    setMergingAll(true);
    setMergeAllResult(null);
    let merged = 0;
    let refused = 0;
    let failed = 0;
    const mergedPairs: { kept: string; dropped: string }[] = [];
    const refusedPairs: { kept: string; dropped: string }[] = [];
    // Group by group, with a FRESH scan + re-plan before each
    // group: a group that changed since the summary scan is
    // judged on its fresh docs, never on stale previews. Pairs
    // inside a group execute in plan order, chained through the
    // merged fields (see planMergeAllGroups).
    for (const group of groups) {
      let freshShops: MergeableShop[];
      try {
        freshShops = await fetchPublicShops();
      } catch {
        failed += 1;
        continue;
      }
      const freshGroup = findDuplicateGroups(freshShops).find((g) => g.key === group.key);
      if (!freshGroup) continue;
      const freshPlan = planMergeAllGroups([freshGroup]);
      refused += freshPlan.refused.length;
      for (const rp of freshPlan.refused) {
        refusedPairs.push({ kept: rp.preview.survivor.name, dropped: rp.preview.dropped.name });
      }
      for (const pair of freshPlan.mergeable) {
        const res = await executeShopMerge(
          pair.preview.survivor.id,
          pair.preview.dropped.id,
          pair.preview.update.fields,
          async (id, fields) => safeUpdateDoc(doc(db, 'public_shops', id), fields),
          async (id) => safeDeleteDoc(doc(db, 'public_shops', id)),
        );
        if (res.ok) {
          merged++;
          mergedPairs.push({ kept: pair.preview.survivor.name, dropped: pair.preview.dropped.name });
        } else failed++;
      }
    }
    setMergingAll(false);
    setShowMergeAllSummary(false);
    setMergedCount((c) => c + merged);
    await runScan();
    // [v7.6.89 fix] runScan clears mergeAllResult (it resets the panel
    // for a fresh scan), so the result must be set AFTER it returns —
    // setting it before runScan left the result summary never rendered.
    setMergeAllResult({ merged, refused, failed, mergedPairs, refusedPairs });
  };

  const runScan = async (): Promise<void> => {
    setScanning(true);
    setScanError(false);
    setResultKind(null);
    setPreview(null);
    setPreviewKey(null);
    setShowMergeAllSummary(false);
    setPairResult(null);
    setMergeAllResult(null);
    try {
      const shops = await fetchPublicShops();
      setScannedTotal(shops.length);
      setGroups(findDuplicateGroups(shops));
      setSameNameUngroupedCount(countSameNameUngroupedShops(shops));
    } catch {
      setScanError(true);
      setScannedTotal(null);
      setGroups([]);
      setSameNameUngroupedCount(0);
    } finally {
      setScanning(false);
    }
  };

  const openPreview = (groupKey: string, a: MergeableShop, b: MergeableShop): void => {
    setResultKind(null);
    setPairResult(null);
    setPreviewKey(`${groupKey}|${a.id}|${b.id}`);
    setPreview(buildMergePreview(a, b));
  };

  const confirmMerge = async (): Promise<void> => {
    if (!preview || !preview.assessment.allowed || merging) return;
    if (
      !window.confirm(
        `${t('confirmPrefix')}\n\n${t('kept')}: ${preview.survivor.name}\n${t('deleted')}: ${preview.dropped.name}`,
      )
    ) {
      return;
    }
    // [v7.6.90] Capture the names BEFORE the merge: after the
    // trailing rescan the pair is gone from `groups`, so the
    // result banner is set AFTER runScan — setting it before
    // is wiped by runScan's reset.
    const keptName = preview.survivor.name;
    const droppedName = preview.dropped.name;
    setMerging(true);
    setResultKind(null);
    setPairResult(null);
    const res = await executeShopMerge(
      preview.survivor.id,
      preview.dropped.id,
      preview.update.fields,
      async (id, fields) => safeUpdateDoc(doc(db, 'public_shops', id), fields),
      async (id) => safeDeleteDoc(doc(db, 'public_shops', id)),
    );
    setMerging(false);
    if (res.ok) {
      setMergedCount((c) => c + 1);
      setPreview(null);
      setPreviewKey(null);
      await runScan();
      setResultKind('ok');
      setPairResult({ kind: 'ok', kept: keptName, dropped: droppedName });
      return;
    }
    if (res.stage === 'delete-failed') {
      await runScan();
      setResultKind('delete-failed');
      setPairResult({ kind: 'delete-failed', kept: keptName, dropped: droppedName });
      return;
    }
    setResultKind('update-failed');
    setPairResult({ kind: 'update-failed', kept: keptName, dropped: droppedName });
  };

  const categoryLabel = (shop: MergeableShop): string => {
    const categoryId = resolveShopTaxonomy(shop).categoryId;
    const cat = SHOP_CATEGORIES.find((c) => c.id === categoryId);
    const base = cat ? labelOf(cat, lang) : '';
    const custom = (shop.customCategory || '').trim();
    return custom || base;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Store className="w-4 h-4 text-amber-600" />
        <h3 className="font-bold text-sm text-slate-800">{t('title')}</h3>
      </div>
      <p className="text-xs text-slate-500 mt-1">{t('desc')}</p>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        <button
          type="button"
          onClick={runScan}
          disabled={scanning || merging || mergingAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-50"
        >
          <Search className="w-3.5 h-3.5" />
          {scanning ? t('scanning') : t('scan')}
        </button>
        {/* [v7.6.89] Merge-all: enabled ONLY after a scan found at
            least one mergeable pair. Opens the summary list — it
            never merges directly. */}
        <button
          type="button"
          data-merge-all-open
          onClick={() => {
            setMergeAllResult(null);
            setShowMergeAllSummary(true);
          }}
          disabled={scanning || merging || mergingAll || mergeAllPlan.mergeable.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50"
        >
          <Check className="w-3.5 h-3.5" />
          {t('mergeAllBtn')}
        </button>
        {/* [v7.6.91] Why the button is disabled, in EVERY
            no-mergeable state — the button stays disabled, the
            reason explains it. Pre-scan: the search has not run
            yet, tap Scan first (this state is also what a panel
            close/reopen lands in). Scan error: the search failed,
            tap Scan again to retry. Post-scan, 0 groups: the
            honest same-name/same-type wording, never a blanket
            "no duplicates found". Post-scan, groups but none
            mergeable: the refused-pair reason, as in v7.6.90.
            Suppressed only while scanning. */}
        {mergeAllPlan.mergeable.length === 0 && !scanning && (
          <div data-merge-all-zero-reason className="w-full text-xs text-slate-600">
            {scanError
              ? t('scanFailedRetry')
              : scannedTotal === null
                ? t('scanFirstHint')
                : groups.length === 0
                  ? zeroGroupsText
                  : t('mergeAllNoMergeable').split('{0}').join(String(mergeAllPlan.refused.length))}
          </div>
        )}
        {scannedTotal !== null && (
          <span className="text-xs text-slate-600">
            {t('totalShops')} {scannedTotal} · {t('groups')} {groups.length}
            {mergedCount > 0 ? ` · ${t('merged')} (${mergedCount})` : ''}
          </span>
        )}
      </div>
      {scanError && (
        <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          {t('loadError')}
        </div>
      )}
      {resultKind === 'ok' && (
        <div data-merge-result className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
          {t('merged')}
          {pairResult && (
            <div className="mt-1">
              {t('kept')}: {pairResult.kept} · {t('deleted')}: {pairResult.dropped}
            </div>
          )}
        </div>
      )}
      {resultKind === 'update-failed' && (
        <div data-merge-result className="mt-3 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          {t('updateFailed')}
          {pairResult && (
            <div className="mt-1">
              {t('kept')}: {pairResult.kept} · {t('deleted')}: {pairResult.dropped}
            </div>
          )}
        </div>
      )}
      {resultKind === 'delete-failed' && (
        <div data-merge-result className="mt-3 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          {t('deleteFailed')}
          {pairResult && (
            <div className="mt-1">
              {t('kept')}: {pairResult.kept} · {t('deleted')}: {pairResult.dropped}
            </div>
          )}
        </div>
      )}
      {mergeAllResult && (
        <div data-merge-all-result className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
          {t('mergeAllDone')} — {t('mergedCountLabel')} {mergeAllResult.merged} · {t('refusedCountLabel')} {mergeAllResult.refused}
          {mergeAllResult.failed > 0 ? ` · ${t('failedCountLabel')} ${mergeAllResult.failed}` : ''}
          {mergeAllResult.failed > 0 && (
            <div className="mt-1 text-rose-700">{t('mergeAllFailed')}</div>
          )}
          {mergeAllResult.mergedPairs.length > 0 && (
            <ul className="mt-2 space-y-0.5">
              {mergeAllResult.mergedPairs.map((p, i) => (
                <li key={`m-${i}`}>
                  {t('kept')}: {p.kept} · {t('deleted')}: {p.dropped}
                </li>
              ))}
            </ul>
          )}
          {mergeAllResult.refusedPairs.length > 0 && (
            <ul className="mt-2 space-y-0.5">
              {mergeAllResult.refusedPairs.map((p, i) => (
                <li key={`r-${i}`}>
                  {t('refused')}: {p.kept} · {p.dropped} — {t('mergeAllRefusedReason')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {/* [v7.6.89] Merge-all summary: EVERY pair to be merged plus
          every refused pair with its Q3 reason, and ONE explicit
          confirmation carrying the counts. No pair merges without
          this review. */}
      {showMergeAllSummary && (
        <div className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50/50 p-3 space-y-2" data-merge-all-summary>
          <div className="font-bold text-sm text-slate-900">{t('mergeAllSummaryTitle')}</div>
          <div className="text-xs text-slate-600">
            {t('mergeAllToMerge')} {mergeAllPlan.mergeable.length} · {t('mergeAllRefused')} {mergeAllPlan.refused.length}
          </div>
          {mergeAllPlan.mergeable.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-xs text-emerald-800">{t('mergeAllToMerge')}</div>
              {mergeAllPlan.mergeable.map((pair) => (
                <div key={`${pair.groupKey}|${pair.preview.survivor.id}|${pair.preview.dropped.id}|${pair.pairIndex}`} className="rounded-lg bg-white border border-slate-200 p-2.5 text-[11px] text-slate-600 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900">{pair.groupName}</div>
                  <div>
                    {t('kept')}: {pair.preview.survivor.name} · {t('menu')} {(pair.preview.survivor.items || []).length}
                  </div>
                  <div>
                    {t('deleted')}: {pair.preview.dropped.name} · {t('menu')} {(pair.preview.dropped.items || []).length}
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                    {pair.preview.assessment.basis === 'phone' ? t('phoneOk') : t('townshipOk')}
                  </span>
                </div>
              ))}
            </div>
          )}
          {mergeAllPlan.refused.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-semibold text-xs text-rose-800">{t('mergeAllRefused')}</div>
              {mergeAllPlan.refused.map((pair) => (
                <div key={`${pair.groupKey}|${pair.preview.survivor.id}|${pair.preview.dropped.id}|${pair.pairIndex}`} className="rounded-lg bg-white border border-rose-200 p-2.5 text-[11px] text-slate-600 space-y-0.5">
                  <div className="font-bold text-sm text-slate-900">{pair.groupName}</div>
                  <div>
                    {pair.preview.survivor.name} · {pair.preview.dropped.name}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-semibold">
                    <AlertTriangle className="w-3 h-3" />
                    {t('refused')} — {t('mergeAllRefusedReason')}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              data-merge-all-confirm
              onClick={runMergeAll}
              disabled={mergingAll || mergeAllPlan.mergeable.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {mergingAll ? t('mergeAllWorking') : t('mergeAllConfirmBtn')}
            </button>
            <button
              type="button"
              onClick={() => setShowMergeAllSummary(false)}
              disabled={mergingAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" />
              {t('cancel')}
            </button>
          </div>
        </div>
      )}
      {scannedTotal !== null && groups.length === 0 && !scanError && (
        <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
          {zeroGroupsText}
        </div>
      )}
      {groups.map((group) => (
        <div key={group.key} className="mt-3 rounded-xl border border-slate-200 p-3 space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm font-bold text-slate-900">{group.shops[0].name}</span>
            <span className="text-[11px] text-slate-500">{categoryLabel(group.shops[0])}</span>
            <span className="text-[11px] font-bold text-amber-700">
              {group.shops.length} ×
            </span>
          </div>
          {group.shops.flatMap((a, i) =>
            group.shops.slice(i + 1).map((b) => {
              const pairKey = `${group.key}|${a.id}|${b.id}`;
              const pv = buildMergePreview(a, b);
              const phonesA = shopPhones(a);
              const phonesB = shopPhones(b);
              return (
                <div key={pairKey} className="rounded-lg bg-slate-50 border border-slate-100 p-2.5 space-y-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>
                      <div className="font-semibold text-slate-800 truncate">{a.name}</div>
                      <div>{phonesA.length > 0 ? phonesA.join(', ') : t('noPhone')}</div>
                      <div>{locationLine(a) || t('noLocation')}</div>
                      <div>
                        {t('menu')} {(a.items || []).length} · {t('votes')}{' '}
                        {(a as MergeableShop).helpfulCount || 0} · {t('addedBy')} {a.addedBy || '—'}
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800 truncate">{b.name}</div>
                      <div>{phonesB.length > 0 ? phonesB.join(', ') : t('noPhone')}</div>
                      <div>{locationLine(b) || t('noLocation')}</div>
                      <div>
                        {t('menu')} {(b.items || []).length} · {t('votes')}{' '}
                        {(b as MergeableShop).helpfulCount || 0} · {t('addedBy')} {b.addedBy || '—'}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {pv.assessment.allowed ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                        {pv.assessment.basis === 'phone' ? t('phoneOk') : t('townshipOk')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        {t('refused')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openPreview(group.key, a, b)}
                      disabled={!pv.assessment.allowed || merging || mergingAll}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-[11px] font-semibold hover:bg-slate-900 disabled:opacity-50"
                    >
                      {t('previewBtn')}
                    </button>
                  </div>
                  {previewKey === pairKey && preview && (
                    <div className="rounded-lg bg-white border border-amber-200 p-3 space-y-2 text-xs text-slate-700">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <div className="font-bold text-emerald-800">{t('kept')}</div>
                          <div className="font-semibold text-slate-900">{preview.survivor.name}</div>
                          <div className="font-mono text-[10px] break-all text-slate-400">
                            {preview.survivor.id}
                          </div>
                          <div>
                            {t('addedBy')} {preview.survivor.addedBy || '—'}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-rose-700">{t('deleted')}</div>
                          <div className="font-semibold text-slate-900">{preview.dropped.name}</div>
                          <div className="font-mono text-[10px] break-all text-slate-400">
                            {preview.dropped.id}
                          </div>
                          <div>
                            {t('addedBy')} {preview.dropped.addedBy || '—'}
                          </div>
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold">{t('phones')}: </span>
                        {((preview.update.fields.phones as string[]) || []).join(', ') || t('noPhone')}
                      </div>
                      <div>
                        <span className="font-semibold">{t('addresses')}: </span>
                        {((preview.update.fields.addresses as string[]) || []).join(' · ') || '—'}
                      </div>
                      <div>
                        <span className="font-semibold">{t('location')}: </span>
                        {locationLine({
                          ...preview.survivor,
                          stateRegion: preview.update.fields.stateRegion as string,
                          township: preview.update.fields.township as string,
                          city: preview.update.fields.city as string,
                          ward: preview.update.fields.ward as string,
                        }) || t('noLocation')}
                      </div>
                      <div>
                        <span className="font-semibold">{t('subcategory')}: </span>
                        {(preview.update.fields.subCategory as string) || '—'}
                      </div>
                      <div>
                        <span className="font-semibold">KPay: </span>
                        {(preview.update.fields.kpayNumber as string) || '—'}
                      </div>
                      <div>
                        <span className="font-semibold">{t('votes')}: </span>
                        {String(preview.update.fields.helpfulCount)}
                      </div>
                      {preview.update.notesAppended.map((n) => (
                        <div key={n}>
                          <span className="font-semibold">{t('noteAdded')}: </span>
                          {n}
                        </div>
                      ))}
                      {preview.update.locationConflicts.map((c) => (
                        <div key={c.field}>
                          <span className="font-semibold">{t('movedAddress')}: </span>
                          {c.field} — {c.movedToAddresses}
                        </div>
                      ))}
                      <div>
                        <div className="font-semibold">
                          {t('menu')} (
                          {(preview.update.fields.items as { name: string }[]).length})
                        </div>
                        <ul className="mt-1 space-y-0.5">
                          {(preview.update.fields.items as { name: string; price: number; unit?: string }[]).map(
                            (item, idx) => {
                              const src = preview.update.menu.sources[idx];
                              return (
                                <li key={`${item.name}|${item.unit || ''}|${idx}`} className="flex flex-wrap gap-x-2">
                                  <span>{item.name}</span>
                                  <span className="font-mono">{item.price}</span>
                                  {item.unit ? <span>({item.unit})</span> : null}
                                  {src === 'dropped' && (
                                    <span className="px-1.5 rounded bg-sky-100 text-sky-800 text-[10px] font-bold">
                                      {t('addedItem')}
                                    </span>
                                  )}
                                  {src === 'dropped-newer-price' && (
                                    <span className="px-1.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                      {t('newestPrice')}
                                    </span>
                                  )}
                                </li>
                              );
                            },
                          )}
                        </ul>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={confirmMerge}
                          disabled={merging}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {merging ? t('merging') : t('mergeBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPreview(null);
                            setPreviewKey(null);
                          }}
                          disabled={merging}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          {t('cancel')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            }),
          )}
        </div>
      ))}
    </div>
  );
};
