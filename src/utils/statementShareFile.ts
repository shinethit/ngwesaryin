// [v7.6.72] iOS standalone print fix — share/save the statement as a
// self-contained HTML file. An installed PWA on iPhone has no print
// sheet, so window.print() is a silent no-op there and the overlay's
// Print button was dead. In a print-blocked environment the overlay
// offers this file instead: the SAME StatementPrintView component
// is serialised with renderToStaticMarkup, so the file's figures
// are identical to the on-screen statement by construction —
// there is no second aggregation path and no hand-copied markup.
// [v7.6.73] The balance-adjustments section flows through the same
// component, so the shared/saved file carries it too.
// The document carries its own CSS (a frozen copy of the .stmt
// rules from src/index.css, plus a standalone body shell) so it
// renders correctly opened on its own in Files/Safari. React
// escapes every user-controlled string in the markup, so labels,
// notes and scope text cannot break out of the document.
// No new dependencies: renderToStaticMarkup ships with react-dom.
import { createElement } from 'react';
// NOTE: import from 'react-dom/server.browser', NEVER from
// 'react-dom/server'. vite.config.ts aliases 'react-dom/server'
// to react-dom/server.js, which is the NODE build — bundling it
// crashes the whole app at startup in the browser
// ("TextEncoder is not a constructor" from the node bundle's
// module evaluation). The explicit server.browser subpath
// resolves to the browser build, which is safe to bundle.
import { renderToStaticMarkup } from 'react-dom/server.browser';
import { StatementPrintView } from '../components/StatementPrintView';
import type { StatementData } from './statementData';
import type { Lang } from './i18n';
import { pick } from './i18nText';

/**
 * Frozen copy of the .stmt rules from src/index.css (the block
 * starting `.stmt {`, through `.stmt-chart-legend-name`, including
 * the [v7.6.78] item sub-row rules after `.stmt-split`), plus the
 * standalone shell: body padding, the app's Myanmar font stack,
 * and @page A4 so the saved file prints paginated from Safari.
 * If the app's statement styles change, this copy is updated
 * deliberately — a statement file already shared must keep
 * rendering, so the snapshot is a feature, not drift. The test
 * suite pins that every .stmt-* class StatementPrintView uses
 * has a rule here.
 */
