import React, { Suspense, lazy, useState } from 'react';
import { Crown, Lock, Plus, Sparkles, Edit2, Trash2, Tag, Layers, ArrowUpRight, ArrowDownLeft, Search, Check, X } from 'lucide-react';
import { Category, PlanType, SubCategory, Transaction, TransactionType, UNBUDGETED_CATEGORY_ID } from '../types';
import { DEFAULT_PLAN_LIMITS } from '../data/initialData';
import { CategoryIcon, CategoryTile, CATEGORY_ICON_GROUPS } from './CategoryIcon';
import { PictorialImg } from './PictorialImg';
import { PICTORIAL_ICON_GROUPS, isPictorialLocked, pictorialIconUrl, resolveSubCategoryIconValue } from '../utils/categoryPictures';
import { useSearchSeed } from '../hooks/useSearchSeed';
import { safeGetItem } from '../utils/storage';
import { HeadingInfoButton, useHeadingInfo } from './HeadingInfo';
import type { Lang } from '../utils/i18n';

// [v7.6.93] Animated picker section, lazy-loaded: this stub must not
// pull the icon chunk into the entry bundle.
const AnimatedPickerSection = lazy(() => import('./iconsroom/AnimatedPickerSection'));
import { labelOf, nameOf, pick, pickTpl } from '../utils/i18nText';

interface CategoriesViewProps {
  categories: Category[];
  plan: PlanType;
  lang: Lang;
  onOpenUpgradeModal: () => void;
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddSubCategory: (categoryId: string, subCategory: Omit<SubCategory, 'id'>) => void;
  onDeleteSubCategory: (categoryId: string, subCategoryId: string) => void;
  onUpdateSubCategory: (categoryId: string, subCategory: SubCategory) => void;
  onMergeCategories?: () => void;
}

const COLOR_PALETTE = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#059669', // Green
  '#0D9488', // Teal
  '#0284C7', // Sky
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Purple
  '#A855F7', // Violet
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#64748B', // Slate
];

// [v7.6.48] Shared pictorial + lucide icon picker grid, used by the
// category edit form AND the sub-category edit modal — one picker UI,
// same 14 pictorial packs, same Free/Premium gating at selection time
// (a locked tap opens the upgrade modal; stored icons are never
// rewritten, so a Premium-chosen icon keeps rendering after lapse).
// [v7.6.93] A third, animated section follows the two existing ones:
// all 200 IconsRoom icons, paginated with a group filter, ungated.
// [v7.6.94] The three families are split into tabs (Live / Color /
// Black & white) above one scroll box: only the active family's
// section mounts, so the animated chunk is still fetched only on
// first Live-tab open. Selection, lock taps and tap-to-play are
// unchanged; only the grouping of the sections moved.
// [v7.7.23] Restored exactly as v7.6.94: Motion Phase B (PR #21)
// had removed the Live/Color tabs, leaving Lucide only.
export type IconPickerTab = 'live' | 'color' | 'mono';

// [v7.6.94] Tab labels via labelOf inline fields (no new pick() pair):
// TH/ZH are builder-authored here with the EN fallback in labelOf.
export const PICKER_TABS: {
  key: IconPickerTab;
  labelMy: string;
  labelEn: string;
  labelTh: string;
  labelZh: string;
}[] = [
  { key: 'live', labelMy: 'လှုပ်ရှားသော', labelEn: 'Live', labelTh: 'เคลื่อนไหว', labelZh: '动态' },
  { key: 'color', labelMy: 'အရောင်', labelEn: 'Color', labelTh: 'สี', labelZh: '彩色' },
  { key: 'mono', labelMy: 'အဖြူအမည်း', labelEn: 'Black & white', labelTh: 'ขาวดำ', labelZh: '黑白' },
];

