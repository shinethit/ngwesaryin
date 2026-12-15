import type { Dispatch, SetStateAction } from 'react';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db, safeSetDoc } from '../lib/firebase';
import { safeSetItem } from '../utils/storage';
import { generateEntityId } from '../utils/identity';
import {
  syncSharedWalletToCloud,
  deleteSharedWalletDoc,
  deleteUserWalletFromCloud,
  leaveSharedWallet,
  saveSharedWalletTransaction,
  getSharedWalletDocId,
  // [v7.5.56] Cross-worker contract: exported from
  // src/lib/sharedWalletService.ts by another worker — recomputes the
  // stored shared balance from the shared transactions + initialBalance.
  recomputeSharedWalletBalance,
} from '../lib/sharedWalletService';
import { deleteRefsForWallet } from '../lib/sharedWalletRefs';
import { isWalletMatch, isSharedWallet } from '../utils/walletBalance';
import { formatLakhs } from '../utils/formatters';
import { formatCurrency } from '../utils/currency';
import { getLocalDateString } from '../utils/dateUtils';
import { DEFAULT_WALLET_PERMISSIONS, getCollaboratorPermissions } from '../utils/permissions';
import { markWalletDeleted, unmarkWalletDeleted } from '../utils/deletedMarkers';
import type {
  Category,
  PlanLimits,
  PlanType,
  Transaction,
  Wallet,
  WalletPermissions,
} from '../types';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';

interface UseWalletHandlersParams {
  user: { uid: string; email?: string | null; displayName?: string | null } | null;
  activeWorkspaceId: string | null | undefined;
  plan: PlanType;
  limits: PlanLimits;
  lang: Lang;
  showToast: (msg: string) => void;
  setIsAuthModalOpen: (open: boolean) => void;
  setIsPremiumModalOpen: (open: boolean) => void;
  setShowPremiumTxLimitNotice: (show: boolean) => void;
  wallets: Wallet[];
  setWallets: Dispatch<SetStateAction<Wallet[]>>;
  computedWallets: Wallet[];
  transactions: Transaction[];
  setTransactions: Dispatch<SetStateAction<Transaction[]>>;
  addCollaborator: (email: string) => Promise<{ success: boolean; error?: string }>;
  removeCollaborator: (email: string) => Promise<boolean>;
}

/**
 * Wallet handlers — extracted from App.tsx (Phase 4 refactor).
 * Covers: CRUD, balance update, transfer, sharing, permissions, reconciliation.
 */
