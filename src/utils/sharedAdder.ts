// [v7.7.94] Who added a record in a SHARED wallet — one resolver for
// every surface (Records, detail, Dashboard day list, both calendar
// day lists, global search) so the same record never names a
// different person in two places.
//
// Root cause this fixes on the client side: the v7.5.56 chip in
// Records only rendered when `createdByName` was present (or the
// viewer was the creator), and the Postgres ledger never returned a
// creator NAME — only `created_by` (a uid). So another member's
// entries showed no name at all. The server now stores and returns
// `createdByName` (migration 013, deployed manually); until that
// deploy lands, this resolver still names everyone it can prove
// from data the client already holds, and says so honestly when it
// cannot:
//   1. a stored creator name (new entries, debts, Firestore-era rows,
//      the entry device's own local stamp);
//   2. the viewer themself ("ကိုယ်တိုင် / You");
//   3. the wallet owner, when the creator uid IS the owner uid and
//      the wallet carries the owner's name;
//   4. otherwise a neutral "ထည့်သူ မသိ / Adder unknown" — NEVER the
//      owner or the current user by default.
// A record with no creator stamp at all (legacy) shows nothing, and
// a wallet that is not shared shows nothing: own wallets keep their
// exact current layout.
import { DELETED_USER_LABEL } from '../data/accountDeletionPolicy';
import type { Wallet } from '../types';
import type { Lang } from './i18n';
import { pick } from './i18nText';

export interface AdderStamp {
  createdBy?: string;
  createdByName?: string;
}

/**
 * Shared for adder-display purposes. Wider than `isSharedWallet` on
 * purpose: the Postgres /ledger/state wallet the OWNER receives
 * carries `sharedDocId` but no `sharedWith` list, so the owner of a
 * shared wallet failed the old check and never saw any creator chip
 * on their own shared wallet. `sharedDocId` means a shared workspace
 * exists for this wallet. Display-only — permissions and scope keep
 * using `isSharedWallet` exactly as before.
 */
export function isSharedForAdder(wallet: Wallet | undefined | null): boolean {
  return (
    !!wallet &&
    (!!wallet.isSharedFromOther ||
      !!(wallet.sharedWith && wallet.sharedWith.length > 0) ||
      !!(wallet.sharedDocId && wallet.sharedDocId.trim()))
  );
}

/** A stored name that is really an email shows only its local part —
 *  members see who added it, nobody's full address rides on a row. */
function cleanName(raw: string | undefined | null): string {
  const name = (raw || '').trim();
  if (!name) return '';
  return /^[^\s@]+@[^\s@]+$/.test(name) ? name.split('@')[0] : name;
}

export function sharedAdderLabel(
  record: AdderStamp | undefined | null,
  wallet: Wallet | undefined | null,
  lang: Lang,
  viewerUid?: string | null,
): string | null {
  if (!record || !isSharedForAdder(wallet)) return null;
  const createdBy = (record.createdBy || '').trim();
  if (
    createdBy &&
    Array.isArray(wallet?.deletedMemberUids) &&
    wallet.deletedMemberUids.includes(createdBy)
  ) {
    return lang === 'my' ? DELETED_USER_LABEL.my : DELETED_USER_LABEL.en;
  }
  const stored = cleanName(record.createdByName);
  if (stored) return stored;
  if (!createdBy) return null; // legacy row, no stamp: show nothing
  if (viewerUid && createdBy === viewerUid) return pick('ကိုယ်တိုင်', 'You', lang);
  const ownerName = cleanName(wallet?.ownerName);
  if (
    wallet?.ownerUid &&
    createdBy === wallet.ownerUid &&
    ownerName &&
    ownerName.toLowerCase() !== 'partner'
  ) {
    return ownerName;
  }
  return pick('ထည့်သူ မသိ', 'Adder unknown', lang);
}