const STATEMENT_CSS = `
body {
  margin: 0;
  padding: 24px;
  background: #fff;
  color: #000;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  font-family: 'Pyidaungsu', 'Padauk', 'Noto Sans Myanmar', 'Noto Sans Thai', 'Thonburi', 'Noto Sans SC', 'PingFang SC', 'Heiti SC', system-ui, sans-serif;
}
@page {
  size: A4;
  margin: 12mm;
}
.stmt {
  color: #000;
  background: #fff;
  font-size: 12px;
  line-height: 1.45;
}

.stmt .stmt-title {
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 4px;
}

.stmt .stmt-meta {
  margin: 0 0 12px;
  color: #444;
}

.stmt .stmt-heading {
  font-size: 14px;
  font-weight: 800;
  margin: 16px 0 6px;
  break-after: avoid;
  page-break-after: avoid;
}

.stmt .stmt-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0 0 8px;
}

.stmt .stmt-table th,
.stmt .stmt-table td {
  border-bottom: 1px solid #bbb;
  padding: 4px 6px;
  text-align: left;
  vertical-align: top;
}

.stmt .stmt-table thead {
  display: table-header-group;
}

.stmt .stmt-table tr {
  break-inside: avoid;
  page-break-inside: avoid;
}

.stmt .stmt-num {
  text-align: right;
  white-space: nowrap;
}

.stmt .stmt-nowrap {
  white-space: nowrap;
}

.stmt .stmt-income {
  color: #047857;
}

.stmt .stmt-expense {
  color: #be123c;
}

.stmt .stmt-donut-bg {
  stroke: none;
}

.stmt .stmt-balance-cell {
  padding: 1px 6px;
  border-radius: 6px;
  font-weight: 700;
}

.stmt .stmt-balance-negative {
  background: #fee2e2;
  color: #be123c;
  fill: #fee2e2;
}

.stmt .stmt-balance-low {
  background: #fef08a;
  color: #be123c;
  fill: #fef08a;
}

.stmt .stmt-balance-high {
  background: #dcfce7;
  color: #047857;
  fill: #dcfce7;
}

/* [v7.7.63] Running-balance table: one extra nowrap column must
   still fit a 390px phone preview and A4 — slightly smaller type
   and tighter cells in THIS table only, description wraps, never
   a horizontal scroll. */
.stmt .stmt-table-running {
  font-size: 11px;
}

.stmt .stmt-table-running th,
.stmt .stmt-table-running td {
  padding: 4px;
  overflow-wrap: anywhere;
}

.stmt .stmt-group-row th {
  background: #eee;
  font-weight: 700;
  break-after: avoid;
  page-break-after: avoid;
}

.stmt .stmt-subhead-row th {
  background: #f8fafc;
  font-weight: 700;
  break-after: avoid;
  page-break-after: avoid;
}

.stmt .stmt-empty {
  color: #444;
  margin: 0 0 8px;
}

.stmt .stmt-split {
  color: #444;
}

.stmt .stmt-item-row td {
  font-size: 11px;
}

.stmt .stmt-item-row td:nth-child(2) {
  padding-left: 22px;
}

.stmt .stmt-item-label {
  color: #444;
}

.stmt .stmt-item-detail {
  color: #64748b;
}

.stmt .stmt-donut-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 0 0 8px;
  break-inside: avoid;
  page-break-inside: avoid;
}

.stmt .stmt-donut {
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.stmt .stmt-donut-balance {
  font-size: 10px;
  font-weight: 800;
  fill: #000;
}

.stmt .stmt-donut-balance.stmt-balance-negative,
.stmt .stmt-donut-balance.stmt-balance-low {
  fill: #be123c;
}

.stmt .stmt-donut-balance.stmt-balance-high {
  fill: #047857;
}

.stmt .stmt-donut-label {
  font-size: 8px;
  fill: #444;
}

.stmt .stmt-legend {
  flex: 1;
  min-width: 0;
}

.stmt .stmt-legend-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 0;
  border-bottom: 1px solid #ddd;
}

.stmt .stmt-legend-row:last-child {
  border-bottom: none;
}

.stmt .stmt-dot {
  width: 9px;
  height: 9px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.stmt .stmt-dot-income {
  background: #047857;
}

.stmt .stmt-dot-expense {
  background: #be123c;
}

.stmt .stmt-dot-balance {
  background: #94a3b8;
}

.stmt .stmt-legend-name {
  flex: 1;
  min-width: 0;
}

.stmt .stmt-legend-row .stmt-num {
  min-width: 52px;
}

.stmt .stmt-chart-note {
  color: #444;
  margin: 0 0 8px;
}

.stmt .stmt-chart {
  break-inside: avoid;
  page-break-inside: avoid;
}

.stmt .stmt-chart-svg {
  display: block;
  width: 100%;
  height: auto;
}

.stmt .stmt-chart-seg-text {
  fill: #fff;
  font-size: 11px;
  font-weight: 700;
}

.stmt .stmt-chart-labels {
  display: grid;
  gap: 8px;
  margin-top: 6px;
}

.stmt .stmt-chart-label {
  min-width: 0;
  text-align: center;
}

.stmt .stmt-chart-label-name {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: break-word;
}

.stmt .stmt-chart-label-num {
  font-size: 10px;
  color: #334155;
  line-height: 1.35;
  white-space: normal;
  overflow-wrap: break-word;
}

.stmt .stmt-chart-legend {
  margin-top: 8px;
}

.stmt .stmt-chart-legend-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11px;
  margin: 0 0 3px;
}

.stmt .stmt-chart-swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: none;
  align-self: center;
}

.stmt .stmt-chart-legend-no {
  font-weight: 700;
  color: #475569;
  flex: none;
}

.stmt .stmt-chart-legend-name {
  flex: 1;
  min-width: 0;
}
`;

