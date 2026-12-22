// [v7.7.48] Desktop + menu, vehicle duplicate alias, record
// sub-category icons, sub icons in the category form.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  applyVehicleCategoryAlias,
  isVehicleDuplicateCategory,
  normalizeCategoryAliasName,
} from '../categoryCleanUp';
import { resolveRecordTileIcon } from '../categoryPictures';
import type { BudgetConfig, Category, Transaction } from '../../types';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('v7.7.48 desktop + (same menu as the phone pill)', () => {
  const desktop = read('../../components/DesktopQuickAdd.tsx');
  const phone = read('../../components/motion/PlayfulBottomNav.tsx');
  const app = read('../../App.tsx');

  it('windows backslash paths normalise before comparison', () => {
    expect(normalizeTestPath('src\\components\\DesktopQuickAdd.tsx')).toBe('src/components/DesktopQuickAdd.tsx');
  });

  it('action ids, order, labels and colours match PlayfulBottomNav exactly', () => {
    const ids = (s: string) => [...s.matchAll(/id: '(journal|income|debt|expense|savings)'/g)].map((m) => m[1]);
    expect(ids(desktop)).toEqual(['journal', 'income', 'debt', 'expense', 'savings']);
    expect(ids(desktop)).toEqual(ids(phone));
    for (const label of [
      "pick('မှတ်စု', 'Journal', lang)",
      "pick('ဝင်ငွေ', 'Income', lang)",
      "pick('အကြွေး', 'Debt', lang)",
      "pick('ထွက်ငွေ', 'Expense', lang)",
      "pick('ငွေစု', 'Savings', lang)",
      "pick('နေ့စဉ်မှတ်စု', 'Daily Notes journal', lang)",
      "pick('ငွေစု စုငွေအိုး', 'Savings pots', lang)",
    ]) {
      expect(desktop).toContain(label);
      expect(phone).toContain(label);
    }
    for (const c of ['bg-violet-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-teal-600']) {
      expect(desktop).toContain(c);
      expect(phone).toContain(c);
    }
  });

  it('breakpoint matches the bottom pill: pill md:hidden, + hidden below md', () => {
    expect(app).toContain('bar-pin-bottom md:hidden');
    expect(desktop).toContain('relative hidden shrink-0 md:block');
  });

  it('App passes the exact phone radial handlers; removed buttons are covered', () => {
    // Phone wiring untouched.
    expect(app).toContain("onAddIncome={() => handleOpenAddTx('income', globalSingleWalletId)}");
    expect(app).toContain("onAddExpense={() => handleOpenAddTx('expense', globalSingleWalletId)}");
    expect(app).toContain('onAddDebt={handleOpenAddDebt}');
    expect(app).toContain('onOpenJournal={handleOpenJournalFromRadial}');
    expect(app).toContain('onOpenSavings={handleOpenSavingsFromRadial}');
    // Desktop: same functions. Header Add was expense; rail New
    // Record was defaultQuickEntryType ('expense' | 'income') —
    // both are menu items, so nothing was lost.
    const block = app.slice(app.indexOf('const desktopQuickAdd = {'), app.indexOf('const desktopQuickAdd = {') + 420);
    expect(block).toContain('journal: handleOpenJournalFromRadial');
    expect(block).toContain("income: () => handleOpenAddTx('income', globalSingleWalletId)");
    expect(block).toContain('debt: handleOpenAddDebt');
    expect(block).toContain("expense: () => handleOpenAddTx('expense', globalSingleWalletId)");
    expect(block).toContain('savings: handleOpenSavingsFromRadial');
    expect(read('../../context/PreferencesContext.tsx')).toContain("export type QuickEntryDefaultType = 'expense' | 'income';");
    expect(app.split('desktopQuickAdd={desktopQuickAdd}').length - 1).toBe(2);
  });

  it('header Add and rail New Record are gone; Hero and Records carry the +', () => {
    expect(read('../../components/Navbar.tsx')).not.toContain('navbar-add-btn');
    const rail = read('../../components/DesktopNavRail.tsx');
    expect(rail).not.toContain('onQuickAdd');
    expect(rail).not.toContain('nav.newRecord');
    expect(read('../../components/Dashboard.tsx')).toContain('dataAttr="data-desktop-hero-add"');
    expect(read('../../components/TransactionsView.tsx')).toContain('dataAttr="data-desktop-records-add"');
    // Phone Hero unchanged: wrapper is a block below md.
    expect(read('../../components/Dashboard.tsx')).toContain('md:flex md:items-center md:justify-between md:gap-3');
  });

  it('menu is a dropdown (no horizontal scroll), closes outside/Esc', () => {
    expect(desktop).toContain('data-desktop-quick-add-menu');
    expect(desktop).not.toContain('overflow-x');
    // [v7.7.99] Outside/Esc close moved into the shared
    // AnchoredPopover shell (portal + clamp); the menu must use it.
    const shell = read('../../components/AnchoredPopover.tsx');
    expect(desktop).toContain('<AnchoredPopover');
    expect(shell).toContain("e.key === 'Escape'");
    expect(shell).toContain("document.addEventListener('mousedown'");
  });
});

