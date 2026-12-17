// [v7.6.93] Animated picker section (third section of IconPickerGrid, after
// the pictorial and Lucide sections): all 200 IconsRoom icons in 12 groups,
// paginated (36 per page, so one page mounts at most 36 icons) with a group
// filter. No plan gating: every plan sees every animated icon, with no lock
// badges. Cells are real buttons — Enter/Space selects and plays the icon.
// This module is React.lazy-loaded by CategoriesView, so rendering the
// picker is what first pulls in the icon chunk.
import { useMemo, useState } from 'react';
import { labelOf, pick } from '../../utils/i18nText';
import type { Lang } from '../../utils/i18n';
import { ANIMATED_ICON_GROUPS, animatedPageCount, animatedPageKeys } from './registry';
import { AnimatedIcon } from './AnimatedIcon';
import { playAnimatedSvg } from './tapPlay';

export function AnimatedPickerSection({
  selectedValue,
  onChange,
  lang,
}: {
  selectedValue: string;
  onChange: (value: string) => void;
  lang: Lang;
}) {
  const [groupFilter, setGroupFilter] = useState('all');
  const [page, setPage] = useState(0);
  const totalPages = animatedPageCount(groupFilter);
  const safePage = Math.min(page, totalPages - 1);
  const pageKeys = useMemo(() => animatedPageKeys(groupFilter, safePage), [groupFilter, safePage]);
  return (
    <div>
      <div className="px-1 pb-1.5 text-xs font-bold text-slate-500">
        {pick('လှုပ်ရှားသော အိုင်ကွန်များ', 'Animated icons', lang)}
      </div>
      <div className="flex items-center gap-2 px-1 pb-2">
        <select
          aria-label={pick('အုပ်စုဖြင့် စစ်ရန်', 'Filter by group', lang)}
          value={groupFilter}
          onChange={(e) => {
            setGroupFilter(e.target.value);
            setPage(0);
          }}
          className="text-xs border border-slate-200 rounded-lg bg-white px-1.5 py-1 text-slate-700 max-w-[10rem]"
        >
          <option value="all">{pick('အားလုံး', 'All', lang)}</option>
          {ANIMATED_ICON_GROUPS.map((group) => (
            <option key={group.key} value={group.key}>
              {labelOf(group, lang)}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={safePage <= 0}
          onClick={() => setPage(safePage - 1)}
          className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          {pick('ရှေ့စာမျက်နှာ', 'Previous', lang)}
        </button>
        <span className="text-xs text-slate-500">
          {pick('စာမျက်နှာ', 'Page', lang)} {safePage + 1} / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages - 1}
          onClick={() => setPage(safePage + 1)}
          className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          {pick('နောက်စာမျက်နှာ', 'Next', lang)}
        </button>
      </div>
      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
        {pageKeys.map((key) => {
          const value = `anim:${key}`;
          const isSelected = selectedValue === value;
          return (
            <button
              key={key}
              type="button"
              onClick={(e) => {
                onChange(value);
                const svg = e.currentTarget.querySelector('svg');
                if (svg) playAnimatedSvg(svg);
              }}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-xs scale-105'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
              title={key}
              aria-label={key}
            >
              <AnimatedIcon iconKey={key} size={32} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default AnimatedPickerSection;