export function statementDocumentTitle(lang: Lang): string {
  return pick('စာရင်းရှင်းတမ်း — NgweSarYin', 'Statement — NgweSarYin', lang);
}

/** Complete standalone HTML document for the statement. */
export function buildStatementHtml(
  data: StatementData,
  lang: Lang,
  walletScopeLabel: string,
  filterScopeLabel: string,
): string {
  const markup = renderToStaticMarkup(
    createElement(StatementPrintView, { data, lang, walletScopeLabel, filterScopeLabel }),
  );
  return [
    '<!DOCTYPE html>',
    `<html lang="${lang === 'zh' ? 'zh-CN' : lang}">`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${statementDocumentTitle(lang)}</title>`,
    `<style>${STATEMENT_CSS}</style>`,
    '</head>',
    '<body>',
    markup,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

/**
 * Filesystem-safe file name from the statement bounds:
 * ngwesaryin-statement-20261101-20261130.html, a single bound
 * alone, or ngwesaryin-statement-all-time.html when unbounded.
 */
export function statementFileName(
  data: Pick<StatementData, 'start' | 'end'>,
): string {
  const compact = (d: string | null): string | null =>
    d ? d.replace(/[^0-9]/g, '') : null;
  const s = compact(data.start);
  const e = compact(data.end);
  const period = s && e ? `${s}-${e}` : (s ?? e ?? 'all-time');
  return `ngwesaryin-statement-${period}.html`;
}

/** Minimal structural types so the branch logic is unit-testable
    without a DOM: the component passes the real globals. */
export interface ShareCapableNavigator {
  canShare?: (data: { files: File[] }) => boolean;
  share?: (data: { files: File[]; title?: string }) => Promise<unknown>;
}

export interface DownloadDocument {
  createElement: (tag: 'a') => {
    href: string;
    download: string;
    click: () => void;
    remove: () => void;
  };
  body: { appendChild: (el: unknown) => void };
}

export interface ObjectUrlProvider {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

export interface StatementShareDeps {
  navigatorObj?: ShareCapableNavigator | null;
  documentObj?: DownloadDocument | null;
  urlObj?: ObjectUrlProvider | null;
  fileCtor?: (new (parts: BlobPart[], name: string, opts: { type: string }) => File) | null;
}

/**
 * Share the statement file via the system share sheet when the
 * platform can share files (the iOS PWA case), otherwise fall
 * back to an anchor download. Must be called synchronously from
 * the tap handler up to the share() call so the user gesture is
 * preserved. A share() rejection (including a dismissed sheet)
 * propagates to the caller, which shows a visible error — never
 * silent. The download fallback revokes its object URL after a
 * short delay so the download is not cut off.
 */
export async function shareOrDownloadStatementFile(
  args: { data: StatementData; lang: Lang; walletScopeLabel: string; filterScopeLabel: string },
  deps: StatementShareDeps = {},
): Promise<'shared' | 'downloaded'> {
  const html = buildStatementHtml(args.data, args.lang, args.walletScopeLabel, args.filterScopeLabel);
  const filename = statementFileName(args.data);
  const FileCtor = deps.fileCtor ?? File;
  const file = new FileCtor([html], filename, { type: 'text/html' });
  const nav = deps.navigatorObj ?? (typeof navigator !== 'undefined' ? navigator : null);
  if (
    nav &&
    typeof nav.canShare === 'function' &&
    typeof nav.share === 'function' &&
    nav.canShare({ files: [file] })
  ) {
    await nav.share({ files: [file], title: statementDocumentTitle(args.lang) });
    return 'shared';
  }
  const urlObj = deps.urlObj ?? URL;
  // The real Document satisfies DownloadDocument structurally;
  // the cast keeps the fake-document tests type-checking too.
  const doc = (deps.documentObj ?? document) as unknown as DownloadDocument;
  const objectUrl = urlObj.createObjectURL(file);
  const a = doc.createElement('a');
  a.href = objectUrl;
  a.download = filename;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => urlObj.revokeObjectURL(objectUrl), 1000);
  return 'downloaded';
}