const vehicle: Category = {
  id: 'cat_vehicle', name: 'ယာဉ်စီမံခန့်ခွဲမှု', nameEn: 'Vehicle Management',
  type: 'expense', icon: 'Car', color: '#0284C7',
  subCategories: [{ id: 'sub_veh_fuel', name: 'စက်သုံးဆီ', nameEn: 'Fuel' }],
};
const dup: Category = {
  id: 'cat_custom_other_device', name: 'ကား ပြင်/ထိန်းစရိတ်', nameEn: 'Car repair',
  type: 'expense', icon: 'Wrench', color: '#F59E0B',
  subCategories: [{ id: 'sub_brake', name: 'ဘရိတ်ပြင်', nameEn: 'Brake', icon: 'pic:wrench' }],
};
const custom: Category = {
  id: 'cat_custom_mine', name: 'ကားပြင် ကိုယ်ပိုင်', nameEn: 'My own', type: 'expense',
  icon: 'Tag', color: '#000000', subCategories: [],
};
const food: Category = {
  id: 'cat_food', name: 'အစားအသောက်', nameEn: 'Food', type: 'expense',
  icon: 'Utensils', color: '#EF4444', subCategories: [],
};
const tx = (p: Partial<Transaction>): Transaction => ({
  id: 't', type: 'expense', amount: 0, category: 'cat_food', walletId: 'cash',
  date: '2026-12-18', createdAt: 1, ...p,
} as Transaction);
const txs: Transaction[] = [
  tx({ id: 'a', amount: 50000, category: 'cat_vehicle', subCategoryId: 'sub_veh_fuel' }),
  tx({ id: 'b', amount: 70000, category: 'cat_custom_other_device', subCategoryId: 'sub_brake' }),
  tx({ id: 'c', amount: 30000, category: 'cat_custom_1789797767607' }),
  tx({ id: 'd', amount: 20000, category: 'cat_food', splits: [
    { categoryId: 'cat_food', amount: 12000 },
    { categoryId: 'cat_custom_other_device', subCategoryId: 'sub_brake', amount: 8000 },
  ] }),
  tx({ id: 'e', amount: 9000, category: 'cat_custom_mine' }),
];
const budgets: BudgetConfig[] = [
  { id: 'cat_vehicle', categoryId: 'cat_vehicle', calcType: 'fixed', value: 200000, walletId: 'all' },
  { id: 'cat_custom_other_device', categoryId: 'cat_custom_other_device', calcType: 'fixed', value: 50000, walletId: 'all' },
  { id: 'cat_food', categoryId: 'cat_food', categoryIds: ['cat_food', 'cat_custom_other_device'], calcType: 'fixed', value: 100000, walletId: 'all' },
];

