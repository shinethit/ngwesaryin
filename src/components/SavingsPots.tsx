import React, { useEffect, useRef, useState } from 'react';
import { PictorialImg } from './PictorialImg';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  isUserDocWritePending,
  isUserDocWriteFailed,
  subscribeUserDocWriteState,
  writeUserDocFields,
} from '../lib/userDocSync';
import { decidePotsSnapshot } from '../utils/userDocSync';
import { useAuth } from '../context/AuthContext';
import { safeGetItem, safeSetItem } from '../utils/storage';
import {
  SAVINGS_POTS_STORAGE_KEY,
  SAVINGS_POTS_CLOUD_FIELD,
  SAVINGS_POTS_CHANGED_EVENT,
  SavingsPot,
  SavingsPotContribution,
  SavingsPotValidationError,
  buildPotTransferTransaction,
  getPotProgress,
  getSavedAmount,
  newSavingsPotContributionId,
  newSavingsPotId,
  sanitizeSavingsPots,
  summarizeActivePots,
  todayLocalDateString,
  validateSavingsPotEntry,
  validateSavingsPotInput,
} from '../utils/savingsPots';
import type { Category, Transaction, Wallet } from '../types';
import { formatMMK, formatLakhs } from '../utils/formatters';
import { parseMyanmarNumber } from '../utils/myanmarDigits';
import { PiggyBank, Plus, Pencil, Trash2, Archive, ChevronDown, ChevronUp, X, CheckCircle2 } from 'lucide-react';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import { apiFetchLedgerState } from '../lib/postgresApiClient';
import { usePgCloud } from '../lib/postgresSyncBridge';
import type { Lang } from '../utils/i18n';
import { nameOf, pick, pickTpl } from '../utils/i18nText';

interface SavingsPotsProps {
  lang: Lang;
  // [v7.6.13] Wallet-transfer wiring (ALL optional): when the
  // caller passes the same wallet list the record-entry form uses plus
  // the creation callback, an entry form gains a wallet picker —
  // picking a wallet ALSO creates the matching real transaction
  // through the existing creation path. When any of the three is
  // missing, the picker is hidden and entries stay exactly as in
  // v7.6.09 (tracking-only). The component itself never writes a
  // transaction or a wallet: creation happens only inside the
  // callback, which returns the created transaction's id (or null
  // when the creation was blocked, in which case the entry is not
  // saved at all).
  wallets?: Wallet[];
  categories?: Category[];
  onCreatePotTransfer?: (tx: Omit<Transaction, 'id' | 'createdAt'>) => string | null;
}

// [v7.6.09] Named savings pots — tracking ONLY by default. Pots are
// open to everyone on local data: unlike MonthlySavingsTarget there
// is NO lock here, because a pot with no wallet picked never
// touches real money — it only records progress toward a named
// goal. [v7.6.13] Picking a wallet on an entry is the one exception:
// the entry ALSO creates a real transaction (see the props above),
// so that wallet's balance really changes. Persistence mirrors
// MonthlySavingsTarget: local storage for everyone + the `savingsPots`
// field on the user document (merge:true) for signed-in users. No
// rules change is needed (see savingsPots.ts).

function loadLocalPots(): SavingsPot[] {
  try {
    const raw = safeGetItem(SAVINGS_POTS_STORAGE_KEY);
    if (raw === null) return [];
    return sanitizeSavingsPots(JSON.parse(raw));
  } catch {
    return [];
  }
}

