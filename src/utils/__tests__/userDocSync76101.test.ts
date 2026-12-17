// [v7.6.101] Savings-pots + scalar-card sync fix: cloud-truth
// listener adoption, echo/pending guard, absent-only migration,
// queued root-document writes. Pure-decision tests + source pins
// (house pattern — components have no test renderer; the two-client
// behaviour matrix is proven by the builder harness, and the real
// two-phone matrix stays ဖုန်းစစ်ဆေးမှု လိုအပ်).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  decidePotsSnapshot,
  decideScalarSnapshot,
  isUserDocEntityType,
  mergeUserDocQueueData,
  parseBoolean,
  parseNonNegativeNumber,
  USER_DOC_ENTITY_TYPES,
} from '../userDocSync';
import type { SavingsPot } from '../savingsPots';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const POTS_SRC = read('../../components/SavingsPots.tsx');
const MONTHLY_SRC = read('../../components/MonthlySavingsTarget.tsx');
const DAILY_SRC = read('../../components/DailySpendingLimitCard.tsx');
const APP_SRC = read('../../App.tsx');
const ANALYTICS_SRC = read('../../components/AnalyticsView.tsx');
const LISTENERS_SRC = read('../../hooks/useCloudListeners.ts');
const QUEUE_SRC = read('../../lib/syncQueue.ts');
const TRANSPORT_SRC = read('../../lib/syncTransport.ts');
const HELPER_SRC = read('../../lib/userDocSync.ts');

function mkPot(id: string, extra: Partial<SavingsPot> = {}): SavingsPot {
  return {
    id,
    name: id,
    targetAmount: 100000,
    createdAt: 1700000000000,
    contributions: [],
    ...extra,
  };
}

const base = {
  localPots: [] as SavingsPot[],
  lastWrittenJson: null as string | null,
  ownWritePending: false,
  migrationDone: false,
};

describe('decidePotsSnapshot — cloud array is truth', () => {
  it('adopts a remote delete even when a local list exists (the reported bug)', () => {
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: [mkPot('pot_B')],
      localPots: [mkPot('pot_A'), mkPot('pot_B')],
    });
    expect(d.action).toBe('adopt');
    if (d.action === 'adopt') expect(d.pots.map((p) => p.id)).toEqual(['pot_B']);
  });

  it('adopts remote create / edit / contribute / archive', () => {
    const remote = [
      mkPot('pot_A', {
        name: 'renamed',
        archived: true,
        contributions: [{ id: 'c1', amount: 5000, type: 'in', date: '2026-12-13' }],
      }),
      mkPot('pot_C'),
    ];
    const d = decidePotsSnapshot({ ...base, cloudValue: remote, localPots: [mkPot('pot_A')] });
    expect(d.action).toBe('adopt');
    if (d.action === 'adopt') {
      expect(d.pots.map((p) => p.id)).toEqual(['pot_A', 'pot_C']);
      expect(d.pots[0].name).toBe('renamed');
      expect(d.pots[0].archived).toBe(true);
      expect(d.pots[0].contributions).toHaveLength(1);
    }
  });

  it('adopts an empty cloud array (last pot deleted elsewhere)', () => {
    const d = decidePotsSnapshot({ ...base, cloudValue: [], localPots: [mkPot('pot_A')] });
    expect(d).toEqual({ action: 'adopt', pots: [] });
  });

  it('sanitizes malformed entries inside a cloud array', () => {
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: [mkPot('pot_A'), { id: 42 }, null, 'junk'],
    });
    expect(d.action).toBe('adopt');
    if (d.action === 'adopt') expect(d.pots.map((p) => p.id)).toEqual(['pot_A']);
  });
});

describe('decidePotsSnapshot — echo + pending guard', () => {
  it('ignores the echo of our own write', () => {
    const next = [mkPot('pot_B')];
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: next,
      localPots: next,
      lastWrittenJson: JSON.stringify(next),
    });
    expect(d).toEqual({ action: 'ignore', reason: 'echo' });
  });

  it('holds local state while our own write is still queued (no clobber/resurrect)', () => {
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: [mkPot('pot_A'), mkPot('pot_B')],
      localPots: [mkPot('pot_B')],
      lastWrittenJson: JSON.stringify([mkPot('pot_B')]),
      ownWritePending: true,
    });
    expect(d).toEqual({ action: 'ignore', reason: 'own-write-pending' });
  });

  it('adopts a differing snapshot after our write confirms (remote change)', () => {
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: [mkPot('pot_B'), mkPot('pot_C')],
      localPots: [mkPot('pot_B')],
      lastWrittenJson: JSON.stringify([mkPot('pot_B')]),
      ownWritePending: false,
    });
    expect(d.action).toBe('adopt');
  });
});