describe('v7.7.48 vehicle duplicate alias (data safety)', () => {
  it('matches the duplicate by normalized name and the v7.0.6 id, nothing else', () => {
    expect(normalizeCategoryAliasName('ကား ပြင်/ထိန်းစရိတ်')).toBe(normalizeCategoryAliasName('ကား ပြင် ထိန်း စရိတ်'));
    expect(isVehicleDuplicateCategory(dup)).toBe(true);
    expect(isVehicleDuplicateCategory({ id: 'cat_custom_1789797767607', name: 'x', type: 'expense' })).toBe(true);
    expect(isVehicleDuplicateCategory(vehicle)).toBe(false);
    expect(isVehicleDuplicateCategory(custom)).toBe(false);
    expect(isVehicleDuplicateCategory({ ...dup, id: 'z', type: 'income' })).toBe(false);
  });

  it('counts, per-category sums (merged) and grand total are identical', () => {
    const r = applyVehicleCategoryAlias([vehicle, dup, custom, food], txs, budgets);
    expect(r.changed).toBe(true);
    expect(r.categories.map((c) => c.id)).toEqual(['cat_vehicle', 'cat_custom_mine', 'cat_food']);
    // Sub union: the duplicate brake sub (and its icon) survives.
    expect(r.categories[0].subCategories?.map((s) => s.id)).toEqual(['sub_veh_fuel', 'sub_brake']);
    expect(r.categories[0].subCategories?.[1].icon).toBe('pic:wrench');
    expect(r.transactions).toHaveLength(txs.length);
    expect(r.transactions.reduce((s, t) => s + t.amount, 0)).toBe(txs.reduce((s, t) => s + t.amount, 0));
    const byCat = (list: Transaction[]) => list.reduce<Record<string, number>>((m, t) => {
      const slices = t.splits?.length ? t.splits.map((s) => [s.categoryId, s.amount] as const) : [[t.category, t.amount] as const];
      for (const [id, amt] of slices) m[id] = (m[id] || 0) + amt;
      return m;
    }, {});
    const before = byCat(txs);
    const after = byCat(r.transactions);
    expect(after.cat_vehicle).toBe(before.cat_vehicle + before.cat_custom_other_device + before.cat_custom_1789797767607);
    expect(after.cat_food).toBe(before.cat_food);
    expect(after.cat_custom_mine).toBe(before.cat_custom_mine);
    expect(Object.values(after).reduce((a, b) => a + b, 0)).toBe(Object.values(before).reduce((a, b) => a + b, 0));
    // Record identity/sub/amount preserved.
    const b = r.transactions.find((t) => t.id === 'b')!;
    expect([b.category, b.subCategoryId, b.amount, b.date]).toEqual(['cat_vehicle', 'sub_brake', 70000, '2026-12-18']);
    // Budgets: fixed limits sum, multi list de-duplicates.
    expect(r.budgets.find((x) => x.categoryId === 'cat_vehicle')?.value).toBe(250000);
    expect(r.budgets.find((x) => x.categoryId === 'cat_food')?.categoryIds).toEqual(['cat_food', 'cat_vehicle']);
    expect(r.budgets.some((x) => x.categoryId === 'cat_custom_other_device')).toBe(false);
  });

  it('is idempotent and remembers ids when the category is already gone', () => {
    const once = applyVehicleCategoryAlias([vehicle, dup, custom, food], txs, budgets);
    const twice = applyVehicleCategoryAlias(once.categories, once.transactions, once.budgets, once.aliasIds);
    expect(twice.changed).toBe(false);
    expect(twice.transactions).toEqual(once.transactions);
    // A record arriving later (cloud/queue) still remaps by remembered id.
    const late = applyVehicleCategoryAlias(once.categories,
      [tx({ id: 'late', amount: 1, category: 'cat_custom_other_device' })], [], once.aliasIds);
    expect(late.transactions[0].category).toBe('cat_vehicle');
    // No duplicate anywhere: untouched, same references.
    const clean = applyVehicleCategoryAlias([vehicle, food], [tx({ id: 'x', amount: 5 })], []);
    expect(clean.changed).toBe(false);
  });

  it('creates cat_vehicle only when a duplicate exists without it', () => {
    const r = applyVehicleCategoryAlias([dup, food], txs.slice(1, 2), []);
    expect(r.categories.some((c) => c.id === 'cat_vehicle')).toBe(true);
    expect(r.transactions[0].category).toBe('cat_vehicle');
  });
});