export function useWalletHandlers({
  user,
  activeWorkspaceId,
  plan,
  limits,
  lang,
  showToast,
  setIsAuthModalOpen,
  setIsPremiumModalOpen,
  setShowPremiumTxLimitNotice,
  wallets,
  setWallets,
  computedWallets,
  transactions,
  setTransactions,
  addCollaborator,
  removeCollaborator,
}: UseWalletHandlersParams) {

  // [v7.5.55] safeSetDoc returns false when the write did not land (it
  // enqueues a retry in the sync queue, so local data is safe). Surface
  // that as a "cloud save pending" notice instead of a silent false success.
  const cloudPendingMsg =
    pick('☁️ Cloud သို့ သိမ်းဆည်းခြင်း ခေတ္တမရသေးပါ — အင်တာနက်ရလျှင် အလိုအလျောက် ထပ်တင်ပါမည်', '☁️ Cloud save is pending — it will retry automatically when you are back online', lang);
  const persistDoc = (ref: any, data: any, options?: any) => {
    safeSetDoc(ref, data, options).then((ok) => {
      if (ok === false) showToast(cloudPendingMsg);
    }).catch(() => {});
  };

  // [v7.5.60 S-45] Transaction limit, enforced UNIFORMLY for
  // auto-transactions too (transfer = 2 txs, reconcile = 1 tx) — the
  // same rule useTransactionHandlers applies to manual adds (both
  // Guest and Free: calendar month — v7.5.68; count txs dated within
  // the window against the CURRENT plan's maxTransactions; block the
  // moment the count is reached).
  // EXCEPTION (documented, not silent): a write to a shared wallet owned
  // by someone else never counts toward MY limit (v7.5.56 A8), so the
  // check is skipped when EVERY wallet the new tx(s) touch is such a
  // wallet. Own/shared-owned wallets always count.
  const countsTowardMyLimit = (t: Transaction): boolean => {
    if (user?.uid && t.createdBy && t.createdBy !== user.uid) return false;
    const w =
      wallets.find((x) => isWalletMatch(x, t.walletId)) ||
      computedWallets.find((x) => isWalletMatch(x, t.walletId));
    if (!w) return true;
    if (w.isSharedFromOther && w.ownerUid && user?.uid && w.ownerUid !== user.uid) return false;
    return true;
  };
  // [v7.5.68] Transaction limit is per CALENDAR MONTH for both Guest
  // and Free (user decision 2026-11-06): count transactions dated
  // on/after the 1st of the current month. The count resets to 0 on
  // the 1st of each month.
  const countCalendarMonthTransactions = (txs: Transaction[]) => {
    const now = new Date();
    const start = getLocalDateString(new Date(now.getFullYear(), now.getMonth(), 1));
    return txs.filter((t) => t.date && t.date >= start && countsTowardMyLimit(t)).length;
  };
  // Returns true when the auto-transaction(s) may proceed. Blocks with
  // the same clear error UX as a manual add (toast + sign-in for Guest,
  // toast + Premium modal for Free) when the plan limit would be
  // exceeded by the `needed` new transaction(s).
  const checkRollingLimitForAutoTx = (needed: number, ...ws: (Wallet | null | undefined)[]): boolean => {
    const allForeignShared = ws.length > 0 && ws.every(
      (w) => !!w && w.isSharedFromOther && !!w.ownerUid && !!user?.uid && w.ownerUid !== user.uid
    );
    if (allForeignShared) return true;
    // [v7.5.68] Both Guest and Free count the calendar month.
    const used = countCalendarMonthTransactions(transactions);
    if (used + needed > limits.maxTransactions) {
      if (plan === 'guest') {
        showToast(
          pickTpl('ဧည့်သည်စနစ်တွင် ဒီလ အတွင်း မှတ်တမ်း ({0}) ခုသာ ထည့်သွင်းနိုင်ပါသည် — ယခု လုပ်ဆောင်ချက်အတွက် မှတ်တမ်း ({1}) ခု လိုအပ်ပါသည်။ Google Account ဖြင့် Sign in ပြုလုပ်ပါ', 'Guest Mode allows up to {0} transactions this month — this action needs {1} more. Please Sign in with Google.', lang, limits.maxTransactions, needed)
        );
        setIsAuthModalOpen(true);
      } else {
        showToast(
          pickTpl('Free Plan တွင် ဒီလ အတွင်း မှတ်တမ်း ({0}) ခုသာ ထည့်သွင်းနိုင်ပါသည် — ယခု လုပ်ဆောင်ချက်အတွက် မှတ်တမ်း ({1}) ခု လိုအပ်ပါသည်။ Premium သို့ အဆင့်မြှင့်ပါ', 'Free Plan allows up to {0} transactions this month — this action needs {1} more. Please upgrade to Premium.', lang, limits.maxTransactions, needed)
        );
        if (plan === 'free') setShowPremiumTxLimitNotice(true);
        setIsPremiumModalOpen(true);
      }
      return false;
    }
    return true;
  };

  // [v7.5.60 S-44] Linked debts for a wallet, read from the persisted
  // debt list (the same store App state is persisted from). Neither this
  // hook nor WalletsView receives the debts state, so a wallet with
  // linked debts cannot be re-pointed here — deletion is BLOCKED with a
  // clear message instead of orphaning the debts. Full reassign-to-
  // fallback needs App.tsx to pass debts/setDebts into this hook.
  const countLinkedDebts = (walletId: string): number => {
    try {
      const raw = localStorage.getItem('ngwe_debts');
      if (!raw) return 0;
      const list = JSON.parse(raw) as { walletId?: string }[];
      if (!Array.isArray(list)) return 0;
      return list.filter((d) => d && d.walletId === walletId).length;
    } catch {
      return 0;
    }
  };

  const handleAddWallet = (walletData: Omit<Wallet, 'id'>) => {
    const ownWalletsCount = wallets.filter((w) => !w.isSharedFromOther).length;
    if (ownWalletsCount >= limits.maxWallets) {
      if (plan === 'guest') {
        // [v7.5.60 S-47] No native confirm — the sign-in prompt opens
        // directly (the user can dismiss it); the reason is toasted.
        showToast(pick('ဧည့်သည်စနစ်တွင် ပိုက်ဆံအိတ် (၁) ခုသာ အသုံးပြုနိုင်ပါသည် — အကောင့်သစ် ထပ်တိုးရန် Google Account ဖြင့် Sign in ပြုလုပ်ပါ', 'Guest Mode allows 1 wallet only. Please Sign in with Google to add more wallets.', lang));
        setIsAuthModalOpen(true);
        return;
      }
      setIsPremiumModalOpen(true);
      return;
    }
    const id = `wallet_${Date.now()}`;
    const newWallet = { ...walletData, id, updatedAt: Date.now(), version: 1, lastEditedBy: user?.uid || 'guest' };
    unmarkWalletDeleted(id);
    setWallets((prev) => [...prev, newWallet]);
    if (user?.uid) {
      const targetUid = activeWorkspaceId || user.uid;
      persistDoc(doc(db, 'users', targetUid, 'wallets', id), {
        ...newWallet,
        userId: targetUid,
      }, { merge: true });
    }
    showToast(pick('အကောင့်သစ် ထည့်သွင်းပြီးပါပြီ', 'Wallet added successfully', lang));
  };

  const handleUpdateWallet = (updatedWallet: Wallet, opts?: { adjustmentDate?: string; prevBalance?: number }): boolean => {
    const existing = wallets.find((w) => w.id === updatedWallet.id);
    const sharedWalletFlag = isSharedWallet(existing);
    // [v7.5.56] Never rewrite ownerUid/ownerEmail/ownerName for a shared
    // wallet — the incoming wallet object may carry stale or foreign
    // owner data (e.g. a collaborator's edit, or a stale local copy).
    // The stored owner fields are authoritative.
    if (sharedWalletFlag && existing) {
      updatedWallet = {
        ...updatedWallet,
        ownerUid: existing.ownerUid,
        ownerEmail: existing.ownerEmail,
        ownerName: existing.ownerName,
      };
    }
    updatedWallet = { ...updatedWallet, updatedAt: Date.now(), version: (updatedWallet.version || 0) + 1, lastEditedBy: user?.uid || 'guest' };
    // [v7.6.84] Balance-change dating: the delta is computed from
    // the previous balance the EDIT FORM saw (passed in opts), with
    // the stored wallet's balance as the fallback for callers that
    // pass no opts (never computedWallets — same source discipline
    // as the reconcile handler's stored-wallet read). The modal
    // already moved initialBalance by exactly this delta; the
    // handler must NOT move it again.
    const prevBal = opts?.prevBalance ?? existing?.balance ?? updatedWallet.balance;
    const delta = updatedWallet.balance - prevBal;
    const lineDate = opts?.adjustmentDate ? getLocalDateString(opts.adjustmentDate) : undefined;
    // No line: no date supplied (rename/color/toggle callers) or no
    // balance change — the EXACT pre-7.6.84 path: stamps, wallet
    // write, shared sync, toast. No gate, no line.
    if (lineDate === undefined || delta === 0) {
      setWallets((prev) => {
        const next = prev.map((w) => (w.id === updatedWallet.id ? updatedWallet : w));
        safeSetItem('ngwe_wallets', JSON.stringify(next));
        return next;
      });
      // [v7.5.56] Never write the phantom personal doc for a wallet the
      // user doesn't own — a shared-from-other wallet lives only in
      // sharedWallets, not under users/{uid}/wallets.
      if (user?.uid && !updatedWallet.isSharedFromOther) {
        const targetUid = activeWorkspaceId || user.uid;
        persistDoc(doc(db, 'users', targetUid, 'wallets', updatedWallet.id), {
          ...updatedWallet,
          userId: targetUid,
        }, { merge: true });
      }
      // [v7.5.56] Only the OWNER syncs a shared wallet to the cloud.
      // syncSharedWalletToCloud stamps ownerUid = current user, so a
      // collaborator sync would silently steal ownership.
      if (user && sharedWalletFlag && !updatedWallet.isSharedFromOther) {
        syncSharedWalletToCloud(updatedWallet, user);
      }
      showToast(pick('အကောင့် အချက်အလက် ပြင်ဆင်ပြီးပါပြီ ✓', 'Wallet updated successfully ✓', lang));
      return true;
    }
    // [v7.6.84] Dated balance change: the visible cat_reconcile line
    // is a record, so the plan-limit gate runs FIRST, exactly like
    // the reconcile gate — before any write, with the same block
    // UX. On failure return false WITHOUT writing anything and
    // WITHOUT the success toast, so the modal stays open.
    const storedWallet = wallets.find((w) => w.id === updatedWallet.id);
    if (!checkRollingLimitForAutoTx(1, storedWallet)) return false;
    // Local commit, Tier 1 (synchronous, no await): the wallet as
    // passed (initialBalance already moved by the modal) + the
    // visible cat_reconcile line — then write BOTH localStorage
    // keys from closure values BEFORE the setters. The same
    // atomicity pattern as the v7.6.73 reconcile handler: one
    // synchronous block is the mechanism; NO writeBatch (it would
    // bypass the quota guard, DELETE-WINS guard, REST fallback
    // and retry queue). Tier 2 remote below is eventual and
    // ordered (wallet first). If only the wallet write lands,
    // other devices show the correct balance with the line
    // missing until the queued transaction lands; S-02 excludes
    // the line, so that window is exactly the queue-retry window.
    // The line carries a source-identifying auto note (no note
    // input on the wallet form): the list shows WHY it exists.
    const walletName = nameOf(updatedWallet, lang);
    const isIncome = delta > 0;
    const newTx: Transaction = {
      id: `reconcile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: isIncome ? 'income' : 'expense',
      amount: Math.abs(delta),
      category: 'cat_reconcile',
      // [v7.6.96] Direction stamp: the seeded sub_rec_surplus /
      // sub_rec_deficit sub-categories exist so the Records list
      // and detail view can show a direction pill via the
      // existing subCategoryId mechanism — until now no creation
      // site ever set the field, so the pill never rendered.
      // Totals are untouched: exclusion reads the category only.
      subCategoryId: isIncome ? 'sub_rec_surplus' : 'sub_rec_deficit',
      date: lineDate,
      note: isIncome
        ? `[စာရင်းညှိ] ပိုငွေညှိချက် (အိတ်ပြင်ခြင်း · ${walletName})`
        : `[စာရင်းညှိ] လိုငွေညှိချက် (အိတ်ပြင်ခြင်း · ${walletName})`,
      walletId: updatedWallet.id,
      createdAt: Date.now(),
    };
    const nextWallets = wallets.map((w) => (w.id === updatedWallet.id ? updatedWallet : w));
    safeSetItem('ngwe_wallets', JSON.stringify(nextWallets));
    const nextTransactions = [newTx, ...transactions];
    safeSetItem('ngwe_transactions', JSON.stringify(nextTransactions));
    setWallets(nextWallets);
    setTransactions(nextTransactions);
    // Remote, own docs (Tier 2, wallet FIRST): fire-and-forget via
    // the existing persistDoc wrapper. Identical guards to the
    // reconcile handler: no phantom personal doc for a wallet the
    // user doesn't own. No shared-transaction write is added here:
    // the modal already refuses shared-wallet edits, so the shared
    // branch is unreachable; the owner shared sync below is kept
    // exactly as the old path had it.
    if (user?.uid) {
      const targetUid = activeWorkspaceId || user.uid;
      if (!updatedWallet.isSharedFromOther) {
        persistDoc(doc(db, 'users', targetUid, 'wallets', updatedWallet.id), {
          ...updatedWallet,
          userId: targetUid,
        }, { merge: true });
      }
      persistDoc(doc(db, 'users', targetUid, 'transactions', newTx.id), {
        ...newTx,
        userId: targetUid,
      }, { merge: true });
    }
    // [v7.5.56] Only the OWNER syncs a shared wallet to the cloud.
    if (user && sharedWalletFlag && !updatedWallet.isSharedFromOther) {
      syncSharedWalletToCloud(updatedWallet, user);
    }
    showToast(pick('အကောင့် အချက်အလက် ပြင်ဆင်ပြီးပါပြီ ✓', 'Wallet updated successfully ✓', lang));
    return true;
  };

  const handleDeleteWallet = async (walletId: string) => {
    const target = wallets.find((w) => w.id === walletId);
    if (!target) return;

    // 1. COLLABORATOR LEAVING SHARED WALLET
    // [v7.5.60 S-47] The caller (WalletsView) confirms in its own modal
    // before invoking this handler — no window.confirm here.
    if (target.isSharedFromOther) {
      let left = false;
      if (user?.email) {
        left = await leaveSharedWallet(walletId, user.email, target.sharedDocId, target.ownerUid);
      }
      setWallets((prev) => prev.filter((w) => w.id !== walletId));
      // [v7.5.56] Honest toast — if the leave write did not land, the
      // wallet can resurrect on the next sync; say so instead of
      // claiming success.
      if (left) {
        showToast(pick('မျှဝေထားသော ပိုက်ဆံအိတ်မှ ထွက်ခွာပြီးပါပြီ', 'Left shared wallet', lang));
      } else {
        showToast(cloudPendingMsg);
      }
      return;
    }

    // 2. OWNER DELETING WALLET
    const ownWallets = wallets.filter((w) => !w.isSharedFromOther);
    if (ownWallets.length <= 1) {
      showToast(
        pick('အနည်းဆုံး ပိုက်ဆံအိတ် တစ်ခု ရှိရပါမည်။ ဤ ပိုက်ဆံအိတ်ကို မဖျက်မီ အခြား ပိုက်ဆံအိတ် တစ်ခု အရင်ထည့်သွင်းပါ', 'At least one wallet is required. Please add another wallet before deleting this one.', lang)
      );
      return;
    }

    const fallbackWallet =
      ownWallets.find((w) => w.id !== walletId && w.isDefault) ||
      ownWallets.find((w) => w.id !== walletId);

    if (!fallbackWallet) {
      showToast(pick('အနည်းဆုံး အကောင့်တစ်ခု ရှိရပါမည်။', 'At least one wallet is required.', lang));
      return;
    }

    // [v7.5.60 S-44] A wallet with linked debts cannot be deleted here —
    // the debts would be orphaned (their walletId would point at a wallet
    // that no longer exists). Move the debts to another wallet first (or
    // delete them), then delete this wallet.
    const linkedDebtCount = countLinkedDebts(walletId);
    if (linkedDebtCount > 0) {
      showToast(
        pickTpl('ဤအကောင့်နှင့် ချိတ်ထားသော အကြွေး {0} ခု ရှိပါသည် — အကြွေးများကို အခြားအကောင့်သို့ ဦးစွာ ပြောင်းရွှေ့ပြီးမှ ဤအကောင့်ကို ဖျက်နိုင်ပါသည်', 'This wallet has {0} linked debt(s) — move them to another wallet first, then delete this wallet', lang, linkedDebtCount)
      );
      return;
    }

    const isShared = Boolean(target.sharedWith && target.sharedWith.length > 0);
    const relatedTxCount = transactions.filter((t) => t.walletId === walletId).length;

    let updatedTransactions = transactions;
    if (relatedTxCount > 0) {
      updatedTransactions = transactions.map((t) =>
        t.walletId === walletId ? { ...t, walletId: fallbackWallet.id } : t
      );
      setTransactions(updatedTransactions);
      safeSetItem('ngwe_transactions', JSON.stringify(updatedTransactions));
      if (user?.uid) {
        const targetUid = activeWorkspaceId || user.uid;
        updatedTransactions.filter(t => t.walletId === fallbackWallet.id).forEach(t => {
          persistDoc(doc(db, 'users', targetUid, 'transactions', t.id), {
            ...t,
            walletId: fallbackWallet.id,
            userId: targetUid,
          }, { merge: true });
        });
      }
    }

    markWalletDeleted(walletId);
    if (target.originalId) markWalletDeleted(target.originalId);
    if (target.sharedDocId) markWalletDeleted(target.sharedDocId);

    // [v7.5.56] Capture the recipient list BEFORE deleting anything and
    // delete ALL of their ref pointers, so no recipient keeps a dangling
    // ref to this deleted wallet. (syncSharedWalletToCloud's empty-list
    // cleanup only sees the post-filter list, so it cannot do this.)
    const preDeleteRecipients = [...(target.sharedWith || [])];

    const updatedWallets = wallets
      .filter((w) => w.id !== walletId)
      .map((w) => (w.id === fallbackWallet.id && target.isDefault ? { ...w, isDefault: true } : w));
    setWallets(updatedWallets);
    safeSetItem('ngwe_wallets', JSON.stringify(updatedWallets));

    if (user) {
      if (isShared && preDeleteRecipients.length > 0) {
        const sharedDocId = getSharedWalletDocId(target, user.uid);
        await deleteRefsForWallet(sharedDocId, preDeleteRecipients);
        if (target.id !== sharedDocId) {
          await deleteRefsForWallet(target.id, preDeleteRecipients);
        }
      }
      await deleteSharedWalletDoc(walletId, user.uid, target.sharedDocId, target.originalId, preDeleteRecipients);
      await deleteUserWalletFromCloud(user.uid, walletId, target.originalId);
    }

    showToast(
      lang === 'my'
        ? (isShared ? 'မျှဝေထားသော ပိုက်ဆံအိတ်ကို အပြီးဖျက်လိုက်ပါပြီ' : 'အကောင့် ဖျက်လိုက်ပါပြီ')
        : 'Wallet deleted successfully'
    );
  };

  // [v7.5.55] B19 — KEPT as-is deliberately (see WalletModal): the live
  // balance is derived as initialBalance + transactions (see
  // utils/walletBalance calculateWalletLiveBalance), so a manual balance
  // correction MUST move initialBalance by the same delta or
  // syncWalletsWithTransactions recomputes the correction away. The Wallet
  // type has no separate correction field to store it in.
  const handleUpdateWalletBalance = (id: string, newBalance: number) => {
    const target = computedWallets.find((w) => w.id === id);
    if (!target) return;
    const currentLiveBalance = target.balance;
    const diff = newBalance - currentLiveBalance;
    setWallets((prev) => {
      const next = prev.map((w) => {
        if (w.id === id) {
          const oldInitial = w.initialBalance ?? 0;
          return { ...w, initialBalance: oldInitial + diff, balance: newBalance, updatedAt: Date.now(), version: (w.version || 0) + 1, lastEditedBy: user?.uid || 'guest' };
        }
        return w;
      });
      safeSetItem('ngwe_wallets', JSON.stringify(next));
      if (user?.uid) {
        const targetUid = activeWorkspaceId || user.uid;
        const updatedW = next.find((w) => w.id === id);
        if (updatedW) {
          // [v7.5.56] Never write the phantom personal doc for a wallet
          // the user doesn't own; only the owner syncs a shared wallet
          // (sync stamps ownerUid = current user).
          if (!updatedW.isSharedFromOther) {
            persistDoc(doc(db, 'users', targetUid, 'wallets', id), {
              ...updatedW,
              userId: targetUid,
            }, { merge: true });
          }
          if (!updatedW.isSharedFromOther && updatedW.sharedWith && updatedW.sharedWith.length > 0) {
            syncSharedWalletToCloud(updatedW, user);
          }
        }
      }
      return next;
    });
    showToast(pick('လက်ကျန်ငွေ ပြင်ဆင်ပြီးပါပြီ', 'Balance updated', lang));
  };

  const handleTransferFunds = async (
    fromWalletId: string,
    toWalletId: string,
    amount: number,
    note?: string
  ): Promise<boolean> => {
    const cleanAmount = Math.abs(Number(amount) || 0);
    if (!cleanAmount || cleanAmount <= 0) return false;

    const fromWallet = computedWallets.find((w) => isWalletMatch(w, fromWalletId)) || wallets.find((w) => isWalletMatch(w, fromWalletId));
    const toWallet = computedWallets.find((w) => isWalletMatch(w, toWalletId)) || wallets.find((w) => isWalletMatch(w, toWalletId));
    const fromName = fromWallet ? (nameOf(fromWallet, lang)) : 'Wallet';
    const toName = toWallet ? (nameOf(toWallet, lang)) : 'Wallet';

    // [v7.5.56] Permission check on BOTH legs BEFORE any write. The
    // transfer-out is an expense add on the source wallet, the
    // transfer-in is an income add on the destination wallet. Owners
    // always pass (getCollaboratorPermissions returns full for owners).
    if (user && fromWallet) {
      const fromPerms = getCollaboratorPermissions(fromWallet, user.email, user.uid);
      if (!fromPerms.canAddExpense) {
        showToast(pickTpl('{0} မှ ငွေလွှဲထွက်ခွင့် သင့်တွင် မရှိပါ', 'You don\'t have permission to transfer out of {0}', lang, fromName));
        return false;
      }
    }
    if (user && toWallet) {
      const toPerms = getCollaboratorPermissions(toWallet, user.email, user.uid);
      if (!toPerms.canAddIncome) {
        showToast(pickTpl('{0} သို့ ငွေလွှဲဝင်ခွင့် သင့်တွင် မရှိပါ', 'You don\'t have permission to transfer into {0}', lang, toName));
        return false;
      }
    }

    // [v7.5.60 M-10] Never transfer more than the source wallet holds —
    // a negative balance is not allowed (a loan-style wallet is a
    // separate decision; overdrawing by accident is not).
    const fromBalance = Number(fromWallet?.balance) || 0;
    if (cleanAmount > fromBalance) {
      const balanceText = (fromWallet?.currency || 'MMK') === 'MMK'
        ? formatLakhs(fromBalance, lang)
        : formatCurrency(fromBalance, fromWallet?.currency || 'MMK');
      showToast(pickTpl('လက်ကျန်ငွေ မလောက်ပါ — {0} တွင် လက်ကျန် {1} သာ ရှိပါသည်', 'Insufficient balance — {0} holds only {1}', lang, fromName, balanceText));
      return false;
    }

    // [v7.5.60 S-45] A transfer creates 2 transactions — both count
    // toward the plan limit.
    if (!checkRollingLimitForAutoTx(2, fromWallet, toWallet)) return false;

    // [v7.7.2 C-D4] Local date, never UTC: before 06:30 MMT the UTC
    // date is yesterday (month boundary: last month).
    const nowStr = getLocalDateString();
    const outId = generateEntityId('tx_tf_out');
    const inId = generateEntityId('tx_tf_in');

    const outTx: Transaction = {
      id: outId,
      type: 'expense',
      amount: cleanAmount,
      category: 'cat_transfer',
      subCategoryId: 'sub_tf_out',
      date: nowStr,
      note: `[ငွေလွှဲထွက်] ➔ ${toName}${note ? ` (${note})` : ''}`,
      walletId: fromWallet?.id || fromWalletId,
      isTransfer: true,
      transferType: 'transfer_out',
      transferPairId: inId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: 1,
      lastEditedBy: user?.uid || 'guest',
    };

    const inTx: Transaction = {
      id: inId,
      type: 'income',
      amount: cleanAmount,
      category: 'cat_transfer',
      subCategoryId: 'sub_tf_in',
      date: nowStr,
      note: `[ငွေလွှဲဝင်] ⬅ ${fromName}${note ? ` (${note})` : ''}`,
      walletId: toWallet?.id || toWalletId,
      isTransfer: true,
      transferType: 'transfer_in',
      transferPairId: outId,
      createdAt: Date.now() + 1,
      updatedAt: Date.now() + 1,
      version: 1,
      lastEditedBy: user?.uid || 'guest',
    };

    setTransactions((prev) => {
      const next = [outTx, inTx, ...prev];
      safeSetItem('ngwe_transactions', JSON.stringify(next));
      return next;
    });

    if (user?.uid) {
      const targetUid = activeWorkspaceId || user.uid;
      persistDoc(doc(db, 'users', targetUid, 'transactions', outId), {
        ...outTx,
        userId: targetUid,
      }, { merge: true });
      persistDoc(doc(db, 'users', targetUid, 'transactions', inId), {
        ...inTx,
        userId: targetUid,
      }, { merge: true });

      // [v7.5.56] Shared legs: await the shared write AND the balance
      // recompute, and only toast success when both landed. The mirror
      // balance is the post-transfer balance, not the stale pre-transfer
      // one. A failed write stays queued for retry (safeSetDoc) — report
      // it as pending, never as success.
      let sharedOk = true;
      if (fromWallet && (fromWallet.isSharedFromOther || (fromWallet.sharedWith && fromWallet.sharedWith.length > 0))) {
        const fromDocId = getSharedWalletDocId(fromWallet, user.uid);
        const saved = await saveSharedWalletTransaction(fromWallet.id, outTx, fromDocId, user.uid);
        if (!saved) {
          sharedOk = false;
        } else {
          const recomputed = await recomputeSharedWalletBalance(fromDocId);
          if (!recomputed) sharedOk = false;
        }
      }
      if (toWallet && (toWallet.isSharedFromOther || (toWallet.sharedWith && toWallet.sharedWith.length > 0))) {
        const toDocId = getSharedWalletDocId(toWallet, user.uid);
        const saved = await saveSharedWalletTransaction(toWallet.id, inTx, toDocId, user.uid);
        if (!saved) {
          sharedOk = false;
        } else {
          const recomputed = await recomputeSharedWalletBalance(toDocId);
          if (!recomputed) sharedOk = false;
        }
      }
      if (!sharedOk) {
        showToast(cloudPendingMsg);
        return false;
      }
    }

    showToast(pick('ငွေလွှဲပြောင်းပြီးပါပြီ ✓', 'Transfer successful ✓', lang));
    return true;
  };

  // [v7.5.56] Returns true only when the share actually landed, so the
  // modal never shows a success state for a refused/failed invite.
  const handleShareWallet = async (walletId: string, email: string): Promise<boolean> => {
    // Guest gate UP FRONT — guests cannot share at all. Refuse with an
    // honest sign-in message and no success toast, before the modal can
    // show any success state.
    // [v7.5.60 S-47] No native confirm — the sign-in prompt opens
    // directly (dismissible); the reason is toasted.
    if (plan === 'guest' || !user?.uid || !limits.hasWalletSharing) {
      showToast(pick('ဧည့်သည်စနစ်တွင် ပိုက်ဆံအိတ် မျှဝေခြင်း မရရှိနိုင်ပါ — Google Account ဖြင့် Sign in ပြုလုပ်ပါ', 'Wallet sharing is not available in Guest mode. Please Sign in with Google.', lang));
      setIsAuthModalOpen(true);
      return false;
    }

    const cleanEmail = email.trim().toLowerCase();
    const target = wallets.find((w) => w.id === walletId);
    if (!target) return false;

    // Only the owner can invite collaborators.
    if (target.isSharedFromOther) {
      showToast(pick('မျှဝေထားသော ပိုက်ဆံအိတ်ကို သင်က ထပ်မျှဝေ၍ မရပါ — ပိုင်ရှင်သာ ဖိတ်ခေါ်နိုင်ပါသည်', 'Only the wallet owner can invite collaborators', lang));
      return false;
    }

    // Self-invite is blocked (compare against the current user's email).
    if (user.email && cleanEmail === user.email.trim().toLowerCase()) {
      showToast(pick('ကိုယ့်ကိုယ်ကို ဖိတ်ခေါ်၍ မရပါ', 'You cannot invite yourself', lang));
      return false;
    }

    const currentShared = target.sharedWith || [];
    // [v7.5.56] Duplicate check is case-insensitive.
    if (currentShared.some((e) => e.trim().toLowerCase() === cleanEmail)) {
      showToast(pick('ဤ Email သည် ထည့်သွင်းပြီးသား ဖြစ်ပါသည်', 'This email is already added', lang));
      return false;
    }

    // [v7.5.56] Collaborator cap comes from the limits table (the single
    // source of truth) — Free maxCollaborators = 10, never a hardcoded 2.
    const uniqueSharedCount = new Set(currentShared.map((e) => e.trim().toLowerCase())).size;
    if (uniqueSharedCount >= limits.maxCollaborators) {
      showToast(pickTpl('Collaborator အရေအတွက် ကန့်သတ်ချက် ({0} ဦး) ပြည့်သွားပါပြီ', 'Collaborator limit reached ({0})', lang, limits.maxCollaborators));
      if (plan === 'free') setIsPremiumModalOpen(true);
      return false;
    }

    // [v7.5.56] Check addCollaborator's return value BEFORE changing any
    // local state — a failed root write must not look like a share.
    const collabResult = await addCollaborator(cleanEmail).catch(() => ({ success: false, error: 'FAILED' }));
    if (!collabResult.success) {
      const msg =
        collabResult.error === 'CANNOT_ADD_SELF'
          ? (pick('ကိုယ့်ကိုယ်ကို ဖိတ်ခေါ်၍ မရပါ', 'You cannot invite yourself', lang))
          : collabResult.error === 'ALREADY_EXISTS'
          ? (pick('ဤ Email သည် ထည့်သွင်းပြီးသား ဖြစ်ပါသည်', 'This email is already added', lang))
          : collabResult.error === 'FREE_LIMIT_REACHED'
          ? (pick('Free Plan collaborator ကန့်သတ်ချက် ပြည့်သွားပါပြီ', 'Free plan collaborator limit reached', lang))
          : collabResult.error === 'NOT_LOGGED_IN'
          ? (pick('Sign in ဝင်ပြီးမှ မျှဝေနိုင်ပါသည်', 'Please sign in to share', lang))
          : (pick('ဖိတ်ခေါ်မှု မအောင်မြင်ပါ — ထပ်ကြိုးစားကြည့်ပါ', 'Invite failed — please try again', lang));
      showToast(msg);
      return false;
    }

    const updatedShared = [...currentShared, cleanEmail];
    const updatedPerms = {
      ...(target.collaboratorPermissions || {}),
      // [v7.5.56] DEFAULT_WALLET_PERMISSIONS is now all-true (cross-worker
      // contract) — the default preset for a new invite is Full access.
      [cleanEmail]: DEFAULT_WALLET_PERMISSIONS,
    };
    const scopedDocId = `${user?.uid}_${walletId}`;
    const liveTarget = computedWallets.find((cw) => cw.id === walletId) || target;
    const updatedWallet: Wallet = {
      ...target,
      balance: liveTarget.balance,
      sharedWith: updatedShared,
      collaboratorPermissions: updatedPerms,
      sharedDocId: target.sharedDocId || scopedDocId,
      ownerUid: target.ownerUid || user?.uid,
      ownerEmail: target.ownerEmail || user?.email || '',
      ownerName: target.ownerName || user?.displayName || user?.email?.split('@')[0] || 'Owner',
      updatedAt: Date.now(),
      version: (target.version || 0) + 1,
      lastEditedBy: user?.uid || 'guest',
    };

    const nextWallets = wallets.map((w) => (w.id === walletId ? updatedWallet : w));
    setWallets(nextWallets);
    safeSetItem('ngwe_wallets', JSON.stringify(nextWallets));

    // [v7.5.56] Check the cloud sync result — no success toast when the
    // shared doc did not land.
    const txs = transactions.filter((t) => isWalletMatch(target, t.walletId));
    const synced = await syncSharedWalletToCloud(updatedWallet, user, txs);
    persistDoc(doc(db, 'users', user.uid, 'wallets', updatedWallet.id), {
      ...updatedWallet,
      userId: user.uid,
    }, { merge: true });
    if (!synced) {
      showToast(cloudPendingMsg);
      return false;
    }
    showToast(pickTpl('{0} သို့ ပိုက်ဆံအိတ် မျှဝေလိုက်ပါပြီ ✓', 'Wallet shared with {0} ✓', lang, cleanEmail));
    return true;
  };

  // [v7.5.56] Returns true only when the unshare actually landed.
  const handleUnshareWallet = async (walletId: string, email: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    const target = wallets.find((w) => w.id === walletId);
    if (!target) return false;

    // Only the owner can remove a collaborator.
    if (target.isSharedFromOther) {
      showToast(pick('မျှဝေမှု ဖယ်ရှားခွင့် ပိုင်ရှင်တွင်သာ ရှိပါသည်', 'Only the wallet owner can remove sharing', lang));
      return false;
    }

    // [v7.5.56] Confirm FIRST, explaining that past spending stays in
    // the balance — unsharing only cuts off future access.
    // [v7.5.60 S-47] The caller (ShareWalletModal) confirms in its own
    // modal before invoking this handler — no window.confirm here.
    // [v7.5.56] Capture the recipient list BEFORE filtering — the
    // ref-deletion service needs the pre-filter list. The removed
    // person's ref would otherwise never be deleted, and unsharing the
    // last person would delete no refs at all.
    const preFilterRecipients = [...(target.sharedWith || [])];
    const sharedDocId = getSharedWalletDocId(target, user?.uid);

    const updatedShared = (target.sharedWith || []).filter((e) => e.toLowerCase() !== cleanEmail);
    const updatedPerms = { ...(target.collaboratorPermissions || {}) };
    for (const key of Object.keys(updatedPerms)) {
      if (key.trim().toLowerCase() === cleanEmail) delete updatedPerms[key];
    }
    const updatedWallet: Wallet = {
      ...target,
      sharedWith: updatedShared,
      collaboratorPermissions: updatedPerms,
      updatedAt: Date.now(),
      version: (target.version || 0) + 1,
      lastEditedBy: user?.uid || 'guest',
    };

    const nextWallets = wallets.map((w) => (w.id === walletId ? updatedWallet : w));
    setWallets(nextWallets);
    safeSetItem('ngwe_wallets', JSON.stringify(nextWallets));

    if (user) {
      // Delete ALL refs for this wallet first — the sync below re-creates
      // refs for the recipients who stay shared.
      await deleteRefsForWallet(sharedDocId, preFilterRecipients);
      if (target.id !== sharedDocId) {
        await deleteRefsForWallet(target.id, preFilterRecipients);
      }

      const synced = await syncSharedWalletToCloud(updatedWallet, user);
      persistDoc(doc(db, 'users', user.uid, 'wallets', updatedWallet.id), {
        ...updatedWallet,
        userId: user.uid,
      }, { merge: true });
      if (!synced) {
        showToast(cloudPendingMsg);
        return false;
      }

      // [v7.5.56] Call removeCollaborator when this was the last shared
      // wallet with that person, and check the result.
      const otherWalletsWithCollab = wallets.filter(
        (w) => w.id !== walletId && !w.isSharedFromOther && w.sharedWith?.map((e) => e.toLowerCase()).includes(cleanEmail)
      );
      if (otherWalletsWithCollab.length === 0) {
        const removed = await removeCollaborator(cleanEmail).catch(() => false);
        if (!removed) {
          showToast(pick('မျှဝေမှု ဖယ်ရှားပြီးပါပြီ — သို့သော် အကောင့်အဆင့် ခွင့်ပြုချက် ဖျက်ခြင်း မအောင်မြင်ပါ၊ ထပ်ကြိုးစားပါ', 'Sharing removed, but the account-level permission could not be revoked — please retry', lang));
        }
      }
    }
    showToast(pick('မျှဝေမှု ဖယ်ရှားလိုက်ပါပြီ', 'Sharing removed', lang));
    return true;
  };

  const handleUpdateWalletPermissions = async (
    walletId: string,
    email: string,
    permissions: WalletPermissions
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const target = wallets.find((w) => w.id === walletId);
    if (!target) return;

    const updatedPerms = {
      ...(target.collaboratorPermissions || {}),
      [cleanEmail]: permissions,
    };
    const updatedWallet: Wallet = {
      ...target,
      collaboratorPermissions: updatedPerms,
      updatedAt: Date.now(),
    };

    setWallets((prev) =>
      prev.map((w) => (w.id === walletId ? updatedWallet : w))
    );

    // [v7.5.56] Check the cloud result — a failed permission save must
    // not toast success.
    if (user) {
      const synced = await syncSharedWalletToCloud(updatedWallet, user);
      if (!synced) {
        showToast(cloudPendingMsg);
        return;
      }
    }
    showToast(pick('ခွင့်ပြုချက်များကို သိမ်းဆည်းလိုက်ပါပြီ ✓', 'Permissions saved successfully ✓', lang));
  };

  const handleReconcileBalance = async (
    walletId: string,
    actualBalance: number,
    note?: string,
    date?: string
  ): Promise<boolean> => {
    // [v7.6.73] ONE path only (the zero-record option is removed, so
    // the recordTransaction parameter is gone — a boolean that must
    // always be true is a trap, and dropping it makes the
    // zero-record path unrepresentable). EVERY reconcile writes ONE
    // visible cat_reconcile line AND absorbs via initialBalance +=
    // difference (as direct mode did). All 36 sum sites exclude the
    // line, so balances stay byte-identical to today: closing =
    // initialBalance_new + real flows. Past direct-mode reconciles
    // stay traceless; no estimated figure is ever written.
    const targetWallet = computedWallets.find((w) => w.id === walletId);
    if (!targetWallet) return false;
    const prevBalance = targetWallet?.balance || 0;
    const difference = actualBalance - prevBalance;
    // [v7.6.84] The line date is the picked LOCAL calendar date
    // (default today-local). This also fixes the UTC bug: the old
    // UTC-day construction dated 00:00-06:29 MMT reconciles as
    // yesterday. getLocalDateString falls back to today on
    // empty/invalid input. Safety net behind the modal validation:
    // a future date asserts knowledge of a future balance, so it
    // is refused (never clamped silently — a clamped date would
    // misstate the user's record) and NOTHING is written.
    const lineDate = getLocalDateString(date ?? new Date());
    if (lineDate > getLocalDateString()) {
      showToast(
        lang === 'my'
          ? 'အနာဂတ် ရက်စွဲနဲ့ စာရင်းညှိလို့ မရပါ — ဒီနေ့ ဒါမှမဟုတ် အတိတ်ရက်စွဲ ရွေးပါ'
          : 'A future date cannot be used for a balance adjustment — pick today or a past date.'
      );
      return false;
    }
    // Zero difference: nothing to do — no write, no version bump,
    // no toast, no line. (The old direct branch bumped version and
    // rewrote identical values even at zero difference.)
    if (difference === 0) return true;
    const sharedWalletFlag = isSharedWallet(targetWallet);
    const isOwnerOfShared = Boolean(
      targetWallet && !targetWallet.isSharedFromOther && targetWallet.sharedWith && targetWallet.sharedWith.length > 0
    );
    const isIncome = difference > 0;

    // Permission, shared wallets only, BEFORE the limit check and
    // before any write (moved earlier than the old record-mode
    // code, which checked after setTransactions). Owners always
    // pass; guests (no uid) have no permission gate.
    if (sharedWalletFlag && user?.uid) {
      const adjPerms = getCollaboratorPermissions(targetWallet, user.email, user.uid);
      const mayWriteShared = isIncome ? adjPerms.canAddIncome : adjPerms.canAddExpense;
      if (!mayWriteShared) {
        showToast(pick('စာရင်းညှိ မှတ်တမ်း ထည့်သွင်းခွင့် သင့်တွင် မရှိပါ', 'You don\'t have permission to record this adjustment on the shared wallet', lang));
        return false;
      }
    }

    // [v7.5.60 S-45] A recorded reconcile creates 1 transaction — it
    // counts toward the plan limit like any other. Counting is a
    // count, not a sum: the line is excluded from totals but still
    // counts toward the Guest/Free calendar-month limit.
    if (!checkRollingLimitForAutoTx(1, targetWallet)) return false;

    // Local commit, Tier 1 (synchronous, no await): build the updated
    // wallet from the STORED wallet in `wallets` state (never from
    // computedWallets), absorb the difference into initialBalance,
    // and write the visible cat_reconcile line — then write BOTH
    // localStorage keys from closure values BEFORE the setters.
    // React 18 batches the setters; the localStorage writes make
    // the commit crash-safe. No updater-function writes, no await
    // between the two safeSetItem calls: this one synchronous block
    // is the atomicity mechanism. There is NO multi-document atomic
    // primitive in this write path (safeSetDoc is strictly
    // per-document; syncQueue.enqueue takes one entity/operation; a
    // raw writeBatch would bypass the quota guard, DELETE-WINS
    // guard, REST fallback and retry queue — do NOT use it). The
    // transfer handler is the established precedent. Tier 1 local
    // is strong (no interleave possible, including offline and
    // tab-kill); Tier 2 remote below is eventual and ordered
    // (wallet first). If only the wallet write lands, other devices
    // show the correct balance with the line missing until the
    // queued transaction lands; the reverse order would
    // double-count until the wallet write lands, and S-02 excludes
    // the line so that window is exactly the queue-retry window.
    // Cross-device simultaneity is NOT guaranteed: another device
    // can transiently show the pre-reconcile balance or the
    // correct balance without the line.
    const storedWallet = wallets.find((w) => w.id === walletId);
    if (!storedWallet) return false;
    const updatedW = {
      ...storedWallet,
      initialBalance: (storedWallet.initialBalance ?? 0) + difference,
      balance: actualBalance,
      updatedAt: Date.now(),
      version: (storedWallet.version || 0) + 1,
      lastEditedBy: user?.uid || 'guest',
    };
    const walletName = nameOf(targetWallet, lang);
    const absDiff = Math.abs(difference);
    // [v7.5.60 M-09] Reconcile adjustments ALWAYS use the dedicated
    // cat_reconcile category — never the first income/expense
    // category. isReconcileTransaction reads this primary category
    // only: a record whose note merely contains [စာရင်းညှိ] but
    // whose category is not cat_reconcile is NOT excluded.
    const newTx: Transaction = {
      id: `reconcile_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: isIncome ? 'income' : 'expense',
      amount: absDiff,
      category: 'cat_reconcile',
      // [v7.6.96] Direction stamp — see the wallet-edit site above:
      // surplus shows the sub_rec_surplus pill, deficit the
      // sub_rec_deficit pill. Totals exclusion reads the category
      // only, so this changes presentation alone.
      subCategoryId: isIncome ? 'sub_rec_surplus' : 'sub_rec_deficit',
      date: lineDate,
      note: note
        ? `[စာရင်းညှိ] ${note} (${walletName})`
        : isIncome
        ? `[စာရင်းညှိ] လက်ကျန်ငွေ ပိုငွေညှိချက် (${walletName})`
        : `[စာရင်းညှိ] လက်ကျန်ငွေ လိုငွေညှိချက် (${walletName})`,
      walletId: walletId,
      createdAt: Date.now(),
    };
    const nextWallets = wallets.map((w) => (w.id === walletId ? updatedW : w));
    safeSetItem('ngwe_wallets', JSON.stringify(nextWallets));
    const nextTransactions = [newTx, ...transactions];
    safeSetItem('ngwe_transactions', JSON.stringify(nextTransactions));
    setWallets(nextWallets);
    setTransactions(nextTransactions);

    // Remote, own docs (Tier 2, wallet FIRST): fire-and-forget via
    // the existing persistDoc wrapper (toasts cloudPendingMsg when
    // safeSetDoc returns false). Do NOT await, do NOT branch on the
    // result for the return value. No phantom personal doc for a
    // wallet the user doesn't own (same guard as before).
    if (user?.uid) {
      const targetUid = activeWorkspaceId || user.uid;
      if (!updatedW.isSharedFromOther) {
        persistDoc(doc(db, 'users', targetUid, 'wallets', walletId), {
          ...updatedW,
          userId: targetUid,
        }, { merge: true });
      }
      persistDoc(doc(db, 'users', targetUid, 'transactions', newTx.id), {
        ...newTx,
        userId: targetUid,
      }, { merge: true });
    }

    // Remote, shared (Tier 2, after own docs): syncSharedWalletToCloud
    // FIRST (fire-and-forget, as the old direct branch had no await;
    // its trailing recompute reads the subcollection before the line
    // lands and, with S-01 excluding the line, derives the correct
    // new balance from the new initialBalance), then the shared
    // transaction write. Only the owner syncs: a collaborator
    // calling syncSharedWalletToCloud would stamp ownership — NEVER
    // call it for isSharedFromOther wallets.
    // LIMITATION (not fixed in v7.6.73): a collaborator's reconcile
    // cannot move the shared doc's initialBalance (owner-only field
    // per Firestore rules; recomputeSharedWalletBalance returns
    // false for members). The collaborator's absorb lives ONLY in
    // their local wallet copy + personal-doc path (skipped for
    // shared-from-other wallets), while the line IS written to the
    // shared subcollection. Other members see the line (excluded
    // from totals) with the shared stored balance unchanged until
    // the owner reconciles or re-syncs. The owner's boot recompute
    // (reconcileOwnedSharedWallets) recomputes from the shared
    // doc's OWN initialBalance and does NOT absorb a collaborator's
    // reconcile either.
    if (sharedWalletFlag && targetWallet && user?.uid) {
      if (isOwnerOfShared) {
        syncSharedWalletToCloud(updatedW, user);
      }
      const sharedDocId = getSharedWalletDocId(targetWallet, user.uid);
      const saved = await saveSharedWalletTransaction(walletId, newTx, sharedDocId, user.uid);
      if (!saved) {
        showToast(cloudPendingMsg);
      } else if (isOwnerOfShared) {
        const recomputed = await recomputeSharedWalletBalance(sharedDocId);
        if (!recomputed) {
          showToast(cloudPendingMsg);
        }
      }
    }

    showToast(
      pick('ငွေစာရင်း လက်ကျန်ငွေကို အောင်မြင်စွာ ညှိပြီးပါပြီ ✓', 'Wallet balance reconciled successfully ✓', lang)
    );
    return true;
  };

  // [v7.5.56] Ownership transfer — owner only, new owner must be a
  // current member. Updates ownerUid/ownerEmail/ownerName on the shared
  // doc and on the local wallet. Returns true only when the transfer
  // actually landed.
  const handleTransferOwnership = async (wallet: Wallet, newOwnerEmail: string): Promise<boolean> => {
    const cleanEmail = newOwnerEmail.trim().toLowerCase();
    if (!user?.uid) {
      showToast(pick('Sign in ဝင်ပြီးမှ ပိုင်ဆိုင်မှု လွှဲပြောင်းနိုင်ပါသည်', 'Please sign in to transfer ownership', lang));
      return false;
    }
    if (wallet.isSharedFromOther || (wallet.ownerUid && wallet.ownerUid !== user.uid)) {
      showToast(pick('ပိုင်ရှင်သာ ပိုင်ဆိုင်မှု လွှဲပြောင်းနိုင်ပါသည်', 'Only the wallet owner can transfer ownership', lang));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      showToast(pick('မှန်ကန်သော Email လိပ်စာ ဖြစ်ရပါမည်', 'Please enter a valid email address', lang));
      return false;
    }
    const members = (wallet.sharedWith || []).map((e) => e.trim().toLowerCase());
    if (!members.includes(cleanEmail)) {
      showToast(pick('ပိုင်ဆိုင်မှု လွှဲပြောင်းမည့်သူသည် ဤ ပိုက်ဆံအိတ်၏ လက်ရှိ အဖွဲ့ဝင် ဖြစ်ရပါမည်', 'The new owner must be a current member of this wallet', lang));
      return false;
    }
    if (user.email && cleanEmail === user.email.trim().toLowerCase()) {
      showToast(pick('ကိုယ့်ကိုယ်ကို ပိုင်ဆိုင်မှု လွှဲပြောင်း၍ မရပါ', 'You cannot transfer ownership to yourself', lang));
      return false;
    }

    // [v7.5.60 S-47] The caller (WalletsView) confirms in its own modal
    // (email input + loss-of-rights note) before invoking this handler —
    // no window.confirm here.
    // ownerUid must be a Firebase UID for the rules' owner check to work
    // for the new owner, so resolve the member's UID from their email.
    // [v7.5.56] Primary source: the shared doc's memberUids map
    // (members self-register their uid on accept / on first subscribe).
    // Fallback: the users email query (usually denied for ordinary
    // owners by the list rule). Never write a half-transfer: if the UID
    // cannot be resolved, refuse honestly instead of leaving ownerUid
    // pointing at the old owner while ownerEmail names the new one.
    let newOwnerUid: string | null = null;
    try {
      const lookupDocId = getSharedWalletDocId(wallet, user.uid);
      const sSnap = await getDoc(doc(db, 'sharedWallets', lookupDocId));
      const m = sSnap.exists() ? (sSnap.data() as any)?.memberUids : null;
      if (m && typeof m[cleanEmail] === 'string' && m[cleanEmail]) {
        newOwnerUid = m[cleanEmail] as string;
      }
    } catch (err) {
      console.warn('[v7.5.56] ownership transfer memberUids lookup failed:', err);
    }
    if (!newOwnerUid) {
      try {
        const snap = await getDocs(query(collection(db, 'users'), where('email', '==', cleanEmail)));
        if (!snap.empty) {
          newOwnerUid = snap.docs[0].id;
        }
      } catch (err) {
        console.warn('[v7.5.56] ownership transfer UID lookup failed:', err);
      }
    }
    if (!newOwnerUid) {
      showToast(pick('ပိုင်ရှင်အသစ်၏ အကောင့်ကို ရှာမတွေ့ပါ — သူတို့ အက်ပ်ကို တစ်ခါ ဖွင့်ပြီး Sign in ဝင်ထားကြောင်း စစ်ဆေးပါ', 'Could not find the new owner\'s account — ask them to open the app and sign in first', lang));
      return false;
    }

    const sharedDocId = getSharedWalletDocId(wallet, user.uid);
    const newOwnerName = cleanEmail.split('@')[0];
    // The new owner stops being a collaborator — they are the owner now.
    const updatedSharedWith = (wallet.sharedWith || []).filter((e) => e.trim().toLowerCase() !== cleanEmail);
    const updatedPerms = { ...(wallet.collaboratorPermissions || {}) };
    for (const key of Object.keys(updatedPerms)) {
      if (key.trim().toLowerCase() === cleanEmail) delete updatedPerms[key];
    }
    const written = await safeSetDoc(doc(db, 'sharedWallets', sharedDocId), {
      ownerUid: newOwnerUid,
      ownerEmail: cleanEmail,
      ownerName: newOwnerName,
      sharedWith: updatedSharedWith,
      collaboratorPermissions: updatedPerms,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    if (written === false) {
      showToast(cloudPendingMsg);
      return false;
    }

    const updatedWallet: Wallet = {
      ...wallet,
      ownerUid: newOwnerUid,
      ownerEmail: cleanEmail,
      ownerName: newOwnerName,
      sharedWith: updatedSharedWith,
      collaboratorPermissions: updatedPerms,
      updatedAt: Date.now(),
      version: (wallet.version || 0) + 1,
      lastEditedBy: user.uid,
    };
    const nextWallets = wallets.map((w) => (w.id === wallet.id ? updatedWallet : w));
    setWallets(nextWallets);
    safeSetItem('ngwe_wallets', JSON.stringify(nextWallets));
    persistDoc(doc(db, 'users', user.uid, 'wallets', updatedWallet.id), {
      ...updatedWallet,
      userId: user.uid,
    }, { merge: true });

    showToast(pickTpl('ပိုင်ဆိုင်မှုကို {0} သို့ လွှဲပြောင်းပြီးပါပြီ ✓', 'Ownership transferred to {0} ✓', lang, cleanEmail));
    return true;
  };

  return {
    handleAddWallet,
    handleUpdateWallet,
    handleDeleteWallet,
    handleUpdateWalletBalance,
    handleTransferFunds,
    handleShareWallet,
    handleUnshareWallet,
    handleUpdateWalletPermissions,
    handleReconcileBalance,
    handleTransferOwnership,
  };
}
