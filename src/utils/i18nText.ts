// [v7.6.85] Four-language text selection. Pair/template tables live in
// src/data/i18nTables.ts (generated). my/en render from the call-site
// arguments verbatim (byte-identical to the old ternary); th/zh render from
// the table. A missing table entry is a GENERATION bug: it falls back to
// English with a dev-only warning and must be caught by the census-diff gate.
import type { Lang } from './i18n';
import { PAIRS as PAIR_TABLE, TEMPLATE_TABLE } from '../data/i18nTables';

// Re-exported for the coverage pin test (src/data/__tests__/i18nTables.test.ts).
export { TEMPLATE_TABLE };

// Table keys are my + '\u0000' + en (the generated module's key shape).
const keyOf = (my: string, en: string): string => my + '\u0000' + en;

function missing(kind: string, my: string, en: string): void {
  if (typeof console !== 'undefined' && typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) {
    console.warn('[i18n84] missing ' + kind + ' entry for pair: ' + JSON.stringify([my, en]));
  }
}

export function pick(my: string, en: string, lang: Lang): string {
  if (lang === 'my') return my;
  if (lang === 'en') return en;
  const hit = PAIR_TABLE.get(keyOf(my, en));
  if (hit) return lang === 'th' ? hit[0] : hit[1];
  missing('pair', my, en);
  return en;
}

export function pickTpl(myTpl: string, enTpl: string, lang: Lang, ...args: unknown[]): string {
  let tpl: string;
  if (lang === 'my') tpl = myTpl;
  else if (lang === 'en') tpl = enTpl;
  else {
    const hit = TEMPLATE_TABLE.get(keyOf(myTpl, enTpl));
    if (hit) tpl = lang === 'th' ? hit.th : hit.zh;
    else {
      missing('template', myTpl, enTpl);
      tpl = enTpl;
    }
  }
  return tpl.replace(/\{(\d+)\}/g, (_m: string, n: string) => {
    const v = args[Number(n)];
    return v === undefined || v === null ? '' : String(v);
  });
}

export type NameFields = {
  name: string;
  nameEn?: string;
  nameTh?: string;
  nameZh?: string;
};

export function nameOf(item: NameFields, lang: Lang): string {
  if (lang === 'my') return item.name;
  if (lang === 'en') return item.nameEn || item.name;
  if (lang === 'th') return item.nameTh || item.nameEn || item.name;
  return item.nameZh || item.nameEn || item.name;
}

export type LabelFields = {
  labelMy: string;
  labelEn: string;
  labelTh?: string;
  labelZh?: string;
};

export function labelOf(item: LabelFields, lang: Lang): string {
  if (lang === 'my') return item.labelMy;
  if (lang === 'en') return item.labelEn;
  if (lang === 'th') return item.labelTh || item.labelEn;
  return item.labelZh || item.labelEn;
}

export type DictFields = {
  my: string;
  en: string;
  th?: string;
  zh?: string;
};

export function textOf(item: DictFields, lang: Lang): string {
  if (lang === 'my') return item.my;
  if (lang === 'en') return item.en;
  if (lang === 'th') return item.th || item.en;
  return item.zh || item.en;
}

export type ChangesFields = {
  changesMy?: string[];
  changesEn?: string[];
  changesTh?: string[];
  changesZh?: string[];
};

// [v7.6.85] Version-history change lists. my/en preserve the old behaviour
// exactly (changesMy ?? [], changesEn ?? []); th/zh fall back to English,
// then to the Myanmar list, per the v7.6.85 changelog contract. An EMPTY
// th/zh array is NOT a rendering: it falls through to English (the new
// entry ships changesTh/changesZh as empty arrays precisely so the modal
// shows the English list in th/zh mode — a present-but-empty array must
// never render as an empty change list).
export function changesOf(item: ChangesFields, lang: Lang): string[] {
  if (lang === 'my') return item.changesMy ?? [];
  if (lang === 'en') return item.changesEn ?? [];
  if (lang === 'th') {
    if (item.changesTh && item.changesTh.length > 0) return item.changesTh;
    return item.changesEn ?? item.changesMy ?? [];
  }
  if (item.changesZh && item.changesZh.length > 0) return item.changesZh;
  return item.changesEn ?? item.changesMy ?? [];
}