describe('decidePotsSnapshot — migration absent-only', () => {
  it('migrates local up only when the cloud field is absent', () => {
    const local = [mkPot('pot_A')];
    expect(decidePotsSnapshot({ ...base, cloudValue: undefined, localPots: local })).toEqual({
      action: 'migrate',
      pots: local,
    });
  });

  it('never overwrites an existing cloud array with local', () => {
    const d = decidePotsSnapshot({
      ...base,
      cloudValue: [mkPot('pot_B')],
      localPots: [mkPot('pot_A'), mkPot('pot_B')],
    });
    expect(d.action).toBe('adopt');
  });

  it('does not migrate twice, and does not migrate an empty local list', () => {
    expect(
      decidePotsSnapshot({
        ...base,
        cloudValue: undefined,
        localPots: [mkPot('pot_A')],
        migrationDone: true,
      }),
    ).toEqual({ action: 'ignore', reason: 'already-migrated' });
    expect(decidePotsSnapshot({ ...base, cloudValue: undefined })).toEqual({
      action: 'ignore',
      reason: 'absent',
    });
  });

  it('ignores a malformed (non-array) cloud field — never wipes, never overwrites', () => {
    expect(
      decidePotsSnapshot({ ...base, cloudValue: 'junk', localPots: [mkPot('pot_A')] }),
    ).toEqual({ action: 'ignore', reason: 'malformed' });
    expect(decidePotsSnapshot({ ...base, cloudValue: null })).toEqual({
      action: 'ignore',
      reason: 'malformed',
    });
  });

  it('does not migrate while our own write is pending', () => {
    expect(
      decidePotsSnapshot({
        ...base,
        cloudValue: undefined,
        localPots: [mkPot('pot_A')],
        ownWritePending: true,
      }),
    ).toEqual({ action: 'ignore', reason: 'own-write-pending' });
  });
});

describe('decideScalarSnapshot — same rules for the scalar cards', () => {
  const num = {
    parse: parseNonNegativeNumber,
    localValue: null as number | null,
    lastWrittenJson: null as string | null,
    ownWritePending: false,
    migrationDone: false,
  };
  it('adopts a remote number over a stored local value', () => {
    expect(decideScalarSnapshot({ ...num, cloudValue: 500000, localValue: 300000 })).toEqual({
      action: 'adopt',
      value: 500000,
    });
  });
  it('adopts 0 (a real value, not absent)', () => {
    expect(decideScalarSnapshot({ ...num, cloudValue: 0, localValue: 300000 })).toEqual({
      action: 'adopt',
      value: 0,
    });
  });
  it('echo + pending guard', () => {
    expect(
      decideScalarSnapshot({ ...num, cloudValue: 300000, lastWrittenJson: '300000' }),
    ).toEqual({ action: 'ignore', reason: 'echo' });
    expect(
      decideScalarSnapshot({ ...num, cloudValue: 500000, ownWritePending: true }),
    ).toEqual({ action: 'ignore', reason: 'own-write-pending' });
  });
  it('migrates only when absent; malformed ignored', () => {
    expect(decideScalarSnapshot({ ...num, cloudValue: undefined, localValue: 300000 })).toEqual({
      action: 'migrate',
      value: 300000,
    });
    expect(decideScalarSnapshot({ ...num, cloudValue: -5, localValue: 300000 })).toEqual({
      action: 'ignore',
      reason: 'malformed',
    });
    expect(decideScalarSnapshot({ ...num, cloudValue: '300000' })).toEqual({
      action: 'ignore',
      reason: 'malformed',
    });
  });
  it('boolean field (savingsTargetEnabled)', () => {
    const bool = { ...num, parse: parseBoolean, localValue: null as boolean | null };
    expect(decideScalarSnapshot({ ...bool, cloudValue: false, localValue: true })).toEqual({
      action: 'adopt',
      value: false,
    });
    expect(decideScalarSnapshot({ ...bool, cloudValue: 'true' })).toEqual({
      action: 'ignore',
      reason: 'malformed',
    });
  });
});

