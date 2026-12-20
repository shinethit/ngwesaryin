// [v7.6.27] Print-only statement view. This renders ONLY inside the
// #ngwe-print-root portal (mounted on demand by AnalyticsView when
// the user taps Print) or inside the #ngwe-preview-root overlay (the
// iOS standalone fallback, v7.6.36); on screen it is hidden by CSS
// in index.css, and in print the stylesheet hides everything else.
// Plain semantic markup so the browser paginates naturally: thead
// repeats, rows never split across pages (break-inside: avoid in
// print CSS). [v7.6.36] The totals table is now a donut chart
// (income vs expense slices; the balance is the centre label, never
// a slice) and the category table is a stacked-column chart; the
// detail list is grouped category → sub-category → records.
import React from 'react';
import type { StatementCategoryGroup, StatementData } from '../utils/statementData';
import {
  flowShares,
  groupStatementDetails,
  percentOf,
} from '../utils/statementData';
import { formatMMK, formatLakhs, formatDateDisplay, formatShortDate } from '../utils/formatters';
import type { Lang } from '../utils/i18n';
import { pick, pickTpl } from '../utils/i18nText';

interface StatementPrintViewProps {
  data: StatementData;
  lang: Lang;
  /** Wallet-scope line, e.g. included-wallets count (AnalyticsView). */
  walletScopeLabel: string;
  /** [v7.6.92] Filter-summary line (AnalyticsView): always shown,
      "no filters" when nothing is active. */
  filterScopeLabel: string;
}

function pct(percent: number | null): string {
  return percent === null ? '—' : `${percent}%`;
}

// [v7.7.62] Balance colour rule (balance cells ONLY — income/
// expense amounts keep their own colours): negative = pale red
// background + red text; 0..100,000 inclusive = yellow
// background + red text; over 100,000 = pale green background +
// green text. [v7.7.63] One helper for every balance cell: the
// donut centre, the legend, and each opening/running/closing cell.
function splitMarker(row: { isSplit: boolean; splitCount: number }, lang: Lang) {
  return row.isSplit ? (
    <span className="stmt-split">
      {' '}
      ({pickTpl('ခွဲရေး {0} မျိုး', 'Split ×{0}', lang, row.splitCount)})
    </span>
  ) : null;
}

function balanceClassOf(value: number): string {
  return value < 0
    ? 'stmt-balance-negative'
    : value > 100000
      ? 'stmt-balance-high'
      : 'stmt-balance-low';
}

