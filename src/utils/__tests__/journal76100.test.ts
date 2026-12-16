import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { JournalEntry } from '../../types';
import {
  capJournalCache,
  clearLocalJournalCache,
  decideJournalSave,
  groupJournalEntriesByDate,
  isValidJournalDate,
  journalBackupNotice,
  journalCountByDate,
  loadJournalEnabled,
  mergeJournalEntries,
  normalizeJournalEntry,
  preserveDivergentJournalEntry,
  readLocalJournalEntries,
  saveJournalEnabled,
  searchJournalEntries,
  shouldProceedAfterIncompleteBackup,
  shouldSubscribeJournal,
  validateJournalText,
  writeLocalJournalEntries,
  type JournalStorageAdapter,
} from '../journal';
import {
  clearGuestMigratedData,
  computeGuestSnapshotSignature,
  mergeGuestSnapshotIntoAccount,
  type GuestSnapshot,
} from '../guestMigration';

const entry = (overrides: Partial<JournalEntry> = {}): JournalEntry => ({
  id: 'journal_1',
  userId: 'owner_uid',
  date: '2026-12-13',
  text: 'ဒီနေ့ အဖြစ်အပျက်',
  createdAt: 1000,
  updatedAt: 1000,
  revision: 1,
  ...overrides,
});

function memoryStorage(): JournalStorageAdapter & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..');
const read = (rel: string) =>
  fs.readFileSync(path.join(repoRoot, ...rel.split('/')), 'utf8');
// Windows: paths from walks/comparisons must normalise separators.
const normalizePath = (value: string) => value.replace(/\\/g, '/');

describe('v7.7.0 Daily Notes — opt-in flag', () => {
  it('defaults OFF for everyone (no stored value)', () => {
    expect(loadJournalEnabled(memoryStorage())).toBe(false);
  });

  it('flag persistence: explicit true enables, false disables, garbage stays off', () => {
    const storage = memoryStorage();
    saveJournalEnabled(true, storage);
    expect(loadJournalEnabled(storage)).toBe(true);
    saveJournalEnabled(false, storage);
    expect(loadJournalEnabled(storage)).toBe(false);
    storage.setItem('ngwe_journal_enabled', 'yes-please');
    expect(loadJournalEnabled(storage)).toBe(false);
  });

  it('no listener when off: subscription gate requires enabled + uid', () => {
    expect(shouldSubscribeJournal(false, 'owner_uid')).toBe(false);
    expect(shouldSubscribeJournal(true, null)).toBe(false);
    expect(shouldSubscribeJournal(true, 'owner_uid')).toBe(true);
    const hook = read('src/hooks/useJournal.ts');
    expect(hook).toContain('shouldSubscribeJournal(enabled, uid)');
    expect(hook).toContain('if (!enabled) return;');
    // Disabled exposes zero entries even if cache/cloud data exists.
    expect(hook).toContain('if (!enabled) return [];');
  });

  it('disable preserves data: flag flips never touch the entry cache', () => {
    const storage = memoryStorage();
    writeLocalJournalEntries([entry()], new Set(), storage);
    saveJournalEnabled(true, storage);
    saveJournalEnabled(false, storage);
    expect(readLocalJournalEntries(storage)).toHaveLength(1);
    saveJournalEnabled(true, storage);
    expect(readLocalJournalEntries(storage)[0].text).toBe(entry().text);
  });

  it('opt-in key is device-global; entry cache stays scoped', () => {
    const storage = read('src/utils/storage.ts');
    expect(storage).toContain("'ngwe_journal_enabled'");
    expect(storage).not.toContain("'ngwe_journal_entries',");
  });
});

