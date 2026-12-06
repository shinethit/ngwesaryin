// [v7.6.85] Shared 4-way version-field resolver (spec 2.3e / U12-U13).
// my/en render verbatim; th/zh fall back to English when the optional
// th/zh fields are absent (old entries, Q2=C) or, for change lists,
// when the th/zh array is present but EMPTY (the new entry ships empty
// th/zh change arrays so the modal shows English, never an empty list).
import type { Lang } from './i18n';

export type VersionTextFields = {
  titleMy?: string; titleEn?: string; titleTh?: string; titleZh?: string;
  descriptionMy?: string; descriptionEn?: string; descriptionTh?: string; descriptionZh?: string;
  tagLabelMy?: string; tagLabelEn?: string; tagLabelTh?: string; tagLabelZh?: string;
  changesMy?: string[]; changesEn?: string[]; changesTh?: string[]; changesZh?: string[];
};
export function versionText(item: VersionTextFields, field: 'title' | 'description' | 'tagLabel', lang: Lang): string;
export function versionText(item: VersionTextFields, field: 'changes', lang: Lang): string[];
export function versionText(item: VersionTextFields, field: 'title' | 'description' | 'tagLabel' | 'changes', lang: Lang): string | string[] {
  if (field === 'changes') {
    if (lang === 'my') return item.changesMy ?? [];
    if (lang === 'en') return item.changesEn ?? [];
    const arr = lang === 'th' ? item.changesTh : item.changesZh;
    if (arr && arr.length > 0) return arr;
    return item.changesEn ?? item.changesMy ?? [];
  }
  const myKey = (field + 'My') as 'titleMy' | 'descriptionMy' | 'tagLabelMy';
  const enKey = (field + 'En') as 'titleEn' | 'descriptionEn' | 'tagLabelEn';
  const thKey = (field + 'Th') as 'titleTh' | 'descriptionTh' | 'tagLabelTh';
  const zhKey = (field + 'Zh') as 'titleZh' | 'descriptionZh' | 'tagLabelZh';
  if (lang === 'my') return item[myKey] ?? '';
  if (lang === 'en') return item[enKey] ?? '';
  if (lang === 'th') return item[thKey] ?? item[enKey] ?? '';
  return item[zhKey] ?? item[enKey] ?? '';
}