// [v7.6.94] Opening tab follows the current selection: an `anim:`
// value opens Live, a `pic:` value opens Color, a bare Lucide name
// opens Black & white, and no selection ('') opens Color.
export function initialIconPickerTab(selectedValue: string): IconPickerTab {
  if (selectedValue.startsWith('anim:')) return 'live';
  if (selectedValue.startsWith('pic:')) return 'color';
  if (selectedValue === '') return 'color';
  return 'mono';
}
export function IconPickerGrid({
  selectedValue,
  onChange,
  plan,
  onOpenUpgradeModal,
  lang,
}: {
  selectedValue: string;
  onChange: (value: string) => void;
  plan: PlanType;
  onOpenUpgradeModal: () => void;
  lang: Lang;
}) {
  // [v7.6.94] Per-instance tab state: each mounted grid keeps its own
  // active tab, derived once from the selection it opened with. The
  // tab never re-derives from later selections (picking an icon in
  // another family must not yank the tab away mid-browse).
  const [activeTab, setActiveTab] = useState<IconPickerTab>(() => initialIconPickerTab(selectedValue));
  // The tab holding the current selection carries the emerald dot.
  const selectedTab = initialIconPickerTab(selectedValue);
  return (
    <div>
      {/* [v7.6.94] Segmented tab bar above the scroll box (same pattern
          as the type tabs below: bg-slate-100 p-1 rounded-xl, active
          bg-white shadow-xs). Real buttons with tab semantics. */}
      <div
        role="tablist"
        aria-label={pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)}
        className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl mb-2"
      >
        {PICKER_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{labelOf(tab, lang)}</span>
              {selectedTab === tab.key && (
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>
      <div className="max-h-72 overflow-y-auto overflow-x-hidden p-2 space-y-3 bg-slate-50 rounded-xl border border-slate-200">
        {activeTab === 'color' && (
          <>
                  {/* [v7.6.48] Pictorial icons first, grouped into 14 packs
                      (home, repairing, food, kitchen, daily care, beauty,
                      pets, health/charity, love, vehicle/travel, money,
                      entertainment, seasonal, other). Tapping a locked
                      icon (guest mode, or a Premium pack on a Free
                      plan) opens the upgrade modal instead of
                      selecting — stored icons are never rewritten. */}
                  {PICTORIAL_ICON_GROUPS.map((group) => (
                    <div key={group.key}>
                      <div className="px-1 pb-1.5 text-xs font-bold text-slate-500">
                        {labelOf(group, lang)}
                      </div>
                      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                        {group.icons.map((entry) => {
                          const value = `pic:${entry.key}`;
                          const isSelected = selectedValue === value;
                          const locked = isPictorialLocked(entry.key, plan);
                          return (
                            <button
                              key={entry.key}
                              type="button"
                              onClick={() => {
                                if (locked) { onOpenUpgradeModal(); return; }
                                onChange(value);
                              }}
                              className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'ring-2 ring-emerald-600 ring-offset-1 scale-105'
                                  : 'hover:scale-105'
                              } ${locked ? 'opacity-70' : ''}`}
                              title={entry.key}
                            >
                              {/* [v7.7.89] A picker picture that cannot load
                                  shows its line glyph on a coloured circle,
                                  never a broken-image mark. */}
                              <PictorialImg
                                src={pictorialIconUrl(entry.key)}
                                alt=""
                                draggable={false}
                                className="w-9 h-9 rounded-full object-cover"
                                fallback={
                                  <span className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                                    <CategoryIcon name={value} className="w-5 h-5 text-white" glyphOnly />
                                  </span>
                                }
                              />
                              {locked && (
                                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center ring-1 ring-white">
                                  <Lock className="w-2.5 h-2.5 text-white" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
          </>
        )}
        {activeTab === 'mono' && (
          <>
                  {/* [v7.6.28] Icons grouped by category, with headings. */}
                  {CATEGORY_ICON_GROUPS.map((group) => (
                    <div key={group.key}>
                      <div className="px-1 pb-1.5 text-xs font-bold text-slate-500">
                        {labelOf(group, lang)}
                      </div>
                      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                        {group.icons.map((iconName) => {
                          const isSelected = selectedValue === iconName;
                          return (
                            <button
                              key={iconName}
                              type="button"
                              onClick={() => onChange(iconName)}
                              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'bg-emerald-600 text-white shadow-xs scale-105'
                                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                              }`}
                              title={iconName}
                            >
                              <CategoryIcon name={iconName} className="w-4 h-4" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
          </>
        )}
        {activeTab === 'live' && (
          <>
                  {/* [v7.6.93] Animated icons on the Live tab only, after
                      the two existing sections in source order: all 200
                      IconsRoom icons, paginated with a group filter,
                      ungated for every plan. The lazy boundary stays
                      here, so the chunk is fetched only on first
                      Live-tab open. Slow-network blank fallback as-is. */}
                  <Suspense fallback={<div className="p-2" aria-hidden="true" />}>
                    <AnimatedPickerSection selectedValue={selectedValue} onChange={onChange} lang={lang} />
                  </Suspense>
          </>
        )}
      </div>
    </div>
  );
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  plan,
  lang,
  onOpenUpgradeModal,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddSubCategory,
  onDeleteSubCategory,
  onUpdateSubCategory,
  onMergeCategories,
}) => {
  // [v7.5.55] Custom categories are Premium-only per the limits table
  // (hasCustomCategories false for guest/free) — read the CURRENT plan's row.
  const isPremium = DEFAULT_PLAN_LIMITS[plan]?.hasCustomCategories === true;

  // Filters
  const [activeTypeTab, setActiveTypeTab] = useState<'all' | 'expense' | 'income'>('expense');
  // [v7.6.64] Heading explanation behind an info icon.
  const categoryFormInfo = useHeadingInfo();
  const [searchQuery, setSearchQuery] = useState('');
  // [v7.5.55 E15] A global-search "View all" tap seeds this search box.
  useSearchSeed('categories', setSearchQuery);

  // Add Category Modal State
  const [isAddCatModalOpen, setIsAddCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Dedicated Subcategory Edit Modal State
  const [editingSubModal, setEditingSubModal] = useState<{
    categoryId: string;
    categoryName: string;
    categoryIcon: string;
    categoryColor: string;
    subCategory: SubCategory;
    name: string;
    nameEn: string;
    // [v7.6.48] Picker value; '' = use the parent category icon.
    icon: string;
  } | null>(null);

  // Form states for Category (Add / Edit)
  const [catType, setCatType] = useState<TransactionType>('expense');
  const [catNameMy, setCatNameMy] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catIcon, setCatIcon] = useState('Tag');
  const [catColor, setCatColor] = useState('#EF4444');
  // [v7.7.48] Sub-category icons are set IN the add/edit form:
  // new subs carry their picked icon, edit rows copy the stored
  // subs, and one shared picker opens for the tapped row.
  // '' icon = parent/default fallback (the existing convention).
  const [initialSubCats, setInitialSubCats] = useState<{ name: string; icon: string }[]>([]);
  const [editSubCats, setEditSubCats] = useState<SubCategory[]>([]);
  const [subIconPickerKey, setSubIconPickerKey] = useState<string | null>(null);
  const [newSubInput, setNewSubInput] = useState('');

  // Inline subcategory add state: categoryId -> string
  const [inlineSubInputs, setInlineSubInputs] = useState<Record<string, string>>({});
  // [v7.6.90] Inline add-row icon values, per category: '' = the
  // parent category icon (the edit modal's convention). Cleared
  // on add; the grid shows only while text is being typed, so
  // the cards stay compact by default.
  const [inlineSubIcons, setInlineSubIcons] = useState<Record<string, string>>({});
  // Editing subcategory inline state
  const [editingSub, setEditingSub] = useState<{
    categoryId: string;
    subCatId: string;
    name: string;
    nameEn: string;
  } | null>(null);

  // [v7.5.60 S10/M1/M2] Inline delete confirm (replaces window.confirm).
  // Counts come from the same localStorage key the handlers persist on
  // every change — this view receives no transactions prop.
  type DeleteConfirm =
    | { kind: 'category'; category: Category; txCount: number; fallbackName: string }
    | { kind: 'sub'; categoryId: string; sub: SubCategory; txCount: number };
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirm | null>(null);
  const readStoredTransactions = (): Transaction[] => {
    try {
      const raw = safeGetItem('ngwe_transactions');
      if (!raw) return [];
      const txs = JSON.parse(raw) as Transaction[];
      return Array.isArray(txs) ? txs : [];
    } catch {
      return [];
    }
  };
  const getDeleteFallbackName = (cat: Category): string => {
    const otherId = cat.type === 'income' ? 'cat_income_other' : 'cat_expense_other';
    const other = categories.find((c) => c.id === otherId);
    if (other) return nameOf(other, lang);
    const unbudgeted = categories.find((c) => c.id === UNBUDGETED_CATEGORY_ID);
    if (unbudgeted) return nameOf(unbudgeted, lang);
    return pick('အခြား', 'Other', lang);
  };
  const askDeleteCategory = (category: Category) => {
    const txCount = readStoredTransactions().filter((t) => t.category === category.id).length;
    setDeleteConfirm({ kind: 'category', category, txCount, fallbackName: getDeleteFallbackName(category) });
  };
  const askDeleteSubCategory = (categoryId: string, sub: SubCategory) => {
    const txCount = readStoredTransactions().filter((t) => t.subCategoryId === sub.id).length;
    setDeleteConfirm({ kind: 'sub', categoryId, sub, txCount });
  };
  const confirmDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.kind === 'category') {
      onDeleteCategory(deleteConfirm.category.id);
    } else {
      onDeleteSubCategory(deleteConfirm.categoryId, deleteConfirm.sub.id);
      setEditingSubModal(null);
    }
    setDeleteConfirm(null);
  };

  // [v7.5.60 N3] Shown inside the add/edit form when the name is blank
  // instead of silently closing (the old code just returned).
  const [catFormError, setCatFormError] = useState('');

  // Filter categories
  const filteredCategories = categories.filter((c) => {
    if (activeTypeTab !== 'all' && c.type !== activeTypeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCat = c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
      const matchSub = (c.subCategories || []).some(
        (s) => s.name.toLowerCase().includes(q) || s.nameEn.toLowerCase().includes(q)
      );
      return matchCat || matchSub;
    }
    return true;
  });

  const openAddCategory = () => {
    if (!isPremium) {
      onOpenUpgradeModal();
      return;
    }
    setEditingCategory(null);
    setCatType(activeTypeTab === 'income' ? 'income' : 'expense');
    setCatNameMy('');
    setCatNameEn('');
    setCatIcon('Tag');
    setCatColor(activeTypeTab === 'income' ? '#10B981' : '#EF4444');
    setInitialSubCats([]);
    setEditSubCats([]);
    setSubIconPickerKey(null);
    setNewSubInput('');
    setCatFormError('');
    setIsAddCatModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    if (!isPremium) {
      onOpenUpgradeModal();
      return;
    }
    setEditingCategory(cat);
    setCatType(cat.type);
    setCatNameMy(cat.name);
    setCatNameEn(cat.nameEn);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setEditSubCats((cat.subCategories || []).map((s) => ({ ...s })));
    setSubIconPickerKey(null);
    setCatFormError('');
    setIsAddCatModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameMy.trim()) {
      setCatFormError(pick('ကဏ္ဍ အမည် ထည့်ပေးပါ', 'Please enter a category name', lang));
      return;
    }
    setCatFormError('');

    if (editingCategory) {
      // Update existing
      onUpdateCategory({
        ...editingCategory,
        name: catNameMy.trim(),
        nameEn: catNameEn.trim() || catNameMy.trim(),
        icon: catIcon,
        color: catColor,
        type: catType,
        // [v7.7.48] Whole-category save (the existing sync path
        // writes the full doc, subCategories included). An empty
        // icon drops the key, exactly like the sub edit modal.
        subCategories: editSubCats.map((s) => {
          const { icon, ...rest } = s;
          return icon ? { ...rest, icon } : rest;
        }),
      });
    } else {
      // Create new
      const subs: SubCategory[] = initialSubCats.map((sub, i) => ({
        id: `sub_custom_${Date.now()}_${i}`,
        name: sub.name,
        nameEn: sub.name,
        isCustom: true,
        ...(sub.icon ? { icon: sub.icon } : {}),
      }));

      onAddCategory({
        name: catNameMy.trim(),
        nameEn: catNameEn.trim() || catNameMy.trim(),
        type: catType,
        icon: catIcon,
        color: catColor,
        isCustom: true,
        subCategories: subs,
      });
    }

    setIsAddCatModalOpen(false);
  };

  const openEditSubModal = (category: Category, sub: SubCategory) => {
    if (!isPremium) {
      onOpenUpgradeModal();
      return;
    }
    setEditingSubModal({
      categoryId: category.id,
      categoryName: nameOf(category, lang),
      categoryIcon: category.icon,
      categoryColor: category.color,
      subCategory: sub,
      name: sub.name,
      nameEn: sub.nameEn || '',
      icon: sub.icon || '',
    });
  };

  // [v7.6.48] Sub-category save payload: when the picker value is empty
  // (use parent icon), the old icon key is DROPPED so the resolver's
  // parent/default fallback applies and stored data stays clean.
  const buildUpdatedSubCategory = (m: {
    subCategory: SubCategory;
    name: string;
    nameEn: string;
    icon: string;
  }): SubCategory => {
    const { icon: _droppedIcon, ...rest } = m.subCategory;
    return {
      ...rest,
      name: m.name.trim(),
      nameEn: m.nameEn.trim() || m.name.trim(),
      ...(m.icon ? { icon: m.icon } : {}),
    };
  };

  const handleAddInlineSub = (categoryId: string) => {
    if (!isPremium) {
      onOpenUpgradeModal();
      return;
    }
    const val = inlineSubInputs[categoryId]?.trim();
    if (!val) return;

    onAddSubCategory(categoryId, {
      name: val,
      nameEn: val,
      isCustom: true,
      ...(inlineSubIcons[categoryId] ? { icon: inlineSubIcons[categoryId] } : {}),
    });

    setInlineSubInputs((prev) => ({ ...prev, [categoryId]: '' }));
    setInlineSubIcons((prev) => ({ ...prev, [categoryId]: '' }));
  };

  const handleSaveSubEdit = () => {
    if (!isPremium) {
      onOpenUpgradeModal();
      return;
    }
    if (!editingSub || !editingSub.name.trim()) return;
    onUpdateSubCategory(editingSub.categoryId, {
      id: editingSub.subCatId,
      name: editingSub.name.trim(),
      nameEn: editingSub.nameEn.trim() || editingSub.name.trim(),
      isCustom: true,
    });
    setEditingSub(null);
  };


  // [v7.7.48] One compact sub row in the add/edit form: tap the
  // icon to open the shared picker below the rows (same sets and
  // plan gating as the category picker). Name editing stays in
  // the existing sub modal — this order is icons, in place.
  const renderFormSubRow = (args: {
    rowKey: string;
    name: string;
    iconValue: string;
    subForResolve: SubCategory;
    onRemove?: () => void;
  }) => (
    <div key={args.rowKey} className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5">
      <button
        type="button"
        data-form-sub-icon={args.rowKey}
        onClick={() => setSubIconPickerKey(subIconPickerKey === args.rowKey ? null : args.rowKey)}
        aria-expanded={subIconPickerKey === args.rowKey}
        aria-label={pick('ကဏ္ဍခွဲ အိုင်ကွန် ရွေးချယ်ရန်', 'Choose sub-category icon', lang)}
        title={pick('ကဏ္ဍခွဲ အိုင်ကွန် ရွေးချယ်ရန်', 'Choose sub-category icon', lang)}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full cursor-pointer ${subIconPickerKey === args.rowKey ? 'ring-2 ring-violet-500 ring-offset-1' : ''}`}
      >
        <CategoryIcon
          name={resolveSubCategoryIconValue(
            { ...args.subForResolve, icon: args.iconValue || undefined },
            { id: editingCategory?.id, icon: catIcon },
          )}
          className="h-9 w-9 shrink-0"
        />
      </button>
      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">{args.name}</span>
      {args.onRemove && (
        <button type="button" onClick={args.onRemove} aria-label={pick('ဖျက်မည်', 'Remove', lang)} className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 hover:text-rose-700 cursor-pointer">
          ×
        </button>
      )}
    </div>
  );

  const formSubPicker = (() => {
    if (!subIconPickerKey) return null;
    const isEdit = subIconPickerKey.startsWith('edit:');
    const editSub = isEdit ? editSubCats.find((x) => `edit:${x.id}` === subIconPickerKey) : undefined;
    const newIdx = isEdit ? -1 : Number(subIconPickerKey.slice(4));
    const value = isEdit ? editSub?.icon || '' : initialSubCats[newIdx]?.icon || '';
    if (isEdit && !editSub) return null;
    if (!isEdit && !initialSubCats[newIdx]) return null;
    const setValue = (v: string) => {
      if (isEdit) setEditSubCats((prev) => prev.map((x) => (x.id === editSub!.id ? { ...x, icon: v } : x)));
      else setInitialSubCats((prev) => prev.map((x, i) => (i === newIdx ? { ...x, icon: v } : x)));
    };
    return (
      <div data-form-sub-icon-picker="true" className="pt-2">
        <div className="mb-1.5 flex items-center gap-2 px-1">
          <span className="text-xs font-bold text-slate-700">{pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)}</span>
          {value && (
            <button
              type="button"
              onClick={() => setValue('')}
              className="ml-auto px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
            >
              {pick('အဓိကအိုင်ကွန်သို့ ပြန်ထားမည်', 'Use parent icon', lang)}
            </button>
          )}
        </div>
        <IconPickerGrid
          selectedValue={value}
          onChange={setValue}
          plan={plan}
          onOpenUpgradeModal={onOpenUpgradeModal}
          lang={lang}
        />
      </div>
    );
  })();

  const totalSubCategoriesCount = categories.reduce(
    (sum, c) => sum + (c.subCategories?.length || 0),
    0
  );

  return (
    <div className="space-y-3">
      {/* [v7.6.42] space-y-3 — gaps only, no content change. */}
      {/* Header — compact single row [v7.6.33] */}
      <div className="bg-white px-3 py-2.5 sm:px-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-md shadow-violet-600/20 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 flex flex-wrap items-center gap-2">
            <span>{pick('ကဏ္ဍများနှင့် ကဏ္ဍခွဲများ', 'Categories & Sub-Categories', lang)}</span>
            {isPremium ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs">
                <Crown className="w-3 h-3 fill-white" />
                Premium Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap shrink-0">
                <Lock className="w-3 h-3 text-slate-500" />
                Free View Only
              </span>
            )}
          </h1>
        </div>

        {/* Action Button */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {onMergeCategories && (
            <button
              type="button"
              onClick={onMergeCategories}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 shadow-2xs transition-all active:scale-95 cursor-pointer"
              title={pick('ထပ်နေသော သို့မဟုတ် ပေါင်းစပ်နိုင်သော ကဏ္ဍများကို ရှင်းလင်းပေါင်းစပ်မည်', 'Merge and clean duplicate/redundant categories', lang)}
            >
              <Layers className="w-4 h-4 text-violet-600" />
              <span>{pick('ကဏ္ဍများ ပေါင်းစပ်ရှင်းလင်းရန်', 'Merge Duplicates', lang)}</span>
            </button>
          )}

          <button
            onClick={openAddCategory}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 cursor-pointer ${
              isPremium
                ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-violet-600/20'
                : 'bg-amber-50 border border-amber-300 text-amber-800 hover:bg-amber-100'
            }`}
          >
            {isPremium ? (
              <>
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{pick('ကဏ္ဍအသစ် ထည့်မည်', 'New Category', lang)}</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-amber-600" />
                <span>{pick('ကဏ္ဍသစ် ထပ်တိုးရန် (Premium)', 'Add Custom (Premium)', lang)}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Free Plan Lock Notice */}
      {!isPremium && (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 p-3.5 sm:p-4 rounded-2xl shadow-2xs flex flex-col sm:flex-row lg:flex-col lg:items-start xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <Crown className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-amber-950">
                {pick('Custom ကဏ္ဍများနှင့် ပတ်သက်၍ အသိပေးချက်', 'Custom Categories Notice (Lossless Data Guarantee)', lang)}
              </h4>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed max-w-2xl">
                {pick('Free Plan တွင် စနစ်မှ ပေးထားသော အခြေခံ ကဏ္ဍ ၁၆ ခုနှင့် ၎င်းတို့၏ ကဏ္ဍခွဲများကို အခမဲ့ သုံးစွဲနိုင်ပါသည်။ ယခင် Premium ဝယ်ယူစဉ်က ဖန်တီးခဲ့သော Custom ကဏ္ဍနှင့် ကဏ္ဍခွဲများကို စာရင်းဟောင်းများ မပျက်စေရန် အပြည့်အဝ ထိန်းသိမ်းထားရှိပါသည်။ Custom ကဏ္ဍများ စာရင်းသစ်တွင် ပြန်လည်အသုံးပြုရန် သို့မဟုတ် အသစ်ထပ်တိုး/ပြင်ဆင်ရန် Premium (2,000 Ks / လ) သို့ အဆင့်မြှင့်တင်နိုင်ပါသည်။', 'Free plan includes all 16 standard categories. Any custom categories created during a past Premium subscription are 100% preserved safely without data loss. Upgrade/Renew Premium (2,000 Ks/mo) to unlock, edit, and use them in new records.', lang)}
              </p>
            </div>
          </div>
          <button
            onClick={onOpenUpgradeModal}
            className="shrink-0 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
          >
            {pick('Premium သို့ အဆင့်မြှင့်မည်', 'Upgrade to Premium', lang)}
          </button>
        </div>
      )}

      {/* Stats Summary Strip — all four counts on one line [v7.6.33] */}
      <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm">
        <span className="inline-flex items-baseline gap-1">
          <span className="font-extrabold text-slate-900">{categories.length}</span>
          <span className="font-medium text-slate-500">{pick('ကဏ္ဍ စုစုပေါင်း', 'Total Categories', lang)}</span>
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="inline-flex items-baseline gap-1">
          <span className="font-extrabold text-emerald-700">{totalSubCategoriesCount}</span>
          <span className="font-medium text-slate-500">{pick('ကဏ္ဍခွဲ စုစုပေါင်း', 'Total Sub-Categories', lang)}</span>
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="inline-flex items-baseline gap-1">
          <span className="font-extrabold text-rose-700">{categories.filter((c) => c.type === 'expense').length}</span>
          <span className="font-medium text-slate-500">{pick('ထွက်ငွေ ကဏ္ဍများ', 'Expense Categories', lang)}</span>
        </span>
        <span aria-hidden="true" className="text-slate-300">·</span>
        <span className="inline-flex items-baseline gap-1">
          <span className="font-extrabold text-emerald-600">{categories.filter((c) => c.type === 'income').length}</span>
          <span className="font-medium text-slate-500">{pick('ဝင်ငွေ ကဏ္ဍများ', 'Income Categories', lang)}</span>
        </span>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="bg-white p-3 sm:p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row lg:flex-col lg:items-stretch xl:flex-row xl:items-center justify-between gap-3">
        {/* Type Toggle Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTypeTab('expense')}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTypeTab === 'expense'
                ? 'bg-white text-rose-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-rose-700" />
            <span>{pick('ထွက်ငွေ ကဏ္ဍများ', 'Expenses', lang)}</span>
          </button>
          <button
            onClick={() => setActiveTypeTab('income')}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTypeTab === 'income'
                ? 'bg-white text-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
            <span>{pick('ဝင်ငွေ ကဏ္ဍများ', 'Income', lang)}</span>
          </button>
          <button
            onClick={() => setActiveTypeTab('all')}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTypeTab === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{pick('အားလုံး', 'All', lang)}</span>
          </button>
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              pick('ကဏ္ဍ သို့မဟုတ် ကဏ္ဍခွဲ ရှာဖွေရန်...', 'Search category or sub-category...', lang)
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-2.5">
        {/* [v7.5.60 S8] Empty state — the old code rendered a blank page
            when the search matched nothing. */}
        {filteredCategories.length === 0 && (
          <div className="md:col-span-2 py-5 text-center bg-white rounded-2xl border border-slate-200 space-y-3 px-4">
            <Search className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-600">
              {searchQuery.trim()
                ? (pickTpl('“{0}” နှင့် ကိုက်ညီသော ကဏ္ဍ မတွေ့ပါ', 'No categories match "{0}"', lang, searchQuery.trim()))
                : (pick('ကဏ္ဍ မရှိသေးပါ', 'No categories yet.', lang))}
            </p>
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 transition-colors cursor-pointer"
              >
                {pick('🔍 ရှာဖွေမှု ရှင်းပြီး အားလုံးကြည့်မည်', '🔍 Clear Search & Show All', lang)}
              </button>
            )}
          </div>
        )}
        {filteredCategories.map((category) => {
          const isIncome = category.type === 'income';
          const subCats = category.subCategories || [];
          const inlineInputVal = inlineSubInputs[category.id] || '';

              return (
            <div
              key={category.id}
              className={`rounded-2xl border p-4 sm:p-5 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between ${
                category.isCustom && !isPremium
                  ? 'bg-amber-50/20 border-amber-200 ring-1 ring-amber-200/50'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div>
                {/* Category Header */}
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryTile
                      categoryId={category.id}
                      icon={category.icon}
                      color={category.color}
                      sizeClassName="w-11 h-11"
                      roundedClassName="rounded-xl"
                      iconClassName="w-5 h-5"
                      extraClassName="text-white shadow-xs"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                          {nameOf(category, lang)}
                        </h3>
                        {category.isCustom && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                            isPremium
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-amber-100/90 text-amber-900 border border-amber-300'
                          }`}>
                            {!isPremium && <Lock className="w-2.5 h-2.5 text-amber-700" />}
                            <span>{category.isCustom && !isPremium ? (pick('Custom (Lock ခတ်ထားသည်)', 'Custom (Locked)', lang)) : 'Custom'}</span>
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                            isIncome
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isIncome
                            ? (pick('ဝင်ငွေ', 'Income', lang))
                            : (pick('ထွက်ငွေ', 'Expense', lang))}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 break-words">
                        {nameOf(category, lang)}
                      </p>
                    </div>
                  </div>

                  {/* Actions for Category */}
                  <div className="flex items-center gap-1 shrink-0">
                    {isPremium ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditCategory(category)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title={pick('ကဏ္ဍ အချက်အလက် ပြင်ဆင်ရန်', 'Edit Category', lang)}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {category.isCustom && (
                          <button
                            type="button"
                            onClick={() => askDeleteCategory(category)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title={pick('ကဏ္ဍ ဖျက်ရန်', 'Delete Category', lang)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    ) : category.isCustom ? (
                      <button
                        type="button"
                        onClick={onOpenUpgradeModal}
                        className="text-[11px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                        title={pick('ပြန်လည်အသုံးပြုရန် Premium သို့ အဆင့်မြှင့်ပါ', 'Renew Premium to unlock', lang)}
                      >
                        <Lock className="w-3 h-3 text-amber-600" />
                        <span>{pick('Unlock ရန်', 'Unlock', lang)}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md">
                        <Lock className="w-3 h-3 text-slate-400" />
                        Preset
                      </span>
                    )}
                  </div>
                </div>

                {/* Info Note for Locked Custom Categories */}
                {category.isCustom && !isPremium && (
                  <div className="mt-2.5 p-2 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-800 flex items-start gap-1.5 leading-relaxed">
                    <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      {pick('ယခင် Premium ဖြင့် ဖန်တီးခဲ့သော Custom ကဏ္ဍဖြစ်ပြီး စာရင်းဟောင်းများ မပျက်စီးစေရန် သိမ်းဆည်းထားပါသည်။ ပြန်လည်ပြင်ဆင်/သုံးစွဲရန် Premium သို့ အဆင့်မြှင့်ပါ။', 'Custom category preserved from past Premium subscription. Renew Premium to edit or use in new entries.', lang)}
                    </span>
                  </div>
                )}

                {/* Sub-categories Section */}
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-slate-400" />
                      <span>{pick('ကဏ္ဍခွဲများ', 'Sub-Categories', lang)}</span>
                      <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-1.5 rounded-full">
                        {subCats.length}
                      </span>
                    </span>
                  </div>

                  {/* Sub-categories chips */}
                  {subCats.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-1">
                      {pick('ကဏ္ဍခွဲ ထည့်သွင်းထားခြင်း မရှိသေးပါ', 'No sub-categories added yet.', lang)}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {subCats.map((sub) => {
                        const isEditingThisSub =
                          editingSub?.categoryId === category.id && editingSub?.subCatId === sub.id;

                        if (isEditingThisSub) {
                          return (
                            <div
                              key={sub.id}
                              className="flex items-center gap-1 bg-emerald-50 border border-emerald-300 p-1 rounded-lg text-xs"
                            >
                              <input
                                type="text"
                                value={editingSub.name}
                                onChange={(e) =>
                                  setEditingSub({ ...editingSub, name: e.target.value })
                                }
                                autoFocus
                                className="px-1.5 py-0.5 text-xs bg-white border border-emerald-300 rounded font-medium focus:outline-none w-28"
                              />
                              <button
                                type="button"
                                onClick={handleSaveSubEdit}
                                className="p-1 text-emerald-700 hover:bg-emerald-200 rounded"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSub(null)}
                                className="p-1 text-slate-500 hover:bg-slate-200 rounded"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={sub.id}
                            className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-50 border border-slate-200 text-slate-800 transition-all"
                            title={nameOf(sub, lang)}
                          >
                            <CategoryIcon
                              name={resolveSubCategoryIconValue(sub, category)}
                              className="w-3.5 h-3.5 shrink-0"
                            />
                            <span className="max-w-[180px] truncate">{nameOf(sub, lang)}</span>

                            {/* Sub category actions: Edit & Delete */}
                            <div className="flex items-center gap-0.5 ml-0.5">
                              <button
                                type="button"
                                onClick={() => openEditSubModal(category, sub)}
                                className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-100 rounded transition-colors"
                                title={pick('ပြင်မည်', 'Edit Sub-Category', lang)}
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isPremium) {
                                    onOpenUpgradeModal();
                                    return;
                                  }
                                  askDeleteSubCategory(category.id, sub);
                                }}
                                className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-100 rounded transition-colors"
                                title={pick('ဖျက်မည်', 'Delete Sub-Category', lang)}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Add Sub-category Row */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder={
                      !isPremium
                        ? (pick('+ ကဏ္ဍခွဲသစ် ထည့်မည်', '+ Add sub-category', lang))
                        : (pick('+ ကဏ္ဍခွဲအသစ် ထည့်မည်', '+ Add new sub-category', lang))
                    }
                    value={inlineInputVal}
                    onChange={(e) =>
                      setInlineSubInputs((prev) => ({
                        ...prev,
                        [category.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddInlineSub(category.id);
                      }
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-base bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-violet-500 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddInlineSub(category.id)}
                    disabled={isPremium && !inlineInputVal.trim()}
                    className={`px-2.5 py-1.5 text-white text-xs font-bold rounded-lg transition-colors shadow-2xs cursor-pointer shrink-0 ${
                      isPremium
                        ? 'bg-violet-600 hover:bg-violet-700 disabled:opacity-40'
                        : 'bg-amber-700 hover:bg-amber-800'
                    }`}
                  >
                    {!isPremium ? (
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>{pick('ထည့်မည်', 'Add', lang)}</span>
                      </span>
                    ) : (
                      pick('ထည့်မည်', 'Add', lang)
                    )}
                  </button>
                </div>
                {/* [v7.6.90] Inline icon picker — same picker and
                    gating as the edit modal; shown only while an
                    add is being typed. '' = parent icon. */}
                {isPremium && inlineInputVal.trim() && (
                  <div data-testid="inline-sub-icon-picker" className="pt-2 space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      {pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)}
                    </label>
                    <div className="flex items-center gap-2 px-1">
                      <CategoryIcon
                        name={resolveSubCategoryIconValue(
                          { icon: inlineSubIcons[category.id] || undefined } as SubCategory,
                          category,
                        )}
                        className="w-6 h-6 shrink-0"
                      />
                      <span className="text-xs text-slate-500">
                        {inlineSubIcons[category.id]
                          ? (pick('ရွေးထားသော အိုင်ကွန်', 'Selected icon', lang))
                          : (pick('အဓိက ကဏ္ဍအိုင်ကွန် သုံးနေပါတယ်', 'Using the parent category icon', lang))}
                      </span>
                      {inlineSubIcons[category.id] && (
                        <button
                          type="button"
                          onClick={() => setInlineSubIcons((prev) => ({ ...prev, [category.id]: '' }))}
                          className="ml-auto px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                        >
                          {pick('အဓိကအိုင်ကွန်သို့ ပြန်ထားမည်', 'Use parent icon', lang)}
                        </button>
                      )}
                    </div>
                    <IconPickerGrid
                      selectedValue={inlineSubIcons[category.id] || ''}
                      onChange={(v) => setInlineSubIcons((prev) => ({ ...prev, [category.id]: v }))}
                      plan={plan}
                      onOpenUpgradeModal={onOpenUpgradeModal}
                      lang={lang}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Category Modal */}
      {isAddCatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto overflow-x-hidden">
          <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <h2 className="font-bold text-base sm:text-lg text-slate-900 min-w-0">
                      {editingCategory
                        ? (pick('ကဏ္ဍ ပြင်ဆင်ခြင်း', 'Edit Category', lang))
                        : (pick('ကဏ္ဍအသစ် ထည့်သွင်းခြင်း', 'Create New Category', lang))}
                    </h2>
                    {/* [v7.6.64] Heading explanation behind an info icon. */}
                    <HeadingInfoButton info={categoryFormInfo} lang={lang} />
                  </div>
                  {categoryFormInfo.open && (
                  <p className="text-xs text-slate-500">
                    {pick('ဝင်ငွေ သို့မဟုတ် ထွက်ငွေအတွက် စိတ်ကြိုက်ကဏ္ဍ ဖန်တီးပါ', 'Set category name, icon, color and sub-categories', lang)}
                  </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCatModalOpen(false)}
                className="w-8 h-8 rounded-full text-slate-400 hover:bg-slate-100 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCategory} className="p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4 flex-1 text-xs sm:text-sm">
              {/* Type toggle */}
              {!editingCategory && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {pick('ကဏ္ဍ အမျိုးအစား:', 'Category Type:', lang)}
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setCatType('expense');
                        setCatColor('#EF4444');
                      }}
                      className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                        catType === 'expense'
                          ? 'bg-rose-700 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      <span>{pick('ထွက်ငွေ', 'Expense', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCatType('income');
                        setCatColor('#10B981');
                      }}
                      className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                        catType === 'income'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ArrowDownLeft className="w-4 h-4" />
                      <span>{pick('ဝင်ငွေ', 'Income', lang)}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Category Name (Myanmar) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  {pick('ကဏ္ဍ အမည် (မြန်မာ):', 'Category Name (Myanmar):', lang)}
                </label>
                <input
                  type="text"
                  required
                  placeholder={pick('ဥပမာ - အိမ်မွေးတိရစ္ဆာန် သို့မဟုတ် သင်တန်းကြေး', 'e.g. Pets or Education', lang)}
                  value={catNameMy}
                  onChange={(e) => { setCatNameMy(e.target.value); if (catFormError) setCatFormError(''); }}
                  className="w-full p-2.5 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium"
                />
                {catFormError && (
                  <div className="mt-1.5 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-bold">{catFormError}</div>
                )}
              </div>

              {/* Category Name (English) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  {pick('ကဏ္ဍ အမည် အင်္ဂလိပ် (မထည့်လည်းရ):', 'Category Name (English):', lang)}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pets & Care"
                  value={catNameEn}
                  onChange={(e) => setCatNameEn(e.target.value)}
                  className="w-full p-2.5 text-base bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium"
                />
              </div>

              {/* Icon Selector */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  {pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)}
                </label>
                <IconPickerGrid
                  selectedValue={catIcon}
                  onChange={setCatIcon}
                  plan={plan}
                  onOpenUpgradeModal={onOpenUpgradeModal}
                  lang={lang}
                />
              </div>

              {/* Color Selector */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  {pick('အရောင် ရွေးချယ်ရန်:', 'Select Color:', lang)}
                </label>
                <div className="flex flex-wrap gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                  {COLOR_PALETTE.map((color) => {
                    const isSelected = catColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setCatColor(color)}
                        className={`w-7 h-7 rounded-full transition-transform flex items-center justify-center ${
                          isSelected ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Initial Sub-Categories (when creating new) */}
              {!editingCategory && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {pick('ကဏ္ဍခွဲများ ကြိုထည့် (မထည့်လည်းရ):', 'Initial Sub-Categories (Optional):', lang)}
                  </label>
                  <div className="flex items-center gap-1.5 mb-2">
                    <input
                      type="text"
                      placeholder={pick('ကဏ္ဍခွဲအမည် ရိုက်ထည့်ပါ...', 'Sub-category name...', lang)}
                      value={newSubInput}
                      onChange={(e) => setNewSubInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (newSubInput.trim()) {
                            setInitialSubCats([...initialSubCats, { name: newSubInput.trim(), icon: '' }]);
                            setNewSubInput('');
                          }
                        }
                      }}
                      className="flex-1 min-w-0 p-2 bg-slate-50 border border-slate-200 rounded-lg text-base"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (newSubInput.trim()) {
                          setInitialSubCats([...initialSubCats, { name: newSubInput.trim(), icon: '' }]);
                          setNewSubInput('');
                        }
                      }}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold shrink-0"
                    >
                      {pick('ထည့်မည်', 'Add', lang)}
                    </button>
                  </div>

                  {initialSubCats.length > 0 && (
                    <div className="space-y-1.5">
                      {initialSubCats.map((sub, idx) =>
                        renderFormSubRow({
                          rowKey: `new:${idx}`,
                          name: sub.name,
                          iconValue: sub.icon,
                          subForResolve: { id: '', name: sub.name, nameEn: sub.name },
                          onRemove: () => {
                            setInitialSubCats(initialSubCats.filter((_, i) => i !== idx));
                            setSubIconPickerKey(null);
                          },
                        }),
                      )}
                    </div>
                  )}
                  {!editingCategory && formSubPicker}
                </div>
              )}

              {/* [v7.7.48] Existing sub-categories in the EDIT form,
                  each with its own icon button — no separate trip
                  to the sub modal just to set an icon. */}
              {editingCategory && editSubCats.length > 0 && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    {pick('ကဏ္ဍခွဲများ (အိုင်ကွန် နှိပ်၍ ပြောင်းနိုင်သည်):', 'Sub-Categories (tap an icon to change it):', lang)}
                  </label>
                  <div className="space-y-1.5">
                    {editSubCats.map((sub) =>
                      renderFormSubRow({
                        rowKey: `edit:${sub.id}`,
                        name: nameOf(sub, lang),
                        iconValue: sub.icon || '',
                        subForResolve: sub,
                      }),
                    )}
                  </div>
                  {formSubPicker}
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl shadow-md shadow-violet-600/20 active:scale-98 transition-all cursor-pointer"
                >
                  {editingCategory
                    ? (pick('ပြင်ဆင်မှု သိမ်းမည်', 'Save Changes', lang))
                    : (pick('ကဏ္ဍအသစ် တည်ဆောက်မည်', 'Create Category', lang))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Sub-Category Edit Modal */}
      {editingSubModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto overflow-x-hidden">
          <div className="bg-white w-full max-w-md rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CategoryTile
                  categoryId={editingSubModal.categoryId}
                  icon={editingSubModal.categoryIcon}
                  color={editingSubModal.categoryColor}
                  sizeClassName="w-10 h-10"
                  roundedClassName="rounded-xl"
                  iconClassName="w-5 h-5"
                  extraClassName="text-white shadow-xs"
                />
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {pick('ကဏ္ဍခွဲ ပြင်ဆင်ခြင်း', 'Edit Sub-Category', lang)}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <span>{pick('အဓိကကဏ္ဍ:', 'Parent:', lang)}</span>
                    <span className="font-semibold text-slate-700">{editingSubModal.categoryName}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSubModal(null)}
                className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center font-bold text-base transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pick('ကဏ္ဍခွဲ အမည် (မြန်မာ)', 'Sub-Category Name (Myanmar)', lang)}
                  <span className="text-rose-700 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={editingSubModal.name}
                  onChange={(e) =>
                    setEditingSubModal({ ...editingSubModal, name: e.target.value })
                  }
                  placeholder={pick('ဥပမာ - မနက်စာ၊ ကော်ဖီ၊ ဆန်/ဆီ', 'e.g. Breakfast, Coffee', lang)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && editingSubModal.name.trim()) {
                      e.preventDefault();
                      onUpdateSubCategory(editingSubModal.categoryId, buildUpdatedSubCategory(editingSubModal));
                      setEditingSubModal(null);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pick('ကဏ္ဍခွဲ အမည် (အင်္ဂလိပ်)', 'Sub-Category Name (English)', lang)}
                  <span className="text-slate-400 font-normal ml-1">
                    ({pick('မထည့်လည်းရ', 'optional', lang)})
                  </span>
                </label>
                <input
                  type="text"
                  value={editingSubModal.nameEn}
                  onChange={(e) =>
                    setEditingSubModal({ ...editingSubModal, nameEn: e.target.value })
                  }
                  placeholder="e.g. Breakfast, Coffee"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && editingSubModal.name.trim()) {
                      e.preventDefault();
                      onUpdateSubCategory(editingSubModal.categoryId, buildUpdatedSubCategory(editingSubModal));
                      setEditingSubModal(null);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium text-slate-800"
                />
              </div>
              {/* [v7.6.48] Sub-category icon picker — the same picker
                  as categories (14 pictorial packs + classic icons,
                  same Free/Premium gating). Empty = parent icon. */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pick('အိုင်ကွန် ရွေးချယ်ရန်:', 'Select Icon:', lang)}
                </label>
                <div className="flex items-center gap-2 mb-2 px-1">
                  <CategoryIcon
                    name={resolveSubCategoryIconValue(
                      { ...editingSubModal.subCategory, icon: editingSubModal.icon || undefined },
                      { id: editingSubModal.categoryId, icon: editingSubModal.categoryIcon },
                    )}
                    className="w-6 h-6 shrink-0"
                  />
                  <span className="text-xs text-slate-500">
                    {editingSubModal.icon
                      ? (pick('ရွေးထားသော အိုင်ကွန်', 'Selected icon', lang))
                      : (pick('အဓိက ကဏ္ဍအိုင်ကွန် သုံးနေပါတယ်', 'Using the parent category icon', lang))}
                  </span>
                  {editingSubModal.icon && (
                    <button
                      type="button"
                      onClick={() => setEditingSubModal({ ...editingSubModal, icon: '' })}
                      className="ml-auto px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                    >
                      {pick('အဓိကအိုင်ကွန်သို့ ပြန်ထားမည်', 'Use parent icon', lang)}
                    </button>
                  )}
                </div>
                <IconPickerGrid
                  selectedValue={editingSubModal.icon}
                  onChange={(v) => setEditingSubModal({ ...editingSubModal, icon: v })}
                  plan={plan}
                  onOpenUpgradeModal={onOpenUpgradeModal}
                  lang={lang}
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => askDeleteSubCategory(editingSubModal.categoryId, editingSubModal.subCategory)}
                className="px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{pick('ဖျက်မည်', 'Delete', lang)}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSubModal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
                </button>
                <button
                  type="button"
                  disabled={!editingSubModal.name.trim()}
                  onClick={() => {
                    if (!editingSubModal.name.trim()) return;
                    onUpdateSubCategory(editingSubModal.categoryId, buildUpdatedSubCategory(editingSubModal));
                    setEditingSubModal(null);
                  }}
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {pick('ပြင်ဆင်မှု သိမ်းမည်', 'Save Changes', lang)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* [v7.5.60 S10/M1/M2] Inline delete confirm (replaces
          window.confirm) — shows the real record count and, for a
          category, the real "Other" fallback name. */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl border border-slate-200 p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-base text-slate-900">
              {deleteConfirm.kind === 'category'
                ? (pick('ဤကဏ္ဍကို ဖျက်ရန် သေချာပါသလား?', 'Delete this category?', lang))
                : (pick('ဤကဏ္ဍခွဲကို ဖျက်ရန် သေချာပါသလား?', 'Delete this sub-category?', lang))}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {deleteConfirm.kind === 'category'
                ? (deleteConfirm.txCount > 0
                  ? (pickTpl('“{0}” တွင် မှတ်တမ်း {1} ခု ရှိပါသည်။ ဖျက်လိုက်ပါက ထိုမှတ်တမ်းများကို “{2}” ကဏ္ဍသို့ ပြောင်းရွှေ့မည်။', '“{3}” has {1} transaction(s). They will be moved to “{2}”.', lang, deleteConfirm.category.name, deleteConfirm.txCount, deleteConfirm.fallbackName, deleteConfirm.category.nameEn))
                  : (pickTpl('“{0}” တွင် မှတ်တမ်း မရှိပါ။ ဖျက်လိုက်လျှင် ကဏ္ဍသာ ပျောက်သွားမည်။', '“{1}” has no transactions. Only the category will be removed.', lang, deleteConfirm.category.name, deleteConfirm.category.nameEn)))
                : (deleteConfirm.txCount > 0
                  ? (pickTpl('“{0}” ကို မှတ်တမ်း {1} ခုတွင် သုံးထားပါသည်။ ဖျက်လိုက်ပါက ထိုမှတ်တမ်းများမှ ကဏ္ဍခွဲကို ဖယ်ရှားမည် (အဓိက ကဏ္ဍထဲမှာပဲ ကျန်ပါမည်)။', '“{2}” is used by {1} transaction(s). They will keep their main category, without a sub-category.', lang, deleteConfirm.sub.name, deleteConfirm.txCount, deleteConfirm.sub.nameEn || deleteConfirm.sub.name))
                  : (pickTpl('“{0}” ကို မှတ်တမ်းတစ်ခုမှ သုံးထားခြင်း မရှိပါ။', '“{1}” is not used by any transaction.', lang, deleteConfirm.sub.name, deleteConfirm.sub.nameEn || deleteConfirm.sub.name)))}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold text-xs cursor-pointer"
              >
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs cursor-pointer"
              >
                {pick('ဖျက်မည်', 'Delete', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
