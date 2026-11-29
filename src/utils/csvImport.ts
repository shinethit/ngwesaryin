// [v7.6.64] CSV import — pure parse / validate / dedupe / limit.
// Columns (design3): date, type, category, sub-category (optional),
// wallet, amount, note. Myanmar digits are accepted in amounts.
// Bad rows are never imported (counted with a reason each);
// duplicates — against existing records AND within the file — are
// skipped and counted; the user confirms the surviving rows before
// anything is written. Plan limits come from the caller (the limits
// table in initialData.ts, read by App — never hardcoded here):
// rows dated in the CURRENT calendar month count toward this
// month's limit; rows in other months do not, because the limit
// itself is per calendar month. Excess current-month rows are
// skipped and counted separately, never silently dropped.

import type { Category, Transaction, TransactionType, Wallet } from '../types';
import { parseMyanmarNumber } from './myanmarDigits';

export interface CsvImportRow {
  /** 1-based data-row number (header excluded), for messages. */
  rowNumber: number;
  date: string;
  type: TransactionType;
  category: string;
  subCategoryId?: string;
  walletId: string;
  amount: number;
  note?: string;
}

export interface CsvImportProblem {
  rowNumber: number;
  reason: string;
}

export interface CsvImportResult {
  /** Rows that passed every check and are within the plan limit. */
  valid: CsvImportRow[];
  /** Rows rejected for a bad date / amount / type / category / wallet. */
  invalid: CsvImportProblem[];
  /** Rows skipped because an identical record already exists (or appears twice in the file). */
  duplicates: CsvImportProblem[];
  /** Valid rows skipped because the current-month plan limit is full. */
  limitSkipped: CsvImportProblem[];
  /** Total data rows read (excluding the header and blank lines). */
  totalRows: number;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function isRealDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return (
    d.getFullYear() === Number(m[1]) &&
    d.getMonth() === Number(m[2]) - 1 &&
    d.getDate() === Number(m[3])
  );
}

function resolveType(raw: string): TransactionType | null {
  const v = raw.trim().toLowerCase();
  if (v === 'income' || v === 'ဝင်ငွေ' || v === 'ဝင်') return 'income';
  if (v === 'expense' || v === 'ထွက်ငွေ' || v === 'ထွက်') return 'expense';
  return null;
}

function foldName(value: string): string {
  return value.trim().toLowerCase();
}

function resolveCategory(
  raw: string,
  categories: readonly Category[],
  type: TransactionType,
): Category | null {
  const v = foldName(raw);
  if (!v) return null;
  return (
    categories.find((c) => c.id === raw.trim()) ||
    categories.find((c) => foldName(c.name) === v || foldName(c.nameEn) === v) ||
    categories.find(
      (c) => c.type === type && (foldName(c.name) === v || foldName(c.nameEn) === v),
    ) ||
    null
  );
}

function resolveWallet(
  raw: string,
  wallets: readonly Wallet[],
): Wallet | null {
  const v = foldName(raw);
  if (!v) return null;
  return (
    wallets.find((w) => w.id === raw.trim()) ||
    wallets.find((w) => foldName(w.name) === v || foldName(w.nameEn || '') === v) ||
    null
  );
}

function duplicateKey(row: CsvImportRow): string {
  return [row.date, row.type, row.category, row.subCategoryId || '', row.walletId, row.amount, row.note || '']
    .join('|');
}

function existingKey(t: Transaction): string {
  return [
    t.date,
    t.type,
    t.category,
    t.subCategoryId || '',
    t.walletId,
    Math.abs(Number(t.amount) || 0),
    t.note || '',
  ].join('|');
}

/**
 * Parse + validate a CSV file's text. The first non-blank line is
 * treated as a header when its first cell is not a date (the
 * design's header row: ရက်စွဲ, အမျိုးအစား, …); a headerless file
 * whose first row IS a date is read as data. At least the first
 * 6 columns must be present per row; the 7th (note) is optional.
 */
