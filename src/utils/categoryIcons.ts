// Category icon resolution — one consistent system: a Lucide line
// icon in a tinted tile everywhere (see CategoryIcon/CategoryTile).
//
// A category's stored `icon` may hold a Lucide name, `anim:<key>`
// (IconsRoom animated icon, explicit user choice), or a legacy
// `pic:<key>` value from the retired pictorial picker. Stored
// values are NEVER rewritten: `pic:` values resolve to a Lucide
// glyph at render time via LEGACY_CATEGORY_ICON_MAP in
// CategoryIcon.tsx, and picking any icon in the picker replaces
// the stored value. The bundled public/icons/*.webp assets and the
// service-worker precache are left untouched.
import type { SubCategory } from '../types';

// The seeded Lucide icon per default category (mirrors
// INITIAL_CATEGORIES in data/initialData.ts; a unit test pins the
// two together). Empty/emoji/unknown stored values on a default
// category resolve to this seed so the category keeps its identity.
export const DEFAULT_CATEGORY_SEED_ICONS: Record<string, string> = {
  cat_salary: 'Briefcase',
  cat_business: 'Store',
  cat_freelance: 'Laptop',
  cat_bonus: 'Gift',
  cat_investment: 'TrendingUp',
  cat_income_other: 'PlusCircle',
  cat_transfer: 'ArrowLeftRight',
  cat_reconcile: 'Scale',
  cat_food: 'Utensils',
  cat_transport: 'Bus',
  cat_vehicle: 'Car',
  cat_utilities: 'Home',
  cat_shopping: 'ShoppingCart',
  cat_health: 'HeartPulse',
  cat_charity: 'HeartHandshake',
  cat_entertainment: 'Film',
  cat_expense_other: 'MoreHorizontal',
};

// Same seed rule for default sub-categories: every one of the 54
// seeded sub-categories has a Lucide seed. The four ids with no
// icon in the seed data (sub_tf_out, sub_tf_in, sub_veh_tire,
// sub_exp_misc) get theirs here, on read, with no data migration.
export const DEFAULT_SUBCATEGORY_SEED_ICONS: Record<string, string> = {
  sub_sal_base: 'Banknote',
  sub_sal_ot: 'AlarmClock',
  sub_sal_allowance: 'Mail',
  sub_biz_retail: 'Banknote',
  sub_biz_wholesale: 'Truck',
  sub_biz_online: 'Globe',
  sub_free_project: 'Presentation',
  sub_free_consult: 'GraduationCap',
  sub_bon_perf: 'Trophy',
  sub_bon_gift: 'Gift',
  sub_inv_interest: 'PiggyBank',
  sub_inv_dividend: 'ChartLine',
  sub_inc_misc: 'Coins',
  sub_tf_out: 'ArrowLeftRight',
  sub_tf_in: 'HandCoins',
  sub_rec_surplus: 'Calculator',
  sub_rec_deficit: 'Receipt',
  sub_food_breakfast: 'Egg',
  sub_food_lunch: 'Utensils',
  sub_food_dinner: 'Soup',
  sub_groc_market: 'Fish',
  sub_groc_super: 'Package',
  sub_groc_kitchen: 'Droplets',
  sub_food_coffee: 'Coffee',
  sub_food_delivery: 'Pizza',
  sub_trans_taxi: 'CarTaxiFront',
  sub_trans_bus: 'TrainFront',
  sub_trans_flight: 'Plane',
  sub_trans_ferry: 'Ship',
  sub_trans_toll: 'Ticket',
  sub_veh_fuel: 'Fuel',
  sub_veh_maintenance: 'Wrench',
  sub_veh_parts: 'Zap',
  sub_veh_tire: 'Gauge',
  sub_veh_wash: 'Car',
  sub_veh_license: 'Award',
  sub_util_rent: 'Building2',
  sub_util_elec: 'Zap',
  sub_net_mobile: 'Smartphone',
  sub_net_fiber: 'Globe',
  sub_util_water: 'Droplets',
  sub_shop_clothes: 'Shirt',
  sub_shop_electronics: 'Laptop',
  sub_shop_personal: 'Sparkles',
  sub_med_pharmacy: 'Pill',
  sub_med_doctor: 'Stethoscope',
  sub_med_fitness: 'Dumbbell',
  sub_cha_religious: 'Flame',
  sub_cha_social: 'PartyPopper',
  sub_cha_family: 'Heart',
  sub_ent_movie: 'Disc3',
  sub_ent_sub: 'Music',
  sub_ent_travel: 'Luggage',
  sub_exp_misc: 'MoreHorizontal',
};

/** A stored value the renderer can use as-is: a Lucide name, or a
 * legacy `pic:` / explicit `anim:` value with a non-empty key.
 * Empty, emoji and other legacy strings are not usable. */
function usableIconValue(value: string | null | undefined): string | null {
  const raw = (value || '').trim();
  if (!raw) return null;
  if (raw.startsWith('pic:') || raw.startsWith('anim:')) {
    return raw.slice(raw.indexOf(':') + 1).trim() ? raw : null;
  }
  return /^[A-Z][A-Za-z0-9]*$/.test(raw) ? raw : null;
}

/**
 * Resolve the icon VALUE for a sub-category, on read. The
 * sub-category's own usable icon wins (including `pic:`/`anim:`
 * passthrough — rendering maps `pic:` to Lucide); a seeded, empty
 * or unusable value on a default sub-category resolves to its seed
 * Lucide icon; otherwise the parent's usable icon, else the
 * parent default category's seed; else 'Tag'. Stored data is
 * never rewritten.
 */
export function resolveSubCategoryIconValue(
  sub: SubCategory | null | undefined,
  parent: { icon?: string | null; id?: string | null } | null | undefined,
): string {
  const own = usableIconValue(sub?.icon);
  if (own) return own;
  if (sub?.id) {
    const seed = DEFAULT_SUBCATEGORY_SEED_ICONS[sub.id];
    if (seed) return seed;
  }
  const parentIcon = usableIconValue(parent?.icon);
  if (parentIcon) return parentIcon;
  if (parent?.id) {
    const parentSeed = DEFAULT_CATEGORY_SEED_ICONS[parent.id];
    if (parentSeed) return parentSeed;
  }
  return 'Tag';
}
