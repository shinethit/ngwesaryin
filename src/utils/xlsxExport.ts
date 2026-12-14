// [v7.6.64] Real .xlsx export — a genuine spreadsheet file that
// opens in Excel, NOT a CSV renamed .xlsx. No new dependency: the
// .xlsx (ZIP + XML) is built with stdlib only. ZIP entries are
// STORED (no compression), which is valid ZIP and opens in Excel;
// implementing DEFLATE by hand was not needed. CRC-32 is computed
// here (the standard table-driven algorithm) because STORED entries
// still carry a CRC. Columns match the CSV export exactly (design:
// "CSV နဲ့ ကော်လံ အတူတူပါ") and reuse buildCsvExportData's rows and
// labels, so the two exports can never drift apart.

import type { CsvExportData } from './csvExport';

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const encoder = new TextEncoder();

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** Minimal ZIP writer: STORED entries only, one central directory. */
export function buildZip(entries: ZipEntry[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const pushU16 = (arr: number[], v: number) => {
    arr.push(v & 0xff, (v >> 8) & 0xff);
  };
  const pushU32 = (arr: number[], v: number) => {
    arr.push(v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >> 24) & 0xff);
  };
  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const local: number[] = [];
    pushU32(local, 0x04034b50); // local file header signature
    pushU16(local, 20); // version needed
    pushU16(local, 0x0800); // UTF-8 filename flag
    pushU16(local, 0); // method: STORED
    pushU16(local, 0); // mod time
    pushU16(local, 0); // mod date
    pushU32(local, crc);
    pushU32(local, entry.data.length);
    pushU32(local, entry.data.length);
    pushU16(local, nameBytes.length);
    pushU16(local, 0); // extra length
    const localHeader = new Uint8Array([...local, ...nameBytes]);
    chunks.push(localHeader, entry.data);

    const cd: number[] = [];
    pushU32(cd, 0x02014b50); // central directory signature
    pushU16(cd, 20); // version made by
    pushU16(cd, 20); // version needed
    pushU16(cd, 0x0800);
    pushU16(cd, 0);
    pushU16(cd, 0);
    pushU16(cd, 0);
    pushU32(cd, crc);
    pushU32(cd, entry.data.length);
    pushU32(cd, entry.data.length);
    pushU16(cd, nameBytes.length);
    pushU16(cd, 0);
    pushU16(cd, 0);
    pushU16(cd, 0);
    pushU16(cd, 0);
    pushU32(cd, 0); // external attrs
    pushU32(cd, offset);
    central.push(new Uint8Array([...cd, ...nameBytes]));
    offset += localHeader.length + entry.data.length;
  }
  const cdStart = offset;
  let cdSize = 0;
  for (const c of central) {
    chunks.push(c);
    cdSize += c.length;
  }
  const eocd: number[] = [];
  pushU32(eocd, 0x06054b50);
  pushU16(eocd, 0);
  pushU16(eocd, 0);
  pushU16(eocd, entries.length);
  pushU16(eocd, entries.length);
  pushU32(eocd, cdSize);
  pushU32(eocd, cdStart);
  pushU16(eocd, 0);
  chunks.push(new Uint8Array(eocd));

  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

const HEADERS = [
  'Date (ရက်စွဲ)',
  'Type (အမျိုးအစား)',
  'Category (ခေါင်းစဉ်)',
  'Sub-Category (ကဏ္ဍခွဲ)',
  'Wallet (ပိုက်ဆံအိတ်)',
  'Amount (ပမာဏ MMK)',
  'Note (မှတ်ချက်)',
];

/**
 * Build the .xlsx bytes for the same rows/labels the CSV export
 * uses. Text goes through shared strings; amounts are real
 * numbers. Returns the raw file bytes (the caller downloads them).
 */
export function buildXlsxBytes(data: CsvExportData): Uint8Array {
  const strings: string[] = [];
  const stringIndex = new Map<string, number>();
  // [v7.6.64 repair] OOXML `count` is the TOTAL number of string
  // cell references, not the unique-string count (that is
  // `uniqueCount`). Every shared() call IS one string cell, so the
  // call count is the total — including repeated values.
  let totalStringRefs = 0;
  const shared = (value: string): number => {
    totalStringRefs++;
    const existing = stringIndex.get(value);
    if (existing !== undefined) return existing;
    const idx = strings.length;
    strings.push(value);
    stringIndex.set(value, idx);
    return idx;
  };

  const rowsXml: string[] = [];
  const headerRow = HEADERS.map((h, i) => {
    const col = String.fromCharCode(65 + i);
    return `<c r="${col}1" t="s" s="1"><v>${shared(h)}</v></c>`;
  }).join('');
  rowsXml.push(`<row r="1">${headerRow}</row>`);

  data.rows.forEach((t, rowIdx) => {
    const r = rowIdx + 2;
    const typeLabel = t.type === 'income' ? 'ဝင်ငွေ (Income)' : 'ထွက်ငွေ (Expense)';
    const categoryLabel = data.catLabels[t.category] || t.category;
    const subLabel = (t.subCategoryId && data.subCatLabels[t.subCategoryId]) || '-';
    const walletLabel = data.walletLabels[t.walletId] || t.walletId;
    const note = t.note || '';
    const cells = [
      `<c r="A${r}" t="s"><v>${shared(t.date)}</v></c>`,
      `<c r="B${r}" t="s"><v>${shared(typeLabel)}</v></c>`,
      `<c r="C${r}" t="s"><v>${shared(categoryLabel)}</v></c>`,
      `<c r="D${r}" t="s"><v>${shared(subLabel)}</v></c>`,
      `<c r="E${r}" t="s"><v>${shared(walletLabel)}</v></c>`,
      `<c r="F${r}"><v>${Math.round((Number(t.amount) || 0) * ((data.walletRates||{})[t.walletId] || 1))}</v></c>`,
      `<c r="G${r}" t="s"><v>${shared(note)}</v></c>`,
    ].join('');
    rowsXml.push(`<row r="${r}">${cells}</row>`);
  });

  const sharedStringsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totalStringRefs}" uniqueCount="${strings.length}">` +
    strings.map((s) => `<si><t xml:space="preserve">${xmlEscape(s)}</t></si>`).join('') +
    `</sst>`;

  const sheetXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetData>${rowsXml.join('')}</sheetData></worksheet>`;

  const workbookXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets><sheet name="Transactions" sheetId="1" r:id="rId1"/></sheets></workbook>`;

  const contentTypesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `</Types>`;

  const relsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`;

  const workbookRelsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>` +
    `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `</Relationships>`;

  const stylesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts><font><b/></font><font/></fonts>` +
    `<fills><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
    `<borders><border/></borders><cellStyleXfs><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
    `<cellStyles><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
    `</styleSheet>`;

  const toBytes = (s: string) => encoder.encode(s);
  return buildZip([
    { name: '[Content_Types].xml', data: toBytes(contentTypesXml) },
    { name: '_rels/.rels', data: toBytes(relsXml) },
    { name: 'xl/workbook.xml', data: toBytes(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: toBytes(workbookRelsXml) },
    { name: 'xl/worksheets/sheet1.xml', data: toBytes(sheetXml) },
    { name: 'xl/sharedStrings.xml', data: toBytes(sharedStringsXml) },
    { name: 'xl/styles.xml', data: toBytes(stylesXml) },
  ]);
}

/** Download the built bytes as an .xlsx file (browser only). */
export function downloadXlsxFile(data: CsvExportData): void {
  const bytes = buildXlsxBytes(data);
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `ngwe-sar-yin-transactions-${new Date().toISOString().split('T')[0]}.xlsx`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