describe('v7.7.48 record icon = sub-category icon when present', () => {
  const cat = { id: 'cat_food', icon: 'Utensils' };
  it('sub default pictorial, without a categoryId override', () => {
    expect(resolveRecordTileIcon(cat, { id: 'sub_food_lunch', name: 'နေ့လယ်စာ', nameEn: 'Lunch', icon: 'Utensils' }))
      .toEqual({ icon: 'pic:rice-bowl' });
  });
  it("the user's own sub icon wins (pic:, anim:, Lucide)", () => {
    expect(resolveRecordTileIcon(cat, { id: 'sub_food_lunch', name: 'x', nameEn: 'x', icon: 'pic:trophy' }).icon).toBe('pic:trophy');
    expect(resolveRecordTileIcon(cat, { id: 'sub_custom_1', name: 'x', nameEn: 'x', icon: 'Coffee' }).icon).toBe('Coffee');
  });
  it('no sub / missing sub -> category icon with its id; custom category pic: verbatim', () => {
    expect(resolveRecordTileIcon(cat, undefined)).toEqual({ categoryId: 'cat_food', icon: 'Utensils' });
    expect(resolveRecordTileIcon(cat, null)).toEqual({ categoryId: 'cat_food', icon: 'Utensils' });
    expect(resolveRecordTileIcon({ id: 'cat_custom_9', icon: 'pic:trophy' }, undefined).icon).toBe('pic:trophy');
    expect(resolveRecordTileIcon(undefined, undefined)).toEqual({ categoryId: undefined, icon: undefined });
  });
  it('a sub with no own/default icon falls back to the parent', () => {
    const r = resolveRecordTileIcon({ id: 'cat_custom_9', icon: 'Coffee' }, { id: 'sub_custom_1', name: 'x', nameEn: 'x' });
    expect(r.icon).toBe('Coffee');
  });
  it('every record-row surface uses the shared resolver', () => {
    for (const f of ['TransactionsView', 'Dashboard', 'SmartCalendarCard', 'RecordsCalendar', 'GlobalSearchModal', 'TransactionDetailModal', 'ItemPriceHistoryModal']) {
      expect(read(`../../components/${f}.tsx`), f).toContain('resolveRecordTileIcon(');
    }
  });
});

describe('v7.7.48 sub-category icons in the category form', () => {
  const src = read('../../components/CategoriesView.tsx');
  it('edit rows, new rows and ONE shared picker with plan gating', () => {
    expect(src).toContain('data-form-sub-icon={args.rowKey}');
    expect(src).toContain('data-form-sub-icon-picker="true"');
    expect(src).toContain("rowKey: `edit:${sub.id}`");
    expect(src).toContain("rowKey: `new:${idx}`");
    // The form picker is the same IconPickerGrid (sets + gating).
    const picker = src.slice(src.indexOf('data-form-sub-icon-picker'), src.indexOf('data-form-sub-icon-picker') + 900);
    expect(picker).toContain('<IconPickerGrid');
    expect(picker).toContain('plan={plan}');
    expect(picker).toContain('onOpenUpgradeModal={onOpenUpgradeModal}');
  });
  it('save carries sub icons through the existing whole-category path', () => {
    expect(src).toContain('subCategories: editSubCats.map((s) => {');
    expect(src).toContain("...(sub.icon ? { icon: sub.icon } : {}),");
    const handlers = read('../../hooks/useDataHandlers.ts');
    expect(handlers).toContain('...updatedCat,');
    expect(handlers).toContain("{ merge: true }");
  });
});
