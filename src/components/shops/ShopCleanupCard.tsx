// [v7.7.75] Shop cleanup: duplicate private shops + Unknown
// placeholder shops. Preview + explicit confirm only — the card
// appears when there is something to clean, shows every keeper,
// every record to remove and the transactions each group carries,
// and writes nothing until Confirm. A backup of every record it
// removes is kept on this device first. Transactions are
// name-based and are never touched. Public Unknown stubs are
// admin-only; public duplicates belong to the Admin Panel merge
// tool (corroboration safeguards), not this card.
import React, { useMemo, useState } from 'react';
import { doc } from 'firebase/firestore';
import { Sparkles, X } from 'lucide-react';
import { db, safeDeleteDoc } from '../../lib/firebase';
import type { PublicShop, ShopContact, Transaction } from '../../types';
import type { Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { buildMergedPrivateShop, planShopCleanup } from '../../utils/shopCleanup';

interface Props {
  lang: Lang;
  privateShops: ShopContact[];
  publicShops: PublicShop[];
  transactions: Transaction[];
  isAdmin: boolean;
  onUpdateShop: (shop: ShopContact) => Promise<boolean>;
  onDeleteShop: (id: string, opts?: { silent?: boolean }) => Promise<boolean>;
  onShowToast?: (msg: string) => void;
}

export const SHOP_CLEANUP_BACKUP_KEY = 'ngwe_shop_cleanup_backup';

export const ShopCleanupCard: React.FC<Props> = ({
  lang, privateShops, publicShops, transactions, isAdmin,
  onUpdateShop, onDeleteShop, onShowToast,
}) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const plan = useMemo(
    () => planShopCleanup(privateShops, publicShops, transactions, { isAdmin }),
    [privateShops, publicShops, transactions, isAdmin],
  );
  if (plan.total === 0 && done === null) return null;

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // Backup FIRST: every record about to be removed, verbatim.
      try {
        window.localStorage.setItem(SHOP_CLEANUP_BACKUP_KEY, JSON.stringify({
          at: new Date().toISOString(),
          removedPrivate: [
            ...plan.groups.flatMap((g) => g.remove),
            ...plan.privateUnknown.map((u) => u.shop),
          ],
          removedPublic: plan.publicUnknown.map((u) => u.shop),
          keepersBefore: plan.groups.map((g) => g.keeper),
        }));
      } catch { /* backup is best-effort; the preview was explicit */ }
      let removed = 0;
      for (const group of plan.groups) {
        // Keeper updated (menu/details union) BEFORE any delete;
        // a failed update keeps every record of that group.
        const ok = await onUpdateShop(buildMergedPrivateShop(group));
        if (!ok) continue;
        for (const s of group.remove) {
          if (await onDeleteShop(s.id, { silent: true })) removed++;
        }
      }
      for (const u of plan.privateUnknown) {
        if (await onDeleteShop(u.shop.id, { silent: true })) removed++;
      }
      for (const u of plan.publicUnknown) {
        if (await safeDeleteDoc(doc(db, 'public_shops', u.shop.id))) removed++;
      }
      setDone(removed);
      setOpen(false);
      onShowToast?.(pick(`ဆိုင်စာရင်း သန့်ရှင်းပြီးပါပြီ — ${removed} ခု ဖယ်လိုက်ပါသည် ✓`, `Shop list cleaned — ${removed} record(s) removed ✓`, lang));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-3 sm:mx-4 mt-3" data-shop-cleanup-card>
      {done !== null && plan.total === 0 ? (
        <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2" data-shop-cleanup-done>
          {pick(`ဆိုင်စာရင်း သန့်ရှင်းပြီးပါပြီ — ${done} ခု ဖယ်လိုက်ပါသည်။ စာရင်းများ လုံးဝ မပျောက်ပါ။`, `Shop list cleaned — ${done} removed. No transaction was touched.`, lang)}
        </p>
      ) : (
        <button
          type="button"
          data-shop-cleanup-open
          onClick={() => setOpen(true)}
          className="w-full min-h-11 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="min-w-0">
            {pick(`ထပ်နေသောဆိုင်နဲ့ အမည်မသိဆိုင် ${plan.total} ခု ရှိသည် — စစ်ပြီး သန့်ရှင်းမည်`, `${plan.total} duplicate / Unknown shop record(s) — review and clean`, lang)}
          </span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[70] bg-slate-900/50 flex items-end sm:items-center justify-center p-2 sm:p-4" data-shop-cleanup-preview>
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 shrink-0">
              <h3 className="font-black text-sm text-slate-900 min-w-0">
                {pick('ဆိုင်စာရင်း သန့်ရှင်းရန် — အရင် စစ်ပါ', 'Clean shop list — review first', lang)}
              </h3>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)}
                className="p-2 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 space-y-3 text-xs">
              <p className="font-semibold text-slate-600">
                {pick('စာရင်းများ (transactions) ကို လုံးဝ မထိပါ — ဆိုင်အမည်နဲ့ ဆက်ရှိနေပါမည်။ ဖယ်မည့် မှတ်တမ်းတွေကို ဒီစက်မှာ အရင် သိမ်းထားပါမည်။',
                  'Transactions are never touched — they keep their written shop name. Removed records are backed up on this device first.', lang)}
              </p>
              {plan.groups.map((g) => (
                <div key={g.key} className="rounded-xl border border-slate-200 p-3" data-shop-cleanup-group={g.keeper.id}>
                  <p className="font-black text-slate-900 break-words">
                    {pick('ထားမည်', 'Keep', lang)}: {g.keeper.name}
                    <span className="font-bold text-slate-500">
                      {' '}· {pick(`စာရင်း ${g.transactionCount} ခု`, `${g.transactionCount} transaction(s)`, lang)}
                      {' '}· Menu {buildMergedPrivateShop(g).items?.length ?? 0}
                    </span>
                  </p>
                  {g.remove.map((s) => (
                    <p key={s.id} className="font-semibold text-rose-700 break-words mt-1">
                      {pick('ပေါင်းပြီး ဖယ်မည်', 'Merge in and remove', lang)}: {s.name}
                    </p>
                  ))}
                </div>
              ))}
              {[...plan.privateUnknown, ...plan.publicUnknown].map((u) => (
                <div key={u.shop.id} className="rounded-xl border border-rose-100 bg-rose-50/50 p-3" data-shop-cleanup-unknown={u.shop.id}>
                  <p className="font-bold text-rose-800 break-words">
                    {pick('အမည်မသိ — ဖျက်မည်', 'Unknown — delete', lang)}: {u.shop.name || '(empty)'}
                    <span className="text-slate-500"> · {pick(`စာရင်း ${u.transactionCount} ခု`, `${u.transactionCount} transaction(s)`, lang)}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 px-4 py-3 border-t border-slate-100 shrink-0">
              <button type="button" data-shop-cleanup-cancel onClick={() => setOpen(false)} disabled={busy}
                className="flex-1 min-h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer disabled:opacity-50">
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button type="button" data-shop-cleanup-confirm onClick={() => void confirm()} disabled={busy}
                className="flex-1 min-h-11 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm cursor-pointer disabled:opacity-50">
                {busy ? pick('လုပ်နေသည်…', 'Working…', lang)
                  : pick(`အတည်ပြုမည် (${plan.total} ခု)`, `Confirm (${plan.total})`, lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