export function parseCsvImport(
  csvText: string,
  opts: {
    categories: readonly Category[];
    wallets: readonly Wallet[];
    existingTransactions: readonly Transaction[];
    /** Current plan's per-calendar-month limit, from the limits table. */
    maxTransactions: number;
    /** Today, for the current-month window (defaults to now). */
    today?: Date;
  },
): CsvImportResult {
  const lines = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const dataLines = lines.filter((l) => l.trim() !== '');
  let startIdx = 0;
  if (dataLines.length > 0) {
    const firstCells = parseCsvLine(dataLines[0]);
    // Header detection uses date SHAPE, not validity: a first data
    // row with an impossible date (2026-02-30) must be read as
    // data and rejected as a bad date — not silently swallowed
    // as if it were the header row.
    const firstCell = (firstCells[0] || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(firstCell)) startIdx = 1;
  }

  const now = opts.today ?? new Date();
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const existingThisMonth = opts.existingTransactions.filter(
    (t) => t.date && t.date.startsWith(monthPrefix),
  ).length;
  const existingKeys = new Set(opts.existingTransactions.map(existingKey));
  const seenKeys = new Set<string>();

  const result: CsvImportResult = {
    valid: [],
    invalid: [],
    duplicates: [],
    limitSkipped: [],
    totalRows: 0,
  };
  let currentMonthAccepted = 0;

  for (let i = startIdx; i < dataLines.length; i++) {
    const rowNumber = i - startIdx + 1;
    result.totalRows++;
    const cells = parseCsvLine(dataLines[i]);
    const [dateRaw = '', typeRaw = '', catRaw = '', subRaw = '', walletRaw = '', amountRaw = '', noteRaw = ''] = cells;
    const fail = (reason: string) => {
      result.invalid.push({ rowNumber, reason });
    };

    if (cells.length < 6) {
      fail('ကော်လံ မပြည့်ပါ');
      continue;
    }
    if (!isRealDate(dateRaw.trim())) {
      fail('ရက်စွဲ မှား');
      continue;
    }
    const type = resolveType(typeRaw);
    if (!type) {
      fail('အမျိုးအစား မှား');
      continue;
    }
    const category = resolveCategory(catRaw, opts.categories, type);
    if (!category) {
      fail('ကဏ္ဍ မတွေ့ပါ');
      continue;
    }
    let subCategoryId: string | undefined;
    if (subRaw.trim()) {
      const sub = (category.subCategories || []).find(
        (s) => s.id === subRaw.trim() || foldName(s.name) === foldName(subRaw) || foldName(s.nameEn) === foldName(subRaw),
      );
      if (!sub) {
        fail('ကဏ္ဍခွဲ မတွေ့ပါ');
        continue;
      }
      subCategoryId = sub.id;
    }
    // [v7.6.64 repair] A NAMED wallet that matches no wallet (by
    // id or name) is an INVALID row: silently falling back to the
    // first wallet put the money in the wrong wallet. An EMPTY
    // wallet cell keeps the existing first-wallet fallback below.
    if (walletRaw.trim() && !resolveWallet(walletRaw, opts.wallets)) {
      fail('ပိုက်ဆံအိတ် မတွေ့ပါ');
      continue;
    }
    const wallet = resolveWallet(walletRaw, opts.wallets) || opts.wallets[0];
    if (!wallet) {
      fail('ပိုက်ဆံအိတ် မတွေ့ပါ');
      continue;
    }
    const amount = parseMyanmarNumber(amountRaw);
    if (!Number.isFinite(amount) || amount <= 0) {
      fail('ပမာဏ မှား');
      continue;
    }

    const row: CsvImportRow = {
      rowNumber,
      date: dateRaw.trim(),
      type,
      category: category.id,
      ...(subCategoryId ? { subCategoryId } : {}),
      walletId: wallet.id,
      amount: Math.abs(amount),
      note: noteRaw || undefined,
    };
    const key = duplicateKey(row);
    if (existingKeys.has(key) || seenKeys.has(key)) {
      result.duplicates.push({ rowNumber, reason: 'ထပ်နေ — ကျော်မည်' });
      continue;
    }
    seenKeys.add(key);

    if (row.date.startsWith(monthPrefix)) {
      if (existingThisMonth + currentMonthAccepted >= opts.maxTransactions) {
        result.limitSkipped.push({ rowNumber, reason: 'လစဉ် ကန့်သတ် ပြည့်နေ' });
        continue;
      }
      currentMonthAccepted++;
    }
    result.valid.push(row);
  }
  return result;
}
