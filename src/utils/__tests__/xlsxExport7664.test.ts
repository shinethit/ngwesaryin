// [v7.6.64] Real .xlsx export: stdlib-only ZIP + XML, no new
// dependency. Tests prove the bytes are a genuine workbook
// (ZIP magic, workbook + sheet + shared-strings parts, amounts
// stored as numbers), not a CSV renamed .xlsx.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildXlsxBytes } from '../xlsxExport';
import type { CsvExportData } from '../csvExport';
import type { Transaction } from '../../types';

const DATA_SRC = readFileSync(
  new URL('../../components/DataManagementView.tsx', import.meta.url),
  'utf8',
);

// Rows are plain Transactions; labels come from the maps, exactly
// as buildCsvExportData produces them for the CSV path.
const data: CsvExportData = {
  rows: [
    {
      id: 'tx1',
      type: 'expense',
      amount: 5000,
      category: 'food',
      subCategoryId: 'lunch',
      walletId: 'w1',
      date: '2026-11-20',
      note: 'noodle',
      createdAt: 0,
    },
    {
      id: 'tx2',
      type: 'income',
      amount: 100000,
      category: 'salary',
      walletId: 'w2',
      date: '2026-11-21',
      createdAt: 0,
    },
  ] as Transaction[],
  catLabels: { food: 'Food (Food)', salary: 'Salary (Salary)' },
  walletLabels: { w1: 'Cash', w2: 'Bank' },
  subCatLabels: { lunch: 'Lunch (Lunch)' },
};

function zipParts(bytes: Uint8Array): Map<string, Uint8Array> {
  // Minimal STORED-entry ZIP reader (matches the writer in
  // xlsxExport: no compression, no data descriptors).
  const parts = new Map<string, Uint8Array>();
  let off = 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = new TextDecoder();
  while (off + 30 <= bytes.length && view.getUint32(off, true) === 0x04034b50) {
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const size = view.getUint32(off + 18, true);
    const name = text.decode(bytes.subarray(off + 30, off + 30 + nameLen));
    const start = off + 30 + nameLen + extraLen;
    parts.set(name, bytes.subarray(start, start + size));
    off = start + size;
  }
  return parts;
}

describe('buildXlsxBytes', () => {
  it('starts with the ZIP magic and is not CSV text', () => {
    const bytes = buildXlsxBytes(data);
    expect(bytes[0]).toBe(0x50); // 'P'
    expect(bytes[1]).toBe(0x4b); // 'K'
    expect(new TextDecoder().decode(bytes.subarray(0, 30))).not.toContain('Date,Type');
  });

  it('contains a workbook, a sheet and shared strings', () => {
    const parts = zipParts(buildXlsxBytes(data));
    expect([...parts.keys()]).toEqual(
      expect.arrayContaining([
        '[Content_Types].xml',
        'xl/workbook.xml',
        'xl/worksheets/sheet1.xml',
        'xl/sharedStrings.xml',
        'xl/styles.xml',
      ]),
    );
    const text = new TextDecoder();
    expect(text.decode(parts.get('xl/workbook.xml')!)).toContain('<sheet');
    expect(text.decode(parts.get('xl/worksheets/sheet1.xml')!)).toContain('<sheetData>');
  });

  it('stores the header row and the amounts as numbers', () => {
    const parts = zipParts(buildXlsxBytes(data));
    const text = new TextDecoder();
    const strings = text.decode(parts.get('xl/sharedStrings.xml')!);
    for (const header of ['Date', 'Type', 'Category', 'Sub-Category', 'Wallet', 'Amount', 'Note']) {
      expect(strings).toContain(header);
    }
    const sheet = text.decode(parts.get('xl/worksheets/sheet1.xml')!);
    expect(sheet).toContain('<v>5000</v>');
    expect(sheet).toContain('<v>100000</v>');
    // Notes are shared strings, so the literal text lives in the
    // shared-strings part, referenced by index from the sheet.
    expect(strings).toContain('noodle');
    expect(strings).toContain('Salary');
  });

  it('handles empty data with headers only', () => {
    const parts = zipParts(buildXlsxBytes({ ...data, rows: [] }));
    const text = new TextDecoder();
    expect(text.decode(parts.get('xl/worksheets/sheet1.xml')!)).toContain('<row r="1"');
  });

  it('sharedStrings count is the TOTAL string-cell count, uniqueCount the distinct count', () => {
    // [v7.6.64 repair] Two rows sharing date/type/category/wallet/
    // note: 7 header + 6 + 6 = 19 string cells, but only 13
    // distinct strings. The old code wrote count == uniqueCount.
    const repeated: CsvExportData = {
      rows: [
        {
          id: 'r1',
          type: 'expense',
          amount: 1000,
          category: 'food',
          walletId: 'w1',
          date: '2026-11-20',
          note: 'same',
          createdAt: 0,
        },
        {
          id: 'r2',
          type: 'expense',
          amount: 2000,
          category: 'food',
          walletId: 'w1',
          date: '2026-11-20',
          note: 'same',
          createdAt: 0,
        },
      ] as Transaction[],
      catLabels: { food: 'Food (Food)' },
      walletLabels: { w1: 'Cash' },
      subCatLabels: {},
    };
    const parts = zipParts(buildXlsxBytes(repeated));
    const text = new TextDecoder();
    const stringsXml = text.decode(parts.get('xl/sharedStrings.xml')!);
    expect(stringsXml).toContain('count="19"');
    expect(stringsXml).toContain('uniqueCount="13"');
    // Cross-check: the sheet really has 19 shared-string cells.
    const sheet = text.decode(parts.get('xl/worksheets/sheet1.xml')!);
    expect((sheet.match(/t="s"/g) || []).length).toBe(19);
  });
});

describe('xlsx wiring', () => {
  it('DataManagementView offers a real Excel export beside CSV', () => {
    expect(DATA_SRC).toContain('downloadXlsxFile');
    expect(DATA_SRC).toContain('btn-export-xlsx');
    expect(DATA_SRC).toContain('အစစ်အမှန် Excel ဖိုင်ပါ');
  });
});