describe('v7.7.0 Daily Notes — validation', () => {
  it('date validation rejects impossible dates, not only bad shapes', () => {
    expect(isValidJournalDate('2026-12-13')).toBe(true);
    expect(isValidJournalDate('2026-02-30')).toBe(false);
    expect(isValidJournalDate('2026-13-01')).toBe(false);
    expect(isValidJournalDate('13/12/2026')).toBe(false);
    expect(isValidJournalDate(20261213)).toBe(false);
  });

  it('text cap is 20,000 chars and empty text cannot save', () => {
    expect(validateJournalText('x'.repeat(20000))).toBe(true);
    expect(validateJournalText('x'.repeat(20001))).toBe(false);
    expect(validateJournalText('   ')).toBe(false);
    expect(validateJournalText('')).toBe(false);
  });

  it('normalize strips extra fields to the exact cloud shape', () => {
    const normalized = normalizeJournalEntry({
      ...entry(),
      walletId: 'cash',
      pendingLocal: true,
    });
    expect(normalized).toEqual(entry());
    expect(Object.keys(normalized || {}).sort()).toEqual(
      ['createdAt', 'date', 'id', 'revision', 'text', 'updatedAt', 'userId'],
    );
  });

  it('normalize rejects invalid rows', () => {
    expect(normalizeJournalEntry(null)).toBeNull();
    expect(normalizeJournalEntry({ ...entry(), date: '2026-02-30' })).toBeNull();
    expect(normalizeJournalEntry({ ...entry(), revision: 0 })).toBeNull();
    expect(normalizeJournalEntry({ ...entry(), updatedAt: 999 })).toBeNull();
    expect(normalizeJournalEntry({ ...entry(), text: 'x'.repeat(20001) })).toBeNull();
  });
});

describe('v7.7.0 Daily Notes — merge, conflict, tombstone', () => {
  it('merge rewrites userId and keeps both on id collision with different words', () => {
    const account = [entry({ text: 'account words' })];
    const guest = [entry({ userId: 'guest', text: 'guest words' })];
    let n = 0;
    const result = mergeJournalEntries(account, guest, {
      targetUserId: 'owner_uid',
      idFactory: () => `journal_copy_${++n}`,
    });
    expect(result.merged).toHaveLength(2);
    expect(result.added).toHaveLength(1);
    expect(result.added[0].id).toBe('journal_copy_1');
    expect(result.added[0].userId).toBe('owner_uid');
    expect(result.merged.map((e) => e.text).sort()).toEqual(['account words', 'guest words']);
  });

  it('merge skips tombstoned ids and counts invalid rows (restore safety)', () => {
    const result = mergeJournalEntries([], [entry(), { bogus: true }], {
      targetUserId: 'owner_uid',
      tombstonedIds: new Set(['journal_1']),
    });
    expect(result.merged).toHaveLength(0);
    expect(result.skippedTombstoned).toEqual(['journal_1']);
    expect(result.skippedInvalid).toBe(1);
  });

  it('identical re-import is a no-op (backup round-trip)', () => {
    const backup = JSON.parse(JSON.stringify([entry()])) as unknown[];
    const first = mergeJournalEntries([], backup, { targetUserId: 'owner_uid' });
    const second = mergeJournalEntries(first.merged, backup, { targetUserId: 'owner_uid' });
    expect(first.added).toHaveLength(1);
    expect(second.added).toHaveLength(0);
    expect(second.merged).toEqual(first.merged);
  });

  it('editor conflict: stale baseRevision asks instead of overwriting', () => {
    const current = entry({ revision: 3, text: 'other device words' });
    const decision = decideJournalSave(current, 2, { date: current.date, text: 'my words' });
    expect(decision.status).toBe('conflict');
    const forced = decideJournalSave(current, 2, { date: current.date, text: 'my words' }, true);
    expect(forced).toEqual({ status: 'save', revision: 4 });
    const fresh = decideJournalSave(current, 3, { date: current.date, text: 'my words' });
    expect(fresh).toEqual({ status: 'save', revision: 4 });
  });

  it('offline divergence preserves the losing text as its own entry', () => {
    const local = entry({ text: 'local words', revision: 2, updatedAt: 2000 });
    const cloud = entry({ text: 'cloud words', revision: 2, updatedAt: 2100 });
    const preserved = preserveDivergentJournalEntry(local, cloud, () => 'journal_kept', 3000);
    expect(preserved?.id).toBe('journal_kept');
    expect(preserved?.text).toBe('local words');
    expect(preserved?.revision).toBe(1);
    expect(preserveDivergentJournalEntry(cloud, cloud, () => 'x', 3000)).toBeNull();
  });

  it('cache cap keeps pending entries and never drops the only copy', () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      entry({ id: `journal_${i}`, date: `2026-12-${String(i + 1).padStart(2, '0')}`, createdAt: i }),
    );
    const capped = capJournalCache(many, 3, new Set(['journal_0']));
    expect(capped.map((e) => e.id)).toContain('journal_0');
    expect(capped).toHaveLength(3);
  });

  it('clear local cache removes entries and markers', () => {
    const storage = memoryStorage();
    writeLocalJournalEntries([entry()], new Set(), storage);
    storage.setItem('ngwe_journal_deleted_ids', JSON.stringify(['journal_9']));
    clearLocalJournalCache(storage);
    expect(readLocalJournalEntries(storage)).toHaveLength(0);
    expect(storage.getItem('ngwe_journal_deleted_ids')).toBeNull();
  });
});