describe('queue payload shape', () => {
  it('entity types are exactly the root-doc groups', () => {
    expect([...USER_DOC_ENTITY_TYPES]).toEqual([
      'savingsPots',
      'savingsTarget',
      'dailySpendingLimit',
      'customGasStations',
      'sharedWalletScope',
      'deletedCategories',
      'deletedBudgets',
      'journalEnabled',
      'globalWalletPick',
    ]);
    expect(isUserDocEntityType('savingsPots')).toBe(true);
    expect(isUserDocEntityType('transactions')).toBe(false);
  });
  it('field maps merge and never gain id/userId stamps', () => {
    const merged = mergeUserDocQueueData(
      { savingsTargetEnabled: true },
      { savingsTargetDefault: 300000 },
    );
    expect(merged).toEqual({ savingsTargetEnabled: true, savingsTargetDefault: 300000 });
    expect(merged).not.toHaveProperty('id');
    expect(merged).not.toHaveProperty('userId');
    expect(mergeUserDocQueueData(undefined, { savingsPots: [] })).toEqual({ savingsPots: [] });
    // Later field wins within the same group.
    expect(
      mergeUserDocQueueData({ dailySpendingLimit: 20000 }, { dailySpendingLimit: 30000 }),
    ).toEqual({ dailySpendingLimit: 30000 });
  });
});

describe('source pins — one listener + one queued write path everywhere', () => {
  it('SavingsPots: onSnapshot cloud-truth, no local-wins, no one-shot getDoc, no swallowed write', () => {
    expect(POTS_SRC).toContain('onSnapshot(');
    expect(POTS_SRC).toContain('decidePotsSnapshot({');
    expect(POTS_SRC).not.toContain('hadLocalRef');
    expect(POTS_SRC).not.toContain('getDoc(');
    expect(POTS_SRC).not.toContain('safeSetDoc');
    expect(POTS_SRC).not.toContain('.catch(() => {})');
    expect(POTS_SRC).toContain("writeUserDocFields(user.uid, 'savingsPots'");
    expect(POTS_SRC).toContain('subscribeUserDocWriteState');
    // Adopted list is broadcast so Analytics follows without remount.
    expect(POTS_SRC).toContain('SAVINGS_POTS_CHANGED_EVENT');
  });

  it('scalar cards: same listener/adopt/queued-write treatment', () => {
    for (const src of [MONTHLY_SRC, DAILY_SRC]) {
      expect(src).toContain('onSnapshot(');
      expect(src).toContain('decideScalarSnapshot');
      expect(src).not.toContain('getDoc(');
      expect(src).not.toContain('safeSetDoc');
      expect(src).not.toContain('.catch(() => {})');
      expect(src).toContain('subscribeUserDocWriteState');
    }
    expect(MONTHLY_SRC).toContain("writeUserDocFields(user.uid, 'savingsTarget'");
    expect(DAILY_SRC).toContain("writeUserDocFields(user.uid, 'dailySpendingLimit'");
    // Daily limit no longer pushes from the state effect (echo loop).
    expect(DAILY_SRC).not.toContain('cloudReadyRef');
    expect(MONTHLY_SRC).not.toContain('cloudReadyRef');
  });

  it('App wallet-send-to-pot writes through the same queued path', () => {
    expect(APP_SRC).toContain(
      "writeUserDocFields(user.uid, 'savingsPots', { [SAVINGS_POTS_CLOUD_FIELD]: next })",
    );
    expect(APP_SRC).not.toContain(
      "safeSetDoc(doc(db, 'users', user.uid), { [SAVINGS_POTS_CLOUD_FIELD]: next }",
    );
  });

  it('always-on adopt-only listener keeps the stored list current (wallet-first path)', () => {
    expect(LISTENERS_SRC).toContain("onSnapshot(doc(db, 'users', user.uid)");
    expect(LISTENERS_SRC).toContain('decidePotsSnapshot({');
    expect(LISTENERS_SRC).toContain('migrationDone: true');
  });

  it('Analytics savings card re-reads on the changed event', () => {
    expect(ANALYTICS_SRC).toContain('SAVINGS_POTS_CHANGED_EVENT');
    expect(ANALYTICS_SRC).toContain('addEventListener(SAVINGS_POTS_CHANGED_EVENT');
  });

  it('queue + transport: root-doc entities merge, never stamp, never delete the user doc', () => {
    expect(QUEUE_SRC).toContain("'savingsPots'");
    expect(QUEUE_SRC).toContain("'savingsTarget'");
    expect(QUEUE_SRC).toContain("'dailySpendingLimit'");
    expect(QUEUE_SRC).toContain('mergeUserDocQueueData(');
    expect(TRANSPORT_SRC).toContain("return doc(db, 'users', effectiveUid);");
    expect(TRANSPORT_SRC).toContain('cannot delete the user document');
    expect(TRANSPORT_SRC).toContain('entityId !== effectiveUid');
    expect(HELPER_SRC).toContain('syncQueue.enqueue(group, uid');
  });

  it('guest stays local-only: writes are gated on a signed-in user', () => {
    expect(POTS_SRC).toContain('if (!user) {');
    expect(HELPER_SRC).toContain('if (!uid) return false;');
  });
});
