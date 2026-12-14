// [v7.6.101 F1 repair] Deleted category/budget marker unmark must
// propagate: adopt is cloud-truth REPLACE with an own-write-pending
// guard (union-only adopt pruned a re-created budget/category on
// every other device forever — auditor harness 47/1).
// Two devices are simulated with two storage scopes over one
// in-memory localStorage; the cloud root-doc fields are plain
// arrays both devices adopt from, exactly as the root listener does.
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';

const store = new Map<string, string>();
const fakeLS = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => { store.set(k, String(v)); },
  removeItem: (k: string) => { store.delete(k); },
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
(globalThis as any).localStorage = fakeLS;
(globalThis as any).window = { localStorage: fakeLS, dispatchEvent: () => true };

let D: any;
let setScope: (s: string) => void;
beforeAll(async () => {
  const storage = await import('../storage');
  setScope = (s: string) => storage.setStorageScope(s);
  setScope('deviceA');
  D = await import('../deletedMarkers');
});
beforeEach(() => {
  store.clear();
  setScope('deviceA');
});

const src = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('F1 budget: delete -> adopt -> re-create -> unmark propagates', () => {
  it('other device adopts [] and the re-created budget is visible', () => {
    const cloud: { deletedBudgetIds: string[] } = { deletedBudgetIds: [] };
    // A deletes budget cat_food: marker + queued root-doc write lands.
    setScope('deviceA');
    cloud.deletedBudgetIds = D.markBudgetDeleted('cat_food');
    expect(cloud.deletedBudgetIds).toEqual(['cat_food']);
    // B adopts the marker and prunes its budget.
    setScope('deviceB');
    D.adoptDeletedBudgetIds(cloud.deletedBudgetIds);
    let bBudgets = [{ categoryId: 'cat_food' }].filter((b) => !D.getDeletedBudgetIds().has(b.categoryId));
    expect(bBudgets).toHaveLength(0);
    // A re-creates the budget: unmark propagates to the cloud field.
    setScope('deviceA');
    cloud.deletedBudgetIds = D.unmarkBudgetDeleted('cat_food');
    expect(cloud.deletedBudgetIds).toEqual([]);
    // B adopts [] by REPLACE: marker gone, cloud budget visible again.
    setScope('deviceB');
    const after = D.adoptDeletedBudgetIds(cloud.deletedBudgetIds);
    expect(after.has('cat_food')).toBe(false);
    expect(D.getDeletedBudgetIds().size).toBe(0);
    bBudgets = [{ categoryId: 'cat_food' }].filter((b) => !D.getDeletedBudgetIds().has(b.categoryId));
    expect(bBudgets).toHaveLength(1);
  });

  it('adopt replaces (does not union) a partially-overlapping set', () => {
    setScope('deviceB');
    D.adoptDeletedBudgetIds(['cat_food', 'cat_travel']);
    const after = D.adoptDeletedBudgetIds(['cat_travel']);
    expect([...after]).toEqual(['cat_travel']);
  });
});

describe('F1 category: delete -> adopt -> re-add -> unmark propagates', () => {
  it('other device adopts [] and the re-added category is visible', () => {
    const cloud: { deletedCategoryIds: string[] } = { deletedCategoryIds: [] };
    setScope('deviceA');
    cloud.deletedCategoryIds = D.markCategoryDeleted('cat_food');
    setScope('deviceB');
    D.adoptDeletedCategoryIds(cloud.deletedCategoryIds);
    let bCats = [{ id: 'cat_food' }].filter((c) => !D.getDeletedCategoryIds().has(c.id));
    expect(bCats).toHaveLength(0);
    setScope('deviceA');
    cloud.deletedCategoryIds = D.unmarkCategoryDeleted('cat_food');
    expect(cloud.deletedCategoryIds).toEqual([]);
    setScope('deviceB');
    const after = D.adoptDeletedCategoryIds(cloud.deletedCategoryIds);
    expect(after.has('cat_food')).toBe(false);
    bCats = [{ id: 'cat_food' }].filter((c) => !D.getDeletedCategoryIds().has(c.id));
    expect(bCats).toHaveLength(1);
  });
});

