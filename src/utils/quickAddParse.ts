// [v7.7.4] WiseFlow #5 — TYPED Quick Add parser (rule-based only).
// No voice, no LLM. The parser only PROPOSES amount / type /
// category / note from typed text; the UI always shows an editable
// confirm step and nothing is saved until the user taps Save.
// Ambiguity is surfaced, never guessed silently: two different
// amounts, or no amount, yields a proposal with `ambiguous: true`
// (or amount null) so the confirm step must be checked by hand.
//
// Supported amount forms (stated in the UI hint):
//  - plain digits, comma groups: 5000, 5,000, 1,250,000
//  - Burmese numerals: ၅၀၀၀, ၁၂၅၀၀၀၀
//  - lakh shorthand: 5k / 5K (=5,000), သိန်း multipliers:
//    "၂ သိန်း" / "2 lakh" / "2 သိန်း" (=200,000), "သောင်းခွဲ" is NOT
//    parsed (ambiguous colloquial) — it stays in the note.
// Category: keyword map to shipped category ids + exact match
// against the user's own category names (MY/EN). Income words
// (လစာ/salary/income/ဝင်ငွေ) flip the type; default is expense.

import { toLatinDigits } from './myanmarDigits';
export interface QuickCategory {
  id: string;
  name: string;
  nameEn?: string;
  type?: string;
}

export interface QuickAddProposal {
  amount: number | null;
  type: 'income' | 'expense';
  categoryId: string | null;
  note: string;
  ambiguous: boolean;
  /** Why ambiguous, for the confirm-step hint. */
  reason: 'two-amounts' | 'no-amount' | 'check-amount' | null;
}

// Digit conversion lives in myanmarDigits.ts (single source).
export function burmeseToAsciiDigits(s: string): string {
  return toLatinDigits(s);
}

const KEYWORDS: Array<{ words: string[]; categoryId: string }> = [
  { words: ['ထမင်း', 'စားသောက်', 'ကော်ဖီ', 'လက်ဖက်ရည်', 'မုန့်', 'ဈေးဝယ်', 'ကုန်စုံ', 'food', 'coffee', 'lunch', 'dinner', 'breakfast', 'grocery', 'groceries'], categoryId: 'cat_food' },
  { words: ['တက္ကစီ', 'taxi', 'grab', 'ဘတ်စကား', 'bus', 'ကားခ', 'ရထား'], categoryId: 'cat_transport' },
  { words: ['ဆီ', 'ဓာတ်ဆီ', 'ဒီဇယ်', 'fuel', 'petrol', 'diesel'], categoryId: 'cat_vehicle' },
  { words: ['မီတာခ', 'လျှပ်စစ်', 'ရေဖိုး', 'အိမ်ငှား', 'wifi', 'ဝိုင်ဖိုင်', 'ဖုန်းဘေလ်', 'electricity', 'rent', 'water bill'], categoryId: 'cat_utilities' },
  { words: ['ဆေး', 'ဆေးခန်း', 'ကျန်းမာရေး', 'medicine', 'doctor', 'clinic', 'gym'], categoryId: 'cat_health' },
  { words: ['netflix', 'spotify', 'subscription', 'ရုပ်ရှင်', 'movie'], categoryId: 'cat_entertainment' },
  { words: ['အလှူ', 'donation', 'charity'], categoryId: 'cat_charity' },
  { words: ['အဝတ်', 'ဖိနပ်', 'shopping', 'clothes'], categoryId: 'cat_shopping' },
];

const INCOME_WORDS_MY = ['လစာ', 'ဝင်ငွေ', 'ရငွေ', 'ဘောနပ်စ်'];
// English income words need word boundaries, and "income tax" is
// an expense, never income (repair MED-4 silent-guess cases).
const INCOME_WORDS_EN = /\b(salary|income|bonus)\b/;
/** Amounts above this are proposed but flagged check-amount. */
export const QUICK_ADD_AMOUNT_CAP = 999999999;

function validCommaGrouping(numText: string): boolean {
  const intPart = numText.split('.')[0];
  if (!intPart.includes(',')) return true;
  return /^\d{1,3}(,\d{3})+$/.test(intPart);
}

