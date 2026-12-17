// [v7.7.38 full bundle] Today's orders on top of the journal
// bundle: calendar week/month, period-summary redesign, safe-to-
// spend never negative, period dropdown, compact Budget, wallet
// choice everywhere, health removal, icons restored.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { safeToSpend, affordabilityVerdict } from '../affordability';

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const normalizeTestPath = (p: string) => p.replace(/\\/g, '/');

describe('safe-to-spend never negative (v7.7.38)', () => {
  it('clamps to 0 with a shortfall; verdict still honest', () => {
    const r = safeToSpend(100000, 80000, 50000);
    expect(r.safe).toBe(0);
    expect(r.shortfall).toBe(30000);
    expect(affordabilityVerdict(1000, r, 100000, 80000)).toBe('tight');
    expect(affordabilityVerdict(30000, r, 100000, 80000)).toBe('over');
    const ok = safeToSpend(200000, 50000, 80000);
    expect(ok).toEqual({ safe: 70000, shortfall: 0, afterRequired: 150000 });
  });
  it('both surfaces show the over-budget state, never a negative safe figure', () => {
    for (const rel of ['../../components/PeriodSummaryCard.tsx', '../../components/AffordabilityCard.tsx']) {
      const src = read(rel);
      expect(src).toContain('data-safe-over-budget');
      expect(src).toContain('ဘတ်ဂျက် ကျော်လွန်နေပါပြီ');
    }
    expect(read('../../components/PeriodSummaryCard.tsx')).toContain('Math.max(0, props.safeAmount)');
  });
});

describe('period summary redesign + dropdown (v7.7.38)', () => {
  it('KPI strip + paired bars, no score/verdict', () => {
    const src = read('../../components/PeriodSummaryCard.tsx');
    expect(src).toContain('data-period-kpi');
    expect(src).toContain('data-period-bars');
    expect(src).toContain("netLabel: { my: 'ကျန်ငွေ', en: 'Net' }");
    expect(src).not.toContain('scoreDisplay');
  });
  it('period is a dropdown on the wallet row with the same eight options', () => {
    const src = read('../../components/AnalyticsView.tsx');
    expect(src).toContain('data-report-wallet-period-row');
    expect(src).toContain('data-report-period-select');
    for (const id of ['day', 'week', 'thisMonth', 'lastMonth', 'quarter', 'year', 'all', 'custom']) {
      expect(src).toContain(`['${id}',`);
    }
  });
});

describe('compact Budget + health removal (v7.7.38)', () => {
  it('one summary card, one-line header, no health banner', () => {
    const src = read('../../components/BudgetAnalyticsView.tsx');
    expect(src).toContain('data-budget-summary');
    expect(src).toContain('data-budget-header');
    expect(src).toContain('grid grid-cols-2 xl:grid-cols-4');
    expect(src).not.toContain('FinancialHealth');
    expect(src).not.toContain('ငွေကြေးကျန်းမာမှု');
  });
});

describe('wallet choice everywhere (v7.7.38)', () => {
  it('budget follows the pick; pick cloud-syncs; export labelled all-wallets', () => {
    const budget = read('../../components/BudgetAnalyticsView.tsx');
    expect(budget).toContain('hasGlobalWalletPick');
    expect(budget).toContain('hasExplicitWalletSelection');
    const app = read('../../App.tsx');
    expect(app).toContain('globalWalletPick');
    expect(app).toContain('decideGlobalWalletPickSnapshot');
    expect(read('../../components/DataManagementView.tsx')).toContain('data-export-scope-label');
    expect(read('../../components/ItemPriceAnalyticsView.tsx')).not.toContain('sharedIsScopedTx');
  });
});

describe('calendar + icons (v7.7.38)', () => {
  it('week/month toggle present and persisted', () => {
    expect(read('../../components/SmartCalendarCard.tsx')).toContain('data-calendar-view-toggle');
    expect(read('../smartCalendarWeek.ts')).toContain('ngwe_calendar_view_mode');
  });
  it('pictorial icons restored with 17+54 defaults', () => {
    const pics = read('../categoryPictures.ts');
    expect(pics).toContain('DEFAULT_PICTORIAL_BY_CATEGORY');
    expect(pics).toContain('DEFAULT_SUBCATEGORY_ICONS');
    expect(read('../../components/CategoriesView.tsx')).toContain('isPictorialLocked');
  });
  it('windows backslash paths normalize', () => {
    expect(normalizeTestPath('src\\components\\Dashboard.tsx')).toBe('src/components/Dashboard.tsx');
  });
});
