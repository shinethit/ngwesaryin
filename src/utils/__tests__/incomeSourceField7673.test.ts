// [v7.6.73] Income "Received from" source field: a dedicated
// optional Transaction.source key, restored verbatim on edit,
// reset on fresh open, displayed on Records (including source-only
// Line 3) and Global Search, used as the statement detail label
// when a record has no items and no note. Negative pins: the source
// never feeds item learning, never enters the CSV/XLSX export
// shape, and is never prefixed onto the note. Sources are read via
// new URL(..., import.meta.url): NO path comparisons, so no Windows
// separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildStatementData } from '../statementData';
import { getAllItemSuggestions } from '../itemIntelligence';
import type { Category, Transaction } from '../../types';

const TYPES_SRC = readFileSync(new URL('../../types.ts', import.meta.url), 'utf8');
const MODAL_SRC = readFileSync(
  new URL('../../components/TransactionModal.tsx', import.meta.url),
  'utf8',
);
const TX_SRC = readFileSync(
  new URL('../../components/TransactionsView.tsx', import.meta.url),
  'utf8',
);
const GS_SRC = readFileSync(
  new URL('../../components/GlobalSearchModal.tsx', import.meta.url),
  'utf8',
);
const STMT_SRC = readFileSync(new URL('../statementData.ts', import.meta.url), 'utf8');
const FORMATTERS_SRC = readFileSync(new URL('../formatters.ts', import.meta.url), 'utf8');
const XLSX_SRC = readFileSync(new URL('../xlsxExport.ts', import.meta.url), 'utf8');

describe('source field shape + lifecycle (v7.6.73)', () => {
  it('Transaction declares an optional string source', () => {
    expect(TYPES_SRC).toContain('source?: string | null;');
    expect(TYPES_SRC).toContain('Income "Received from"');
  });

  it('edit restores the stored source verbatim; fresh open resets it', () => {
    expect(MODAL_SRC).toContain("setSourceInput(editTransaction.source || '');");
    expect(MODAL_SRC).toContain("setSourceInput('');");
    expect(MODAL_SRC).toContain('const [sourceInput, setSourceInput] = useState');
  });

  it('the note is never prefixed with the source', () => {
    expect(MODAL_SRC).toContain('let finalNote: string | undefined = extraNote.trim() || undefined;');
    expect(MODAL_SRC).not.toContain('sourceInput.trim() + ');
    expect(MODAL_SRC).not.toContain('[ဘယ်ကရလဲ]');
  });
});

describe('source display surfaces (v7.6.73)', () => {
  it('Records list renders the source span and counts it for Line 3', () => {
    expect(TX_SRC).toContain('· {t.source}');
    expect(TX_SRC).toContain('!!t.source ||');
  });

  it('Global Search matches and renders the source', () => {
    expect(GS_SRC).toContain("const source = (t.source || '').toLowerCase();");
    expect(GS_SRC).toContain('source.includes(q) ||');
    expect(GS_SRC).toContain('· {t.source}');
  });

  it('statement detailLabel returns the source for a sourced, note-less, item-less income record', () => {
    const data = buildStatementData({
      transactions: [
        {
          id: 'src-1',
          type: 'income',
          amount: 50000,
          category: 'cat_salary',
          walletId: 'w1',
          date: '2026-12-01',
          source: 'အလုပ်ရှင်',
          createdAt: 1,
        } as Transaction,
      ],
      categories: [{ id: 'cat_salary', name: 'လစာ', nameEn: 'Salary', type: 'income' } as Category],
      convertAmount: (_t, amt) => amt,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.details).toHaveLength(1);
    expect(data.details[0].label).toBe('အလုပ်ရှင်');
    expect(STMT_SRC).toContain('const src = tx.source?.trim();');
  });

  it('when both note and source exist, the statement shows the note', () => {
    const data = buildStatementData({
      transactions: [
        {
          id: 'both-1',
          type: 'income',
          amount: 50000,
          category: 'cat_salary',
          walletId: 'w1',
          date: '2026-12-01',
          note: 'ဒီဇင်ဘာ လစာ',
          source: 'အလုပ်ရှင်',
          createdAt: 1,
        } as Transaction,
      ],
      categories: [{ id: 'cat_salary', name: 'လစာ', nameEn: 'Salary', type: 'income' } as Category],
      convertAmount: (_t, amt) => amt,
      start: null,
      end: null,
      lang: 'my',
    });
    expect(data.details[0].label).toBe('ဒီဇင်ဘာ လစာ');
  });
});

describe('source negative pins (v7.6.73)', () => {
  it('the source never feeds item learning, while the note still does', () => {
    const suggestions = getAllItemSuggestions(
      [
        {
          id: 's1',
          type: 'income',
          amount: 50000,
          category: 'cat_salary',
          walletId: 'w1',
          date: '2026-12-01',
          note: 'လစာ',
          source: 'အလုပ်ရှင်ထံမှ',
          createdAt: 1,
        } as Transaction,
      ],
      [],
    );
    expect(suggestions.map((s) => s.name)).toContain('လစာ');
    expect(suggestions.map((s) => s.name)).not.toContain('အလုပ်ရှင်ထံမှ');
  });

  it('CSV/XLSX exports keep their 7-column shape with no source column', () => {
    expect(FORMATTERS_SRC).not.toContain("'source'");
    expect(FORMATTERS_SRC).not.toContain('"source"');
    expect(XLSX_SRC).not.toContain("'source'");
    expect(XLSX_SRC).not.toContain('"source"');
  });
});