export function parseQuickAdd(
  raw: string,
  categories: QuickCategory[],
): QuickAddProposal {
  const original = raw.trim();
  const ascii = burmeseToAsciiDigits(original);
  const lower = ascii.toLowerCase();

  const lowerNoIncomeTax = lower.replace(/\bincome\s+tax\b/g, ' ');
  const type: 'income' | 'expense' =
    INCOME_WORDS_MY.some((w) => lower.includes(w)) || INCOME_WORDS_EN.test(lowerNoIncomeTax)
      ? 'income'
      : 'expense';

  // Amount candidates. Lakh form first so "2 သိန်း" is one amount,
  // not "2" plus a stray word.
  interface Cand { value: number; start: number; end: number; bad: boolean }
  const cands: Cand[] = [];
  const lakhRe = /(\d[\d,]*(?:\.\d+)?)\s*(?:သိန်း|lakh|lakhs)(?![A-Za-z])/gi;
  let m: RegExpExecArray | null;
  const consumed: Array<[number, number]> = [];
  while ((m = lakhRe.exec(ascii)) !== null) {
    const v = parseFloat(m[1].replace(/,/g, '')) * 100000;
    cands.push({ value: v, start: m.index, end: m.index + m[0].length, bad: !validCommaGrouping(m[1]) });
    consumed.push([m.index, m.index + m[0].length]);
  }
  // k shorthand needs a word boundary: "5kg" is a weight, not
  // 5,000 (repair MED-4). A number glued to letters is not an
  // amount at all; malformed comma groups ("5,00") and huge
  // amounts are proposed but flagged check-amount, never silent.
  const numRe = /(?<![A-Za-z0-9])(\d[\d,]*(?:\.\d+)?)(\s*[kK](?![A-Za-z]))?(?![A-Za-z])/g;
  while ((m = numRe.exec(ascii)) !== null) {
    const start = m.index;
    const end = m.index + m[0].length;
    if (consumed.some(([a, b]) => start >= a && end <= b)) continue;
    const isK = !!m[2];
    const v = parseFloat(m[1].replace(/,/g, '')) * (isK ? 1000 : 1);
    if (Number.isFinite(v) && v > 0) {
      cands.push({ value: v, start, end, bad: !validCommaGrouping(m[1]) });
    }
  }
  cands.sort((a, b) => a.start - b.start);

  const distinct = [...new Set(cands.map((c) => c.value))];
  let amount: number | null = null;
  let ambiguous = false;
  let reason: QuickAddProposal['reason'] = null;
  if (cands.length === 0) {
    ambiguous = true;
    reason = 'no-amount';
  } else if (distinct.length > 1) {
    // Two different numbers: propose the LAST (amount usually ends
    // the line) but flag it — the user must check before saving.
    amount = cands[cands.length - 1].value;
    ambiguous = true;
    reason = 'two-amounts';
  } else {
    amount = cands[0].value;
  }
  if (!ambiguous && amount !== null &&
      (cands.some((c) => c.bad) || amount > QUICK_ADD_AMOUNT_CAP)) {
    ambiguous = true;
    reason = 'check-amount';
  }
  if (amount !== null) amount = Math.round(amount);

  // Note = text with amount spans removed, whitespace tidied.
  let note = original;
  if (cands.length > 0) {
    const spans = cands.map((c) => [c.start, c.end] as [number, number])
      .sort((a, b) => b[0] - a[0]);
    // Spans were measured on the digit-normalised string, which is
    // the same length as the original (1 char per Burmese digit).
    for (const [a, b] of spans) note = note.slice(0, a) + ' ' + note.slice(b);
    note = note.replace(/\s+/g, ' ').trim();
  }

  // Category: user's own category name match wins, then keywords.
  let categoryId: string | null = null;
  const typed = categories.filter((c) => !c.type || c.type === type);
  for (const c of typed) {
    const names = [c.name, c.nameEn ?? ''].filter((n) => n.trim().length >= 2);
    if (names.some((n) => lower.includes(n.toLowerCase()) || original.includes(n))) {
      categoryId = c.id;
      break;
    }
  }
  if (!categoryId && type === 'expense') {
    for (const k of KEYWORDS) {
      if (k.words.some((w) => lower.includes(w))) {
        if (categories.some((c) => c.id === k.categoryId)) categoryId = k.categoryId;
        break;
      }
    }
  }

  return { amount, type, categoryId, note, ambiguous, reason };
}