// [v7.6.78] Shared detail-row rendering for the income, expense
// and balance-adjustments sections: category → sub-category →
// records, with each record's item lines directly under it.
// Pure presentational JSX — no hooks, no state, no browser APIs —
// so renderToStaticMarkup (the share file) renders it identically
// to the on-screen preview and print.
function DetailRows({
  groups,
  lang,
}: {
  groups: StatementCategoryGroup[];
  lang: Lang;
}) {
  return (
    <>
      {groups.map((group) => (
        <React.Fragment key={group.categoryName}>
          <tr className="stmt-group-row">
            <th scope="row" colSpan={3}>
              {group.categoryName}
            </th>
          </tr>
          {group.subs.map((sub) => (
            <React.Fragment key={sub.subName}>
              <tr className="stmt-subhead-row">
                <th scope="row" colSpan={3}>
                  ↳ {sub.subName}
                </th>
              </tr>
              {sub.rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr>
                    <td className="stmt-nowrap">{row.date ? formatShortDate(row.date) : '—'}</td>
                    <td>
                      {row.label}
                      {splitMarker(row, lang)}
                    </td>
                    <td className={`stmt-num ${row.type === 'income' ? 'stmt-income' : 'stmt-expense'}`}>
                      {row.type === 'income' ? '+' : '−'}
                      {formatMMK(row.amount)}
                    </td>
                  </tr>
                  {(row.items ?? []).map((item, itemIdx) => (
                    <tr key={`${row.id}:item:${itemIdx}`} className="stmt-item-row">
                      <td />
                      <td>
                        <span className="stmt-item-label">↳ {item.label}</span>
                        {item.detail ? (
                          <span className="stmt-item-detail"> {item.detail}</span>
                        ) : null}
                      </td>
                      <td className={`stmt-num ${row.type === 'income' ? 'stmt-income' : 'stmt-expense'}`}>
                        {row.type === 'income' ? '+' : '−'}
                        {formatMMK(item.amount)}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </React.Fragment>
          ))}
        </React.Fragment>
      ))}
    </>
  );
}

// [v7.7.63] Running-balance detail table (toggle ON only). The
// grouped income/expense tables print by category, so a running
// column inside them would jump from row to row and read as wrong
// arithmetic; with the toggle on the detail section is instead ONE
// chronological table (oldest first, the order the balances were
// computed in), each row keeping its category line and item lines.
// Opening first, closing last, every balance cell in the v7.7.62
// three colours. Toggle OFF never renders this — the grouped
// tables below are byte-for-byte the previous statement.
function RunningRows({ data, lang }: { data: StatementData; lang: Lang }) {
  const running = data.running;
  if (!running) return null;
  const rows = data.details.filter((r) => !r.isReconcile);
  const balanceCell = (value: number) => (
    <td className={`stmt-num stmt-balance-cell ${balanceClassOf(value)}`}>{formatMMK(value)}</td>
  );
  return (
    <>
      <p className="stmt-chart-note">
        {pick('ရက်စဉ်လိုက် ပြထားပါသည်။ လက်ကျန်ကို ဤစာရင်းတွင် ပါဝင်သည့် မှတ်တမ်းများဖြင့်သာ တွက်ပါသည် (ငွေလွှဲနှင့် လက်ကျန်ညှိချက်များ မပါ)။', 'In date order. Balances count only the records in this statement (transfers and balance adjustments excluded).', lang)}
      </p>
      <table className="stmt-table stmt-table-running">
        <thead>
          <tr>
            <th scope="col">{pick('ရက်စွဲ', 'Date', lang)}</th>
            <th scope="col">{pick('အကြောင်းအရာ', 'Description', lang)}</th>
            <th scope="col" className="stmt-num">{pick('ပမာဏ', 'Amount', lang)}</th>
            <th scope="col" className="stmt-num">{pick('လက်ကျန်', 'Balance', lang)}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="stmt-group-row">
            <td className="stmt-nowrap">{data.start ? formatShortDate(data.start) : '—'}</td>
            <th scope="row">{pick('ကာလအစ လက်ကျန်', 'Opening balance', lang)}</th>
            <td className="stmt-num">—</td>
            {balanceCell(running.opening)}
          </tr>
          {rows.map((row) => (
            <React.Fragment key={row.id}>
              <tr>
                <td className="stmt-nowrap">{row.date ? formatShortDate(row.date) : '—'}</td>
                <td>
                  {row.label}
                  {splitMarker(row, lang)}
                  <div className="stmt-item-label">{row.subName ? `${row.categoryName} · ${row.subName}` : row.categoryName}</div>
                </td>
                <td className={`stmt-num ${row.type === 'income' ? 'stmt-income' : 'stmt-expense'}`}>
                  {row.type === 'income' ? '+' : '−'}
                  {formatMMK(row.amount)}
                </td>
                {balanceCell(row.runningBalance ?? running.opening)}
              </tr>
              {(row.items ?? []).map((item, itemIdx) => (
                <tr key={`${row.id}:item:${itemIdx}`} className="stmt-item-row">
                  <td />
                  <td>
                    <span className="stmt-item-label">↳ {item.label}</span>
                    {item.detail ? <span className="stmt-item-detail"> {item.detail}</span> : null}
                  </td>
                  <td className={`stmt-num ${row.type === 'income' ? 'stmt-income' : 'stmt-expense'}`}>
                    {row.type === 'income' ? '+' : '−'}
                    {formatMMK(item.amount)}
                  </td>
                  <td />
                </tr>
              ))}
            </React.Fragment>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={4} className="stmt-empty">{pick('ဤကာလအတွင်း မှတ်တမ်းမရှိပါ', 'No records in this period', lang)}</td>
            </tr>
          )}
          <tr className="stmt-group-row">
            <td className="stmt-nowrap">{data.end ? formatShortDate(data.end) : '—'}</td>
            <th scope="row">{pick('ကာလအဆုံး လက်ကျန်', 'Closing balance', lang)}</th>
            <td className="stmt-num">—</td>
            {balanceCell(running.closing)}
          </tr>
        </tbody>
      </table>
    </>
  );
}

// [v7.6.50] Stacked-column chart model (expense categories, largest
// first). Segment colours cycle a fixed white-text-safe palette in
// chart order; the legend carries every segment too short for a
// full in-chart label.
interface ChartSegment {
  key: string;
  name: string;
  total: number;
  percent: number | null;
  color: string;
  x: number;
  y: number;
  h: number;
  label: 'full' | 'pct' | 'num' | 'none';
  legendNo: number | null;
}

interface ChartSourceColumn {
  key: string;
  name: string;
  total: number;
  percent: number | null;
  subs: { key: string; name: string; total: number; percent: number | null }[];
}

interface ChartColumn {
  key: string;
  name: string;
  total: number;
  percent: number | null;
  segments: ChartSegment[];
}

// [v7.6.50] Code-point slicing splits Burmese base+mark pairs and
// drops the final glyph of words like "သိန်း" (combining marks count
// as separate code points). Segment by grapheme cluster so a
// truncated label never ends mid-glyph.
const GRAPHEME_SEGMENTER: Intl.Segmenter | null =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;
function truncateChartLabel(name: string, maxChars: number): string {
  const graphemes = GRAPHEME_SEGMENTER
    ? [...GRAPHEME_SEGMENTER.segment(name)].map((s) => s.segment)
    : Array.from(name);
  if (graphemes.length <= maxChars) return name;
  return graphemes.slice(0, Math.max(1, maxChars - 1)).join('') + '…';
}

export const StatementPrintView: React.FC<StatementPrintViewProps> = ({
  data,
  lang,
  walletScopeLabel,
  filterScopeLabel,
}) => {
  const periodLabel =
    data.start === null && data.end === null
      ? pick('အချိန်အားလုံး', 'All time', lang)
      : `${formatDateDisplay(data.start || '', lang)} — ${formatDateDisplay(data.end || '', lang)}`;

  const generalLabel = pick('အထွေထွေ', 'General', lang);
  // [v7.6.73] Reconcile rows foot separately: split the detail rows
  // into the main section (footing to income - expense = balance)
  // and the balance-adjustments section (footing only to its own
  // subtotal). Neither section's rows enter the other's total.
  const mainDetails = data.details.filter((r) => !r.isReconcile);
  const reconcileDetails = data.details.filter((r) => r.isReconcile);
  // [v7.6.78] The detail list is split into income and expense
  // sections: the same grouping/ordering rules as before
  // (groupStatementDetails), filtered by row type, income first.
  const incomeGroups = groupStatementDetails({ ...data, details: mainDetails.filter((r) => r.type === 'income') }, generalLabel);
  const expenseGroups = groupStatementDetails({ ...data, details: mainDetails.filter((r) => r.type === 'expense') }, generalLabel);
  const reconcileGroups = groupStatementDetails({ ...data, details: reconcileDetails }, generalLabel);
  const reconcileNet = reconcileDetails.reduce((s, r) => s + (r.type === 'income' ? r.amount : -r.amount), 0);

  // Donut geometry: pathLength=100 makes dash units whole percents;
  // dashoffset 25 starts the first slice at the top.
  const balanceClass = balanceClassOf(data.balance);
  const { incomeShare, expenseShare } = flowShares(data.income, data.expense);
  const incomePct = percentOf(data.income, data.income + data.expense);
  const expensePct = percentOf(data.expense, data.income + data.expense);
  const hasFlow = data.income + data.expense > 0;

  // [v7.6.50] Stacked-column chart: capped at 8 columns plus one
  // 'Other' column aggregating the tail, so labels stay readable on
  // a phone-width preview. Segments stack bottom-up in data order;
  // heights are proportional to the largest column total.
  const CHART_MAX_COLUMNS = 8;
  const CHART_W = 600;
  const CHART_H = 230;
  const CHART_SEGMENT_COLORS = [
    '#8806CE', '#047857', '#C2410C', '#0369A1', '#BE185D', '#4D7C0F',
    '#0F766E', '#B91C1C', '#B45309', '#1D4ED8', '#0E7490', '#57534E',
  ];
  // [v7.6.98] Segment colours resolve in one place: the 12-slot
  // canonical order above, so segment N always takes slot N.
  const chartSegmentColor = (idx: number): string =>
    CHART_SEGMENT_COLORS[idx % CHART_SEGMENT_COLORS.length];
  const chartOtherTail = data.categories.slice(CHART_MAX_COLUMNS);
  const chartOtherTotal = chartOtherTail.reduce((sum, c) => sum + c.total, 0);
  const chartOtherName = pickTpl('အခြား ({0} ကဏ္ဍ)', 'Other ({0} categories)', lang, chartOtherTail.length);
  const chartSource: ChartSourceColumn[] = [];
  for (const c of data.categories.slice(0, CHART_MAX_COLUMNS)) {
    const positive = c.subs.filter((s) => s.total > 0);
    chartSource.push({
      key: c.categoryId,
      name: c.name,
      total: c.total,
      percent: c.percent,
      subs: positive.length > 0
        ? positive.map((s) => ({ key: s.subCategoryId || 'general', name: s.name, total: s.total, percent: s.percent }))
        : [{ key: 'all', name: c.name, total: c.total, percent: null }],
    });
  }
  if (chartOtherTail.length > 0) {
    chartSource.push({
      key: '__other__',
      name: chartOtherName,
      total: chartOtherTotal,
      percent: percentOf(chartOtherTotal, data.expense),
      subs: [{ key: '__other__', name: chartOtherName, total: chartOtherTotal, percent: null }],
    });
  }
  const chartMax = Math.max(1, ...chartSource.map((c) => c.total));
  const chartBand = chartSource.length > 0 ? CHART_W / chartSource.length : CHART_W;
  const chartColW = Math.min(56, chartBand * 0.62);
  const chartLegend: { no: number; color: string; catName: string; name: string; total: number; percent: number | null }[] = [];
  let chartColorIdx = 0;
  const chartColumns: ChartColumn[] = chartSource.map((col, ci) => {
    const x = chartBand * ci + (chartBand - chartColW) / 2;
    let cursor = CHART_H;
    const segments: ChartSegment[] = col.subs.map((s) => {
      const h = (s.total / chartMax) * CHART_H;
      const y = cursor - h;
      cursor -= h;
      const color = chartSegmentColor(chartColorIdx);
      chartColorIdx += 1;
      const label: ChartSegment['label'] = h >= 34 ? 'full' : h >= 18 ? 'pct' : h >= 12 ? 'num' : 'none';
      let legendNo: number | null = null;
      if (label === 'num' || label === 'none') {
        legendNo = chartLegend.length + 1;
        chartLegend.push({ no: legendNo, color, catName: col.name, name: s.name, total: s.total, percent: s.percent });
      }
      return { key: `${col.key}::${s.key}`, name: s.name, total: s.total, percent: s.percent, color, x, y, h, label, legendNo };
    });
    return { key: col.key, name: col.name, total: col.total, percent: col.percent, segments };
  });

  return (
    <div className="stmt">
      {/* [v7.7.75] ပစ်တိုင်းထောင် (roly-poly doll, user order):
          original smooth SVG in the header corner only — floated,
          so tables, numbers and page breaks are untouched. */}
      <svg data-statement-doll="true" viewBox="0 0 40 52" role="presentation" aria-hidden="true"
        style={{ float: 'right', width: 44, height: 57, marginLeft: 10 }}>
        <defs>
          <radialGradient id="ngwe-doll-body" cx="0.35" cy="0.25" r="0.95">
            <stop offset="0" stopColor="#f87171" /><stop offset="0.6" stopColor="#dc2626" /><stop offset="1" stopColor="#991b1b" />
          </radialGradient>
          <radialGradient id="ngwe-doll-face" cx="0.4" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#fff1e0" /><stop offset="1" stopColor="#ffd9b3" />
          </radialGradient>
        </defs>
        <ellipse cx="20" cy="50" rx="11" ry="1.8" fill="rgba(120,53,15,0.18)" />
        {/* roly-poly body */}
        <path d="M20 16 C29 16 34.5 24 34.5 34 C34.5 44 28 49.5 20 49.5 C12 49.5 5.5 44 5.5 34 C5.5 24 11 16 20 16 Z" fill="url(#ngwe-doll-body)" />
        <path d="M6.2 36 Q20 41.5 33.8 36 Q33.2 40 31 42.8 Q20 47.5 9 42.8 Q6.8 40 6.2 36 Z" fill="#f59e0b" />
        <path d="M8.5 27 Q20 31.5 31.5 27" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="20" cy="33" r="3.2" fill="#fbbf24" stroke="#d97706" strokeWidth="0.7" />
        <path d="M20 30.8 L20.7 32.4 L22.4 32.6 L21.1 33.7 L21.5 35.4 L20 34.5 L18.5 35.4 L18.9 33.7 L17.6 32.6 L19.3 32.4 Z" fill="#b45309" />
        {/* little hands together */}
        <ellipse cx="16.6" cy="25.5" rx="2.4" ry="3" fill="url(#ngwe-doll-face)" transform="rotate(18 16.6 25.5)" />
        <ellipse cx="23.4" cy="25.5" rx="2.4" ry="3" fill="url(#ngwe-doll-face)" transform="rotate(-18 23.4 25.5)" />
        {/* head, thanaka cheeks, topknot */}
        <circle cx="20" cy="12.5" r="8.6" fill="url(#ngwe-doll-face)" />
        <path d="M11.6 11 C11.6 5.6 15.4 3.4 20 3.4 C24.6 3.4 28.4 5.6 28.4 11 C25.6 8.2 23 7.4 20 7.4 C17 7.4 14.4 8.2 11.6 11 Z" fill="#292524" />
        <circle cx="20" cy="2.8" r="2.7" fill="#292524" />
        <circle cx="20" cy="5.2" r="1.1" fill="#f59e0b" />
        <ellipse cx="14.6" cy="15" rx="2.2" ry="1.5" fill="#fde68a" opacity="0.95" />
        <ellipse cx="25.4" cy="15" rx="2.2" ry="1.5" fill="#fde68a" opacity="0.95" />
        <circle cx="17" cy="12.4" r="1" fill="#1c1917" /><circle cx="23" cy="12.4" r="1" fill="#1c1917" />
        <circle cx="17.35" cy="12.05" r="0.34" fill="#ffffff" /><circle cx="23.35" cy="12.05" r="0.34" fill="#ffffff" />
        <path d="M15.4 10.2 Q17 9.4 18.6 10.2 M21.4 10.2 Q23 9.4 24.6 10.2" stroke="#44403c" strokeWidth="0.8" strokeLinecap="round" fill="none" />
        <path d="M17.6 16 Q20 18.2 22.4 16 Q21.4 19.4 20 19.4 Q18.6 19.4 17.6 16 Z" fill="#be123c" />
      </svg>
      <h1 className="stmt-title">
        {pick('စာရင်းရှင်းတမ်း', 'Statement', lang)} — NgweSarYin
      </h1>
      <p className="stmt-meta">
        {periodLabel}
        <br />
        {walletScopeLabel}
        <br />
        {filterScopeLabel}
      </p>

      <h2 className="stmt-heading">
        {pick('ဝင်ငွေ၊ ထွက်ငွေ၊ လက်ကျန်', 'Income, expense & balance', lang)}
      </h2>
      <div className="stmt-donut-wrap">
        <svg
          className="stmt-donut"
          viewBox="0 0 120 120"
          role="img"
          aria-label={
            pickTpl('ဝင်ငွေ {0}၊ ထွက်ငွေ {1}', 'Income {0}, expense {1}', lang, pct(incomePct), pct(expensePct))
          }
        >
          <circle cx="60" cy="60" r="48" fill="none" stroke="#e2e8f0" strokeWidth="18" />
          {hasFlow && (
            <>
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#047857"
                strokeWidth="18"
                pathLength={100}
                strokeDasharray={`${incomeShare * 100} ${100 - incomeShare * 100}`}
                strokeDashoffset={25}
              />
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="#be123c"
                strokeWidth="18"
                pathLength={100}
                strokeDasharray={`${expenseShare * 100} ${100 - expenseShare * 100}`}
                strokeDashoffset={25 - incomeShare * 100}
              />
            </>
          )}
          <circle cx="60" cy="60" r="39.2" className={`stmt-donut-bg ${balanceClass}`} />
          <text x="60" y="58" textAnchor="middle" className={`stmt-donut-balance ${balanceClass}`}>
            {formatMMK(data.balance)}
          </text>
          <text x="60" y="72" textAnchor="middle" className="stmt-donut-label">
            {data.running ? pick('အသားတင်', 'Period net', lang) : pick('လက်ကျန်', 'Balance', lang)}
          </text>
        </svg>
        <div className="stmt-legend">
          <div className="stmt-legend-row">
            <span className="stmt-dot stmt-dot-income" />
            <span className="stmt-legend-name">{pick('ဝင်ငွေ', 'Income', lang)}</span>
            <span className="stmt-num stmt-income">+{formatMMK(data.income)}</span>
            <span className="stmt-num">{pct(incomePct)}</span>
          </div>
          <div className="stmt-legend-row">
            <span className="stmt-dot stmt-dot-expense" />
            <span className="stmt-legend-name">{pick('ထွက်ငွေ', 'Expense', lang)}</span>
            <span className="stmt-num stmt-expense">−{formatMMK(data.expense)}</span>
            <span className="stmt-num">{pct(expensePct)}</span>
          </div>
          <div className="stmt-legend-row">
            <span className="stmt-dot stmt-dot-balance" />
            <span className="stmt-legend-name">{data.running ? pick('အသားတင်', 'Period net', lang) : pick('လက်ကျန်', 'Balance', lang)}</span>
            <span className={`stmt-num stmt-balance-cell ${balanceClass}`}>{formatMMK(data.balance)}</span>
            <span className="stmt-num">—</span>
          </div>
        </div>
      </div>

      <h2 className="stmt-heading">
        {pick('ကဏ္ဍအလိုက် သုံးငွေ', 'Spending by category', lang)}
      </h2>
      {data.categories.length === 0 ? (
        <p className="stmt-empty">
          {pick('ဤကာလအတွင်း သုံးငွေ မရှိပါ', 'No spending in this period', lang)}
        </p>
      ) : (
        <div className="stmt-chart">
          <p className="stmt-chart-note">
            {pick('ကဏ္ဍ % = စုစုပေါင်းထွက်ငွေထဲမှ ဝေစု · ကဏ္ဍခွဲ % = မိခင်ကဏ္ဍထဲမှ ဝေစု', 'Category % = share of total expense · Sub-category % = share of its parent category', lang)}
          </p>
          <svg
            className="stmt-chart-svg"
            viewBox={`0 0 ${CHART_W} ${CHART_H}`}
            role="img"
            aria-label={pick('ကဏ္ဍအလိုက် သုံးငွေ ဂရပ်ဖ်', 'Spending by category chart', lang)}
          >
            <line x1={0} y1={CHART_H} x2={CHART_W} y2={CHART_H} stroke="#cbd5e1" strokeWidth={1} />
            {chartColumns.map((col) => col.segments.map((seg) => (
              <g key={seg.key}>
                <rect x={seg.x} y={seg.y} width={chartColW} height={Math.max(seg.h, seg.total > 0 ? 1 : 0)} fill={seg.color} />
                {seg.label === 'full' && (
                  <>
                    <text x={seg.x + chartColW / 2} y={seg.y + seg.h / 2 - 3} textAnchor="middle" className="stmt-chart-seg-text">
                      {truncateChartLabel(seg.name, Math.max(4, Math.floor(chartColW / 5.5)))}
                    </text>
                    <text x={seg.x + chartColW / 2} y={seg.y + seg.h / 2 + 11} textAnchor="middle" className="stmt-chart-seg-text">
                      {truncateChartLabel(formatLakhs(seg.total, lang), Math.max(4, Math.floor(chartColW / 5.5)))}
                    </text>
                  </>
                )}
                {seg.label === 'pct' && (
                  <text x={seg.x + chartColW / 2} y={seg.y + seg.h / 2 + 4} textAnchor="middle" className="stmt-chart-seg-text">
                    {pct(seg.percent)}
                  </text>
                )}
                {seg.label === 'num' && seg.legendNo !== null && (
                  <text x={seg.x + chartColW / 2} y={seg.y + seg.h / 2 + 4} textAnchor="middle" className="stmt-chart-seg-text">
                    {seg.legendNo}
                  </text>
                )}
              </g>
            )))}
          </svg>
          <div className="stmt-chart-labels" style={{ gridTemplateColumns: `repeat(${chartColumns.length}, minmax(0, 1fr))` }}>
            {chartColumns.map((col) => (
              <div key={col.key} className="stmt-chart-label" title={col.name}>
                <div className="stmt-chart-label-name">{col.name}</div>
                <div className="stmt-chart-label-num">{formatMMK(col.total)} · {pct(col.percent)}</div>
              </div>
            ))}
          </div>
          {chartLegend.length > 0 && (
            <div className="stmt-chart-legend">
              {chartLegend.map((entry) => (
                <div key={entry.no} className="stmt-chart-legend-row">
                  <span className="stmt-chart-swatch" style={{ background: entry.color }} />
                  <span className="stmt-chart-legend-no">{entry.no}.</span>
                  <span className="stmt-chart-legend-name">{entry.name === entry.catName ? entry.name : `${entry.catName} · ${entry.name}`}</span>
                  <span className="stmt-num">{formatMMK(entry.total)}</span>
                  <span className="stmt-num">{pct(entry.percent)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <h2 className="stmt-heading">
        {pick('အသေးစိတ်စာရင်း', 'Detailed records', lang)}
      </h2>
      {data.running ? (
        <RunningRows data={data} lang={lang} />
      ) : (
        <>
      <h3 className="stmt-heading">
        {pick('ဝင်ငွေစာရင်း', 'Income', lang)}
      </h3>
      {incomeGroups.length === 0 ? (
        <p className="stmt-empty">
          {pick('ဤကာလအတွင်း မှတ်တမ်းမရှိပါ', 'No records in this period', lang)}
        </p>
      ) : (
        <table className="stmt-table">
          <thead>
            <tr>
              <th scope="col">{pick('ရက်စွဲ', 'Date', lang)}</th>
              <th scope="col">{pick('အကြောင်းအရာ', 'Description', lang)}</th>
              <th scope="col" className="stmt-num">
                {pick('ပမာဏ', 'Amount', lang)}
              </th>
            </tr>
          </thead>
          <tbody>
            <DetailRows groups={incomeGroups} lang={lang} />
            <tr className="stmt-group-row">
              <th scope="row" colSpan={2}>
                {pick('ဝင်ငွေ စုစုပေါင်း', 'Income total', lang)}
              </th>
              <td className="stmt-num stmt-income">
                +{formatMMK(data.income)}
              </td>
            </tr>
          </tbody>
        </table>
      )}
      <h3 className="stmt-heading">
        {pick('ထွက်ငွေစာရင်း', 'Expense', lang)}
      </h3>
      {expenseGroups.length === 0 ? (
        <p className="stmt-empty">
          {pick('ဤကာလအတွင်း မှတ်တမ်းမရှိပါ', 'No records in this period', lang)}
        </p>
      ) : (
        <table className="stmt-table">
          <thead>
            <tr>
              <th scope="col">{pick('ရက်စွဲ', 'Date', lang)}</th>
              <th scope="col">{pick('အကြောင်းအရာ', 'Description', lang)}</th>
              <th scope="col" className="stmt-num">
                {pick('ပမာဏ', 'Amount', lang)}
              </th>
            </tr>
          </thead>
          <tbody>
            <DetailRows groups={expenseGroups} lang={lang} />
            <tr className="stmt-group-row">
              <th scope="row" colSpan={2}>
                {pick('ထွက်ငွေ စုစုပေါင်း', 'Expense total', lang)}
              </th>
              <td className="stmt-num stmt-expense">
                −{formatMMK(data.expense)}
              </td>
            </tr>
          </tbody>
        </table>
      )}
        </>
      )}
      {reconcileDetails.length > 0 && (
        <>
          <h2 className="stmt-heading">{pick('လက်ကျန်ငွေ ညှိချက်များ', 'Balance adjustments', lang)}</h2>
          <table className="stmt-table">
            <thead>
              <tr>
                <th scope="col">{pick('ရက်စွဲ', 'Date', lang)}</th>
                <th scope="col">{pick('အကြောင်းအရာ', 'Description', lang)}</th>
                <th scope="col" className="stmt-num">
                  {pick('ပမာဏ', 'Amount', lang)}
                </th>
              </tr>
            </thead>
            <tbody>
              <DetailRows groups={reconcileGroups} lang={lang} />
              <tr className="stmt-group-row">
                <th scope="row" colSpan={2}>
                  {pick('စုစုပေါင်း ညှိချက် (အသား)', 'Net balance adjustments', lang)}
                </th>
                <td className={`stmt-num ${reconcileNet >= 0 ? 'stmt-income' : 'stmt-expense'}`}>
                  {reconcileNet >= 0 ? '+' : '−'}
                  {formatMMK(Math.abs(reconcileNet))}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};