export const SavingsPots: React.FC<SavingsPotsProps> = ({ lang, wallets, categories, onCreatePotTransfer }) => {
  const { user } = useAuth();
  // [v7.6.13] The wallet picker exists only when the caller wired
  // all three transfer props; otherwise this section is exactly
  // the v7.6.09 tracking-only UI.
  const canTransfer = wallets !== undefined && wallets.length > 0 && onCreatePotTransfer !== undefined;
  const [pots, setPots] = useState<SavingsPot[]>(loadLocalPots);
  // [v7.6.64] Heading explanation behind an info icon.
  const savingsPotsInfo = useHeadingInfo();
  const [cloudState, setCloudState] = useState<'local' | 'loading' | 'synced' | 'error'>('local');
  // [v7.6.101] Echo guard: canonical JSON + time of this device's last
  // pots write. A snapshot equal to it is our own echo; a differing
  // snapshot while that write is still queued must not clobber it; a
  // differing snapshot after it confirms is a remote change to adopt.
  const lastWrittenRef = useRef<{ json: string; at: number } | null>(null);
  const migrationDoneRef = useRef(false);
  const firstSnapshotRef = useRef(false);

  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createTarget, setCreateTarget] = useState('');
  const [createError, setCreateError] = useState<SavingsPotValidationError | null>(null);

  const [editingPotId, setEditingPotId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [editError, setEditError] = useState<SavingsPotValidationError | null>(null);

  const [entryPotId, setEntryPotId] = useState<string | null>(null);
  const [entryType, setEntryType] = useState<'in' | 'out'>('in');
  const [entryAmount, setEntryAmount] = useState('');
  const [entryNote, setEntryNote] = useState('');
  const [entryDate, setEntryDate] = useState(todayLocalDateString());
  // [v7.6.13] '' = no wallet picked = tracking-only entry, exactly
  // as in v7.6.09. A picked wallet id ALSO creates the transaction.
  const [entryWalletId, setEntryWalletId] = useState('');
  const [entryError, setEntryError] = useState<SavingsPotValidationError | null>(null);

  const walletNameFor = (walletId: string): string | undefined => {
    const w = wallets?.find((x) => x.id === walletId);
    if (!w) return undefined;
    return nameOf(w, lang);
  };

  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});
  const [showArchived, setShowArchived] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const errorText = (code: SavingsPotValidationError): string => {
    if (code === 'name-required') return pick('အိုးအမည်ကို ရိုက်ထည့်ပါ', 'Enter a pot name', lang);
    if (code === 'target-invalid') return pick('ပန်းတိုင်ပမာဏသည် ၀ ထက် ကြီးရပါမည်', 'Target must be greater than 0', lang);
    if (code === 'amount-invalid') return pick('ပမာဏသည် ၀ ထက် ကြီးရပါမည်', 'Amount must be greater than 0', lang);
    if (code === 'transfer-failed') return pick('ပိုက်ဆံအိတ်မှတ်တမ်း ထည့်သွင်း၍ မရပါ — ထပ်ကြိုးစားပါ', 'Could not record the wallet transaction — please try again', lang);
    return pick('စုပြီးသားထက် ပိုထုတ်၍ မရပါ', 'Cannot withdraw more than the saved amount', lang);
  };

  const persist = (next: SavingsPot[]) => {
    setPots(next);
    safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify(next));
    if (user) {
      // [v7.6.101] Queued durable write — including before the first
      // snapshot arrives (a delete tapped that early used to be
      // local-only and then overwritten). The queue persists across
      // restarts and retries with bounded backoff; failure surfaces
      // in the sync state below and the SyncStatusDrawer, never a
      // swallowed catch. Guest: local-only, unchanged.
      lastWrittenRef.current = { json: JSON.stringify(next), at: Date.now() };
      writeUserDocFields(user.uid, 'savingsPots', { [SAVINGS_POTS_CLOUD_FIELD]: next });
    }
  };

  // [v7.6.101] Cloud sync: the cloud array is the single truth.
  // onSnapshot adopts every remote create/edit/contribute/archive/
  // delete (the old one-shot getDoc + local-wins rule made cross-
  // device changes invisible and let the next local write resurrect
  // a deleted pot). Migration upload only when the cloud field is
  // ABSENT and local is non-empty — an existing cloud array is never
  // overwritten by a stale local list. Guest: unchanged local-only.
  useEffect(() => {
    if (!user) {
      setCloudState('local');
      return;
    }
    const uid = user.uid;
    migrationDoneRef.current = false;
    lastWrittenRef.current = null; // [v7.6.101 R3] echo guard is per-account
    firstSnapshotRef.current = false;
    setCloudState('loading');
    if (usePgCloud()) {
      let cancelled = false;
      const applyPgPots = (rawPots: unknown) => {
        if (cancelled) return;
        firstSnapshotRef.current = true;
        const decision = decidePotsSnapshot({
          cloudValue: rawPots,
          localPots: loadLocalPots(),
          lastWrittenJson: lastWrittenRef.current?.json ?? null,
          ownWritePending: isUserDocWritePending(uid, 'savingsPots'),
          migrationDone: migrationDoneRef.current,
        });
        if (decision.action === 'adopt') {
          setPots(decision.pots);
          safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify(decision.pots));
          try {
            window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT));
          } catch {}
        } else if (decision.action === 'migrate') {
          migrationDoneRef.current = true;
          lastWrittenRef.current = { json: JSON.stringify(decision.pots), at: Date.now() };
          writeUserDocFields(uid, 'savingsPots', {
            [SAVINGS_POTS_CLOUD_FIELD]: decision.pots,
          });
        } else if (decision.reason === 'malformed') {
          setCloudState('error');
          return;
        }
        if (isUserDocWriteFailed(uid, 'savingsPots')) setCloudState('error');
        else if (!isUserDocWritePending(uid, 'savingsPots')) setCloudState('synced');
      };
      const onHydrated = (e: Event) => applyPgPots((e as CustomEvent<unknown>).detail);
      window.addEventListener('ngwe:pg-savings-hydrated', onHydrated);
      apiFetchLedgerState(uid)
        .then((res) => applyPgPots(res.savingsPots))
        .catch(() => {
          if (!cancelled) setCloudState('error');
        });
      return () => {
        cancelled = true;
        window.removeEventListener('ngwe:pg-savings-hydrated', onHydrated);
      };
    }
    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      { includeMetadataChanges: true },
      (snap) => {
        firstSnapshotRef.current = true;
        const data = snap.exists() ? (snap.data() as Record<string, unknown>) : {};
        const decision = decidePotsSnapshot({
          cloudValue: data[SAVINGS_POTS_CLOUD_FIELD],
          localPots: loadLocalPots(),
          lastWrittenJson: lastWrittenRef.current?.json ?? null,
          ownWritePending: isUserDocWritePending(uid, 'savingsPots'),
          migrationDone: migrationDoneRef.current,
        });
        if (decision.action === 'adopt') {
          setPots(decision.pots);
          safeSetItem(SAVINGS_POTS_STORAGE_KEY, JSON.stringify(decision.pots));
          // Analytics savings card + any other local reader follows.
          try {
            window.dispatchEvent(new CustomEvent(SAVINGS_POTS_CHANGED_EVENT));
          } catch {
            /* ignore */
          }
        } else if (decision.action === 'migrate') {
          migrationDoneRef.current = true;
          lastWrittenRef.current = { json: JSON.stringify(decision.pots), at: Date.now() };
          writeUserDocFields(uid, 'savingsPots', {
            [SAVINGS_POTS_CLOUD_FIELD]: decision.pots,
          });
        } else if (decision.reason === 'malformed') {
          setCloudState('error');
          return;
        }
        // [v7.6.101 R1] A dead-lettered write stays 'error' — a
        // later snapshot adopting cloud truth must not repaint it
        // as a false 'synced'.
        if (isUserDocWriteFailed(uid, 'savingsPots')) setCloudState('error');
        else if (!isUserDocWritePending(uid, 'savingsPots')) setCloudState('synced');
      },
      () => {
        setCloudState('error');
      },
    );
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // [v7.6.101] Honest write state from the queue: pending shows as
  // syncing, a dead-lettered write shows as error — never a false
  // "synced" while the delete has not reached the cloud.
  useEffect(() => {
    if (!user) return;
    return subscribeUserDocWriteState(user.uid, 'savingsPots', (state) => {
      if (state === 'failed') setCloudState('error');
      else if (state === 'pending') setCloudState('loading');
      else if (firstSnapshotRef.current) setCloudState('synced');
    });
  }, [user]);

  // [v7.6.89] A wallet-side send-to-pot (App) writes the same stored
  // list outside this component — re-read it so the shown balances
  // follow without a reload. persist() itself never fires the
  // event, so this cannot loop.
  useEffect(() => {
    const reload = () => setPots(loadLocalPots());
    window.addEventListener(SAVINGS_POTS_CHANGED_EVENT, reload);
    return () => window.removeEventListener(SAVINGS_POTS_CHANGED_EVENT, reload);
  }, []);

  const handleCreate = () => {
    const target = parseMyanmarNumber(createTarget);
    const err = validateSavingsPotInput(createName, target);
    if (err) {
      setCreateError(err);
      return;
    }
    const pot: SavingsPot = {
      id: newSavingsPotId(),
      name: createName.trim(),
      targetAmount: target,
      createdAt: Date.now(),
      contributions: [],
    };
    persist([pot, ...pots]);
    setCreateName('');
    setCreateTarget('');
    setCreateError(null);
    setShowCreate(false);
  };

  const openEdit = (pot: SavingsPot) => {
    setEditingPotId(pot.id);
    setEditName(pot.name);
    setEditTarget(String(pot.targetAmount));
    setEditError(null);
    setEntryPotId(null);
  };

  const handleSaveEdit = (pot: SavingsPot) => {
    const target = parseMyanmarNumber(editTarget);
    const err = validateSavingsPotInput(editName, target);
    if (err) {
      setEditError(err);
      return;
    }
    persist(pots.map((p) => (p.id === pot.id ? { ...p, name: editName.trim(), targetAmount: target } : p)));
    setEditingPotId(null);
    setEditError(null);
  };

  const openEntry = (pot: SavingsPot, type: 'in' | 'out') => {
    setEntryPotId(pot.id);
    setEntryType(type);
    setEntryAmount('');
    setEntryNote('');
    setEntryDate(todayLocalDateString());
    setEntryWalletId('');
    setEntryError(null);
    setEditingPotId(null);
  };

  const handleSaveEntry = (pot: SavingsPot) => {
    const amount = parseMyanmarNumber(entryAmount);
    const err = validateSavingsPotEntry(amount, entryType, getSavedAmount(pot));
    if (err) {
      setEntryError(err);
      return;
    }
    const entryDateValue = entryDate !== '' ? entryDate : todayLocalDateString();
    // [v7.6.13] Wallet picked → create the real transaction FIRST,
    // through the existing creation path (the callback). A blocked
    // creation returns null: the pot entry is NOT saved, so the pot
    // can never claim money that never moved. The transaction id
    // links the two records; deleting the pot later never deletes
    // the transaction. No wallet picked → the v7.6.09 entry below,
    // unchanged.
    let linkedWalletId: string | undefined;
    let linkedTransactionId: string | undefined;
    if (canTransfer && entryWalletId !== '' && onCreatePotTransfer) {
      const createdId = onCreatePotTransfer(
        buildPotTransferTransaction({
          potId: pot.id,
          potName: pot.name,
          entryType,
          amount,
          walletId: entryWalletId,
          date: entryDateValue,
          note: entryNote,
          categories: categories ?? [],
        }),
      );
      if (!createdId) {
        setEntryError('transfer-failed');
        return;
      }
      linkedWalletId = entryWalletId;
      linkedTransactionId = createdId;
    }
    const contribution: SavingsPotContribution = {
      id: newSavingsPotContributionId(),
      amount,
      type: entryType,
      ...(entryNote.trim() !== '' ? { note: entryNote.trim() } : {}),
      date: entryDateValue,
    };
    if (linkedWalletId !== undefined && linkedTransactionId !== undefined) {
      contribution.walletId = linkedWalletId;
      contribution.transactionId = linkedTransactionId;
    }
    persist(
      pots.map((p) =>
        p.id === pot.id ? { ...p, contributions: [...p.contributions, contribution] } : p,
      ),
    );
    setEntryPotId(null);
    setEntryError(null);
  };

  const handleArchiveToggle = (pot: SavingsPot) => {
    persist(
      pots.map((p) => {
        if (p.id !== pot.id) return p;
        const next = { ...p };
        if (next.archived === true) delete next.archived;
        else next.archived = true;
        return next;
      }),
    );
  };

  const handleDelete = (pot: SavingsPot) => {
    setConfirmState({
      title: pick('စုငွေအိုးကို ဖျက်မည်လား။', 'Delete this savings pot?', lang),
      message:
        pickTpl('"{0}" အိုးနှင့် ၎င်း၏ ထည့်သွင်း/ထုတ်ယူမှတ်တမ်းများ အားလုံးကို ဖျက်ပစ်မည် — ပိုက်ဆံအိတ်လက်ကျန်ကို မထိပါ။', 'The "{0}" pot and all of its contribution history will be deleted — wallet balances are untouched.', lang, pot.name),
      confirmLabel: pick('ဖျက်မည်', 'Delete', lang),
      onConfirm: () => persist(pots.filter((p) => p.id !== pot.id)),
    });
  };

  const activePots = pots.filter((p) => p.archived !== true);
  const archivedPots = pots.filter((p) => p.archived === true);
  const summary = summarizeActivePots(pots);

  const renderPotCard = (pot: SavingsPot) => {
    const progress = getPotProgress(pot);
    const isEditing = editingPotId === pot.id;
    const isEntering = entryPotId === pot.id;
    const historyOpen = expandedHistory[pot.id] === true;
    return (
      <div key={pot.id} data-pot-id={pot.id} data-pot-name={pot.name} className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="font-bold text-sm text-slate-900 truncate">{pot.name}</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {pick('ပန်းတိုင်', 'Target', lang)}: <span title={formatMMK(pot.targetAmount)}>{formatLakhs(pot.targetAmount, lang)}</span>
              {' · '}
              {pick('စုပြီးသား', 'Saved', lang)}: <span title={formatMMK(progress.saved)}>{formatLakhs(progress.saved, lang)}</span>
            </p>
          </div>
          {progress.complete && (
            <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {pick('ပြည့်စုံပြီ', 'Complete', lang)}
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {pick('လိုသေးသည်', 'Remaining', lang)}: <span className="font-bold text-slate-800" title={formatMMK(progress.remaining)}>{formatLakhs(progress.remaining, lang)}</span>
            </span>
            <span className="font-bold text-slate-900">
              {progress.clampedPercent}%{' '}
              <span className="text-[11px] font-normal text-slate-500" title={`${formatMMK(progress.saved)} / ${formatMMK(pot.targetAmount)}`}>
                ({formatLakhs(progress.saved, lang)} / {formatLakhs(pot.targetAmount, lang)})
              </span>
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              style={{ width: `${progress.clampedPercent}%` }}
            />
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">{pick('အိုးအမည်', 'Pot name', lang)}</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">{pick('ပန်းတိုင်ပမာဏ (MMK)', 'Target amount (MMK)', lang)}</label>
              <input
                type="text"
                inputMode="decimal"
                value={editTarget}
                onChange={(e) => setEditTarget(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
              />
            </div>
            {editError && <p className="text-xs font-semibold text-rose-700">{errorText(editError)}</p>}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingPotId(null)}
                className="min-h-11 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 border border-slate-300 cursor-pointer"
              >
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button
                type="button"
                onClick={() => handleSaveEdit(pot)}
                className="min-h-11 px-4 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 cursor-pointer"
              >
                {pick('သိမ်းမည်', 'Save', lang)}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-pot-action="add"
              onClick={() => openEntry(pot, 'in')}
              className="min-h-11 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 cursor-pointer"
            >
              {pick('ထည့်မည်', 'Add', lang)}
            </button>
            <button
              type="button"
              data-pot-action="withdraw"
              onClick={() => openEntry(pot, 'out')}
              className="min-h-11 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 cursor-pointer"
            >
              {pick('ထုတ်မည်', 'Withdraw', lang)}
            </button>
            <button
              type="button"
              data-pot-action="edit"
              onClick={() => openEdit(pot)}
              className="min-h-11 inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              {pick('ပြင်မည်', 'Edit', lang)}
            </button>
            <button
              type="button"
              data-pot-action="archive"
              onClick={() => handleArchiveToggle(pot)}
              className="min-h-11 inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              {pot.archived === true ? (pick('ပြန်ဖော်မည်', 'Restore', lang)) : (pick('သိမ်းထားမည်', 'Archive', lang))}
            </button>
            <button
              type="button"
              data-pot-action="delete"
              onClick={() => handleDelete(pot)}
              className="min-h-11 inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {pick('ဖျက်မည်', 'Delete', lang)}
            </button>
          </div>
        )}

        {isEntering && (
          <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 self-start text-xs font-bold w-fit">
              <button
                type="button"
                onClick={() => setEntryType('in')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${entryType === 'in' ? 'bg-amber-700 text-white' : 'text-slate-500'}`}
              >
                {pick('ထည့်မည်', 'Add', lang)}
              </button>
              <button
                type="button"
                onClick={() => setEntryType('out')}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${entryType === 'out' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
              >
                {pick('ထုတ်မည်', 'Withdraw', lang)}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5 min-w-0">
                <label className="text-xs font-semibold text-slate-600">{pick('ပမာဏ (MMK)', 'Amount (MMK)', lang)}</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  placeholder="0"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div className="space-y-1.5 min-w-0">
                <label className="text-xs font-semibold text-slate-600">{pick('ရက်စွဲ', 'Date', lang)}</label>
                <input
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="w-full min-w-0 bg-white border border-slate-300 rounded-xl px-2 py-2 text-[13px] font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">{pick('မှတ်ချက် (မထည့်လည်းရ)', 'Note (optional)', lang)}</label>
              <input
                type="text"
                value={entryNote}
                onChange={(e) => setEntryNote(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-violet-500"
              />
            </div>
            {canTransfer && (
              <div className="space-y-1.5" data-pot-entry-mode={entryWalletId !== '' ? 'transfer' : 'tracking'}>
                {/* [v7.6.89] The choice is explicit BEFORE save: the
                    DEFAULT stays tracking-only (no wallet, ''), and
                    picking the transfer mode selects the first wallet
                    at once — a transfer choice can never silently
                    fall back to tracking-only at save time. */}
                <label className="text-xs font-semibold text-slate-600">{pick('ငွေအရင်းအမြစ်', 'Money source', lang)}</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-pot-mode="tracking"
                    onClick={() => setEntryWalletId('')}
                    className={`min-h-11 px-2 py-2 rounded-xl text-xs font-bold border cursor-pointer ${entryWalletId === '' ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-600 border-slate-300'}`}
                  >
                    {pick('ခြေရာခံခြင်းသာ (ပိုက်ဆံအိတ် မထိပါ)', 'Tracking only (no wallet)', lang)}
                  </button>
                  <button
                    type="button"
                    data-pot-mode="transfer"
                    onClick={() => setEntryWalletId(wallets?.[0]?.id || '')}
                    className={`min-h-11 px-2 py-2 rounded-xl text-xs font-bold border cursor-pointer ${entryWalletId !== '' ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-slate-600 border-slate-300'}`}
                  >
                    {pick('ပိုက်ဆံအိတ်မှ လွှဲမည်', 'Send from a wallet', lang)}
                  </button>
                </div>
                {entryWalletId !== '' && (
                  <>
                    <label className="text-xs font-semibold text-slate-600">{pick('ပိုက်ဆံအိတ်', 'Wallet', lang)}</label>
                    <select
                      data-pot-wallet-select
                      value={entryWalletId}
                      onChange={(e) => setEntryWalletId(e.target.value)}
                      className="w-full min-h-11 bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
                    >
                      {wallets?.map((w) => (
                        <option key={w.id} value={w.id}>
                          {nameOf(w, lang)}
                        </option>
                      ))}
                    </select>
                    <p data-pot-transfer-notice className="text-xs font-semibold text-amber-700">
                      {entryType === 'in'
                        ? (pick('ပိုက်ဆံအိတ်ထဲက တကယ် လျော့မည်', 'The wallet balance will really decrease.', lang))
                        : (pick('ပိုက်ဆံအိတ်ထဲ တကယ် တိုးမည်', 'The wallet balance will really increase.', lang))}
                    </p>
                  </>
                )}
              </div>
            )}
            {entryError && <p className="text-xs font-semibold text-rose-700">{errorText(entryError)}</p>}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEntryPotId(null)}
                className="min-h-11 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 border border-slate-300 cursor-pointer"
              >
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button
                type="button"
                onClick={() => handleSaveEntry(pot)}
                className="min-h-11 px-4 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 cursor-pointer"
              >
                {pick('သိမ်းမည်', 'Save', lang)}
              </button>
            </div>
          </div>
        )}

        <div>
          <button
            type="button"
            data-pot-action="history"
            onClick={() => setExpandedHistory((prev) => ({ ...prev, [pot.id]: !historyOpen }))}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer min-h-11 px-1"
          >
            {historyOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {pickTpl('မှတ်တမ်း ({0})', 'History ({0})', lang, pot.contributions.length)}
          </button>
          {historyOpen && (
            <div className="mt-1 space-y-1.5">
              {pot.contributions.length === 0 ? (
                <p className="text-xs text-slate-400 py-1">{pick('မှတ်တမ်း မရှိသေးပါ', 'No entries yet', lang)}</p>
              ) : (
                [...pot.contributions].reverse().map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                    <div className="min-w-0">
                      <span className="text-slate-500">{c.date}</span>
                      {c.note && <span className="text-slate-700 truncate"> · {c.note}</span>}
                      {c.walletId && walletNameFor(c.walletId) && (
                        <span data-pot-entry-wallet className="text-slate-500"> · {walletNameFor(c.walletId)}</span>
                      )}
                    </div>
                    <span
                      className={`font-bold shrink-0 ${c.type === 'in' ? 'text-emerald-600' : 'text-rose-700'}`}
                      title={formatMMK(c.amount)}
                    >
                      {c.type === 'in' ? '+' : '−'}
                      {formatLakhs(c.amount, lang)}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="savings-pots-section" className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
            <PiggyBank className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="font-bold text-sm text-slate-900">{pick('စုငွေအိုး', 'Savings Pots', lang)}</h3>
              {/* [v7.6.64] Heading explanation behind an info icon. */}
              <HeadingInfoButton info={savingsPotsInfo} lang={lang} />
            </div>
            {savingsPotsInfo.open && (
            <p className="text-[11px] text-slate-500 leading-snug">
              {pick('ပိုက်ဆံအိတ် မရွေးလျှင် တိုးတက်မှုကို ခြေရာခံခြင်းသာ ဖြစ်ပြီး ပိုက်ဆံအိတ် လက်ကျန် မပြောင်းပါ — ပိုက်ဆံအိတ် ရွေးလျှင် ထိုပိုက်ဆံအိတ်ထဲက ငွေ တကယ် အိုးထဲ ရောက်သွားသည်', 'With no wallet picked, pots only track progress and wallet balances do not change — pick a wallet and the money really moves out of that wallet into the pot.', lang)}
            </p>
            )}
          </div>
        </div>
        <button
          type="button"
          id="savings-pot-create-btn"
          onClick={() => {
            setShowCreate((v) => !v);
            setCreateError(null);
          }}
          className="shrink-0 min-h-11 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {pick('အိုးအသစ် ဖန်တီးမည်', 'New pot', lang)}
        </button>
      </div>

      {pots.length > 0 && (
        <p className="text-xs text-slate-600">
          {pickTpl('အိုး {0} ခု · စုပြီးသား {2} / ပန်းတိုင် {3}', '{0} pot{1} · saved {2} / target {3}', lang, summary.potCount, summary.potCount === 1 ? '' : 's', formatLakhs(summary.totalSaved, lang), formatLakhs(summary.totalTarget, lang))}
        </p>
      )}

      {showCreate && (
        <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-white p-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">{pick('အိုးအမည်', 'Pot name', lang)}</label>
            <input
              type="text"
              id="savings-pot-name-input"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder={pick('ဥပမာ — ဆိုင်ကယ် အသစ်', 'e.g. New motorbike', lang)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">{pick('ပန်းတိုင်ပမာဏ (MMK)', 'Target amount (MMK)', lang)}</label>
            <input
              type="text"
              id="savings-pot-target-input"
              inputMode="decimal"
              value={createTarget}
              onChange={(e) => setCreateTarget(e.target.value)}
              placeholder="0"
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
            />
          </div>
          {createError && <p className="text-xs font-semibold text-rose-700">{errorText(createError)}</p>}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="min-h-11 px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 border border-slate-300 cursor-pointer"
            >
              {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
            </button>
            <button
              type="button"
              id="savings-pot-save-btn"
              onClick={handleCreate}
              className="min-h-11 px-4 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 cursor-pointer"
            >
              {pick('ဖန်တီးမည်', 'Create pot', lang)}
            </button>
          </div>
        </div>
      )}

      {activePots.length === 0 && archivedPots.length === 0 ? (
        <div className="py-2 text-center">
          {/* [Motion Phase B] Owl-family piggy-bank mascot. Decorative. */}
          <PictorialImg
            src="/mascots/owls.png"
            alt=""
            aria-hidden="true"
            className="mx-auto w-14 h-14 object-contain"
            loading="lazy"
          />
          <p className="text-xs text-slate-500">
            {pick('စုငွေအိုး မရှိသေးပါ — အိုးအသစ် ဖန်တီးပြီး ပန်းတိုင်ထားစုပါ', 'No savings pots yet — create a pot and start saving toward a goal.', lang)}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-2.5 items-start">{activePots.map(renderPotCard)}</div>
      )}

      {archivedPots.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer min-h-11 px-1"
          >
            {showArchived ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {pickTpl('သိမ်းထားသော အိုးများ ({0})', 'Archived pots ({0})', lang, archivedPots.length)}
          </button>
          {showArchived && <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-2.5 items-start opacity-90">{archivedPots.map(renderPotCard)}</div>}
        </div>
      )}

      <div className="text-[10px] font-semibold text-slate-400 pt-0.5">
        {cloudState === 'synced'
          ? (pick('☁️ Cloud Sync ပြုလုပ် — စက်တိုင်း တူညီမည်', '☁️ Cloud synced — same on every device', lang))
          : cloudState === 'loading'
          ? (pick('☁️ Cloud နှင့် ချိတ်ဆက်နေသည်...', '☁️ Syncing with cloud...', lang))
          : cloudState === 'error'
          ? (pick('⚠️ Cloud နှင့် ချိတ်ဆက်၍ မရပါ — ဒီစက်မှာသာ သက်ရောက်သည်', '⚠️ Cloud unreachable — applies on this device only', lang))
          : (pick('📱 ဒီစက်မှာသာ သက်ရောက်သည်', '📱 Applies on this device only', lang))}
      </div>

      {/* App-styled delete confirm (same pattern as DebtsView). */}
      {confirmState && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900">{confirmState.title}</h3>
            <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{confirmState.message}</p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold text-sm cursor-pointer"
              >
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmState.onConfirm;
                  setConfirmState(null);
                  action();
                }}
                className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-sm cursor-pointer"
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