describe('F1 own-write-pending guard (pots rule)', () => {
  it('budget: stale snapshot cannot undo a queued delete or unmark', () => {
    setScope('deviceA');
    D.markBudgetDeleted('cat_food');
    // Own delete write still queued; stale cloud [] must not clear it.
    expect(D.adoptDeletedBudgetIds([], true).has('cat_food')).toBe(true);
    expect(D.getDeletedBudgetIds().has('cat_food')).toBe(true);
    // Confirmed: replace adopt applies.
    expect(D.adoptDeletedBudgetIds([], false).has('cat_food')).toBe(false);
    // Own unmark queued (local empty); stale cloud [cat_food] held off.
    expect(D.adoptDeletedBudgetIds(['cat_food'], true).has('cat_food')).toBe(false);
    expect(D.getDeletedBudgetIds().size).toBe(0);
  });

  it('category: stale snapshot cannot undo a queued delete or unmark', () => {
    setScope('deviceA');
    D.markCategoryDeleted('cat_food');
    expect(D.adoptDeletedCategoryIds([], true).has('cat_food')).toBe(true);
    expect(D.adoptDeletedCategoryIds([], false).has('cat_food')).toBe(false);
    expect(D.adoptDeletedCategoryIds(['cat_food'], true).has('cat_food')).toBe(false);
    expect(D.getDeletedCategoryIds().size).toBe(0);
  });

  it('malformed cloud entries are dropped on adopt', () => {
    setScope('deviceB');
    const after = D.adoptDeletedBudgetIds(['cat_food', '', 42 as any, null as any]);
    expect([...after]).toEqual(['cat_food']);
  });
});

describe('F1 wiring pins', () => {
  it('root listener adopts with the queue pending guard and refetches unmarked docs', () => {
    const s = src('../../hooks/useCloudListeners.ts');
    expect(s).toContain("adoptDeletedCategoryIds(data.deletedCategoryIds as string[], syncQueue.isEntityPending('deletedCategories', user.uid))");
    expect(s).toContain("adoptDeletedBudgetIds(data.deletedBudgetIds as string[], syncQueue.isEntityPending('deletedBudgets', user.uid))");
    expect(s).toContain("getDocs(collection(db, 'users', targetUid, 'categories'))");
    expect(s).toContain("getDocs(collection(db, 'users', targetUid, 'budgets'))");
  });

  it('handleAddCategory unmarks the real generated id, after generation', () => {
    const s = src('../../hooks/useDataHandlers.ts');
    expect(s).toContain('unmarkCategoryDeleted(cat.id)');
    expect(s).not.toContain("unmarkCategoryDeleted((newCat as any).id || '')");
    expect(s.indexOf("id: generateEntityId('cat_custom')")).toBeLessThan(s.indexOf('unmarkCategoryDeleted(cat.id)'));
  });

  it('R1 dead-letter stays error; R3 echo refs reset per account', () => {
    expect(src('../../components/SavingsPots.tsx')).toContain("isUserDocWriteFailed(uid, 'savingsPots')");
    expect(src('../../components/MonthlySavingsTarget.tsx')).toContain("isUserDocWriteFailed(uid, 'savingsTarget')");
    expect(src('../../components/DailySpendingLimitCard.tsx')).toContain("isUserDocWriteFailed(uid, 'dailySpendingLimit')");
    expect(src('../../components/SavingsPots.tsx')).toContain('lastWrittenRef.current = null; // [v7.6.101 R3]');
    expect(src('../../components/MonthlySavingsTarget.tsx')).toContain('lastWrittenRef.current = { defaultJson: null, enabledJson: null }; // [v7.6.101 R3]');
    expect(src('../../components/DailySpendingLimitCard.tsx')).toContain('lastWrittenRef.current = null; // [v7.6.101 R3]');
    expect(src('../../hooks/useSyncedCustomGasStations.ts')).toContain('lastWrittenRef.current = null; // [v7.6.101 R3]');
  });

  it('R4 reconcile vetoes tombstoned cloud docs; R7 import validation types', () => {
    expect(src('../../hooks/useCloudListeners.ts')).toContain('if (isEntityTombstoned(kind, d.id)) return false;');
    const app = src('../../App.tsx');
    expect(app).toContain('validateImportPayload');
    const validator = src('../backupImportValidation.ts');
    expect(validator).toContain("for (const field of ['customUnits', 'customGasStations'] as const)");
    expect(validator).toContain('dailySpendingLimit must be a number >= 0');
  });
});