describe('v7.7.0 Daily Notes — list helpers', () => {
  const entries = [
    entry({ id: 'a', date: '2026-12-13', text: 'Morning market', createdAt: 2 }),
    entry({ id: 'b', date: '2026-12-13', text: 'Evening rain', createdAt: 3 }),
    entry({ id: 'c', date: '2026-12-12', text: 'Market again', createdAt: 1 }),
  ];

  it('groups latest-first with written order inside a day', () => {
    const groups = groupJournalEntriesByDate(entries);
    expect(groups.map((g) => g.date)).toEqual(['2026-12-13', '2026-12-12']);
    expect(groups[0].entries.map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('search matches text and date; counts feed the pen marker', () => {
    expect(searchJournalEntries(entries, 'market').map((e) => e.id)).toEqual(['a', 'c']);
    expect(searchJournalEntries(entries, '2026-12-12').map((e) => e.id)).toEqual(['c']);
    expect(journalCountByDate(entries).get('2026-12-13')).toBe(2);
  });
});

describe('v7.7.0 Daily Notes — guest migration', () => {
  const emptySnapshot = (): GuestSnapshot => ({
    transactions: [],
    debts: [],
    wallets: [],
    categories: [],
    budgets: [],
    shops: [],
    vehicles: [],
    fuelLogs: [],
    vehicleMaintenance: [],
    tirePressureLogs: [],
    savingsKeys: [],
    journalEntries: [],
  });
  const emptyAccount = () => ({
    transactions: [],
    debts: [],
    wallets: [],
    categories: [],
    budgets: [],
    shops: [],
    vehicles: [],
    fuelLogs: [],
    vehicleMaintenance: [],
    tirePressureLogs: [],
    journalEntries: [] as JournalEntry[],
  });

  it('journal count rides the dismissal signature', () => {
    const a = emptySnapshot();
    const b = { ...emptySnapshot(), journalEntries: [entry({ userId: 'guest' })] };
    expect(computeGuestSnapshotSignature(a)).not.toBe(computeGuestSnapshotSignature(b));
  });

  it('merge never overwrites an account diary entry', () => {
    const snapshot = {
      ...emptySnapshot(),
      journalEntries: [entry({ userId: 'guest', text: 'guest words' })],
    };
    const account = { ...emptyAccount(), journalEntries: [entry({ text: 'account words' })] };
    const result = mergeGuestSnapshotIntoAccount(snapshot, account, 'owner_uid');
    expect(result.merged.journalEntries).toHaveLength(2);
    expect(result.addedEntities.journalEntries).toHaveLength(1);
    expect(result.addedEntities.journalEntries[0].userId).toBe('owner_uid');
    expect(result.addedEntities.journalEntries[0].id).not.toBe('journal_1');
  });

  it('clearGuestMigratedData keepJournal preserves guest notes while off', () => {
    // Source pin (test env has no durable localStorage): the guest
    // journal keys clear only when keepJournal is not set.
    const src = read('src/utils/guestMigration.ts');
    expect(src).toContain('keepJournal?: boolean');
    expect(src).toContain("if (!options?.keepJournal)");
    expect(src).toContain("removeScopedRawItem('guest', 'ngwe_journal_entries')");
    expect(typeof clearGuestMigratedData).toBe('function');
  });
});

describe('v7.7.0 Daily Notes — incomplete backup is never silent', () => {
  it('export notice: incomplete wins over contains-notes, complete cases unchanged', () => {
    expect(journalBackupNotice(false, 0)).toBe('incomplete');
    expect(journalBackupNotice(false, 5)).toBe('incomplete');
    expect(journalBackupNotice(true, 5)).toBe('contains-notes');
    expect(journalBackupNotice(true, 0)).toBe('none');
  });

  it('clear-all: incomplete backup proceeds only on explicit confirm', () => {
    expect(shouldProceedAfterIncompleteBackup(false, false)).toBe(false);
    expect(shouldProceedAfterIncompleteBackup(false, true)).toBe(true);
    expect(shouldProceedAfterIncompleteBackup(true, false)).toBe(true);
    expect(shouldProceedAfterIncompleteBackup(true, true)).toBe(true);
  });

  it('App wiring: both collectForBackup call sites honour complete', () => {
    const app = read('src/App.tsx');
    // Export: warning toast decision + plain MY/EN wording.
    expect(app).toContain('journalBackupNotice(');
    expect(app).toContain('journalBackup.complete');
    expect(app).toContain('Cloud ရှိ နေ့စဉ်မှတ်စုများကို မယူနိုင်ခဲ့ပါ');
    expect(app).toContain(
      'Your Daily Notes in the cloud could not be fetched',
    );
    // Clear-all: explicit confirm gate before deletion, abort path.
    expect(app).toContain('shouldProceedAfterIncompleteBackup(');
    expect(app).toContain('ဆက်ဖျက်မှာ သေချာပါသလား?');
    expect(app).toContain('Delete anyway?');
    const clearAll = app.slice(
      app.indexOf('const handleClearAllData'),
      app.indexOf('const handleExportJson'),
    );
    expect(clearAll).toContain('window.confirm(');
    expect(clearAll.indexOf('window.confirm(')).toBeLessThan(
      clearAll.indexOf('journal.clearLocalJournal()'),
    );
    expect(clearAll).toContain("t('toast.deleteCancelled', lang)");
  });

  it('toast order: journal notice is the FINAL toast, never overwritten', () => {
    // Toast state holds ONE message (no queue), so any showToast
    // after the journal notice hides it. Pin the real code order in
    // App.tsx, not just the strings.
    const app = read('src/App.tsx');
    const exportHandler = app.slice(
      app.indexOf('const handleExportJson'),
      app.indexOf('const handleImportJson'),
    );
    // Export: download first, then the notice branches, and
    // backupSaved only in the final else (notice === 'none').
    const downloadAt = exportHandler.indexOf('a.click()');
    const incompleteAt = exportHandler.indexOf(
      "if (backupNotice === 'incomplete')",
    );
    const containsAt = exportHandler.indexOf(
      "else if (backupNotice === 'contains-notes')",
    );
    const savedAt = exportHandler.indexOf("t('toast.backupSaved', lang)");
    expect(downloadAt).toBeGreaterThan(-1);
    expect(incompleteAt).toBeGreaterThan(downloadAt);
    expect(containsAt).toBeGreaterThan(incompleteAt);
    expect(savedAt).toBeGreaterThan(containsAt);
    // Exactly one backupSaved toast, inside the else after both
    // notice branches — it can never follow/overwrite a notice.
    expect(exportHandler.split("t('toast.backupSaved', lang)")).toHaveLength(2);
    expect(exportHandler.slice(containsAt, savedAt)).toContain('} else {');
    // No notice showToast before the download (the old overwrite).
    expect(exportHandler.slice(0, downloadAt)).not.toContain(
      'could not be fetched — some notes may be missing',
    );
    // Clear-all: no keep-private toast before the deletion; the
    // flag is set from the backup and merged into the final
    // all-data-cleared toast after clearLocalJournal.
    const clearAll = app.slice(
      app.indexOf('const handleClearAllData'),
      app.indexOf('const handleExportJson'),
    );
    const flagAt = clearAll.indexOf(
      'clearAllBackupHasNotes = journalBackup.entries.length > 0;',
    );
    const clearedAt = clearAll.indexOf('journal.clearLocalJournal()');
    const keepPrivateAt = clearAll.indexOf(
      'The backup file also contains your Daily Notes. Keep the file private.',
    );
    expect(flagAt).toBeGreaterThan(-1);
    expect(flagAt).toBeLessThan(clearedAt);
    expect(keepPrivateAt).toBeGreaterThan(clearedAt);
    expect(
      clearAll.split(
        'The backup file also contains your Daily Notes. Keep the file private.',
      ),
    ).toHaveLength(2);
    expect(clearAll.slice(clearedAt, keepPrivateAt)).toContain(
      "t('toast.allDataCleared', lang)",
    );
  });
});

describe('v7.7.0 Daily Notes — privacy wiring pins', () => {
  it('journal paths are uid-only: no workspace/wallet input anywhere', () => {
    for (const rel of [
      'src/hooks/useJournal.ts',
      'src/utils/journal.ts',
      'src/components/JournalView.tsx',
      'src/components/JournalEditorModal.tsx',
    ]) {
      const src = read(rel);
      expect(src, rel).not.toContain('activeWorkspaceId');
      expect(src, rel).not.toContain('currentWorkspaceId');
    }
    const hook = read('src/hooks/useJournal.ts');
    expect(hook).toContain("'users', ownerUid, 'journalEntries'");
    expect(hook).toContain("'users', ownerUid, 'journalTombstones'");
  });

  it('rules: owner-only journal matches, no collection-group journal rule', () => {
    const rules = read('firestore.rules');
    expect(rules).toContain('match /journalEntries/{entryId}');
    expect(rules).toContain('match /journalTombstones/{entryId}');
    const journalBlock = rules.slice(
      rules.indexOf('match /journalEntries/{entryId}'),
      rules.indexOf('// ----- Passkeys'),
    );
    expect(journalBlock).not.toContain('canAccess');
    expect(journalBlock).not.toContain('isAdmin');
    expect(rules).not.toMatch(/match\s+\/\{path=\*\*\}\/journal/);
  });

  it('no Admin surface queries journal collections', () => {
    const admin = read('src/components/AdminPanel.tsx');
    expect(admin).not.toContain('journalEntries');
    expect(admin).not.toContain('journalTombstones');
  });

  it('opt-in UI traces: sidebar item, marker, panel, settings toggle', () => {
    expect(read('src/components/Sidebar.tsx')).toContain('journalEnabled');
    expect(read('src/components/Sidebar.tsx')).toContain("id: 'journal'");
    expect(read('src/components/Sidebar.tsx')).toContain('နေ့စဉ်မှတ်စု');
    const calendar = read('src/components/SmartCalendarCard.tsx');
    expect(calendar).toContain('data-journal-marker');
    expect(calendar).toContain('journalEnabled &&');
    // [v7.7.11] The day-journal panel moved below the calendar
    // into DayJournalCard, mounted by Dashboard only while enabled.
    expect(read('src/components/DayJournalCard.tsx')).toContain('data-journal-panel');
    expect(read('src/components/Dashboard.tsx')).toContain('<DayJournalCard');
    // [v7.7.32] The on/off toggle moved from the Account modal
    // into Settings (General tab) — single source of truth.
    const general = read('src/components/settings/GeneralSettingsSection.tsx');
    expect(general).toContain('data-journal-toggle');
    expect(general).toContain('နေ့စဉ်မှတ်စု သုံးမည်');
    expect(read('src/components/AccountModal.tsx')).not.toContain('data-journal-toggle');
  });

  it('sync queue carries journal entity types and purge leg', () => {
    const queue = read('src/lib/syncQueue.ts');
    expect(queue).toContain("'journalEntries'");
    expect(queue).toContain("'journalTombstones'");
    expect(queue).toContain('purgeEntityTypes');
    const auth = read('src/context/AuthContext.tsx');
    expect(auth).toContain("['journalEntries', 'journalTombstones']");
    expect(auth).toContain('JOURNAL_PURGE_FAILED');
  });

  it('guide carries the Daily Notes topic with opt-in + privacy lines', () => {
    const guide = read('src/components/UserGuideModal.tsx');
    expect(guide).toContain('နေ့စဉ်မှတ်စု ရေးခြင်း');
    expect(guide).toContain('Writing Daily Notes');
    expect(guide).toContain('မူလအားဖြင့် ပိတ်ထားပါသည်');
    expect(guide).toContain('off by default');
  });

  it('windows path normalisation case', () => {
    expect(normalizePath('src\\utils\\journal.ts')).toBe('src/utils/journal.ts');
    expect(normalizePath('src/utils/journal.ts')).toBe('src/utils/journal.ts');
  });
});
