// [v7.7.50] Special categories are identified by their exact
// built-in ID ONLY — never by name.
//
// User report 2026-12-18: the custom expense category
// "ကျောင်း ယာဉ် အသုံး" (school vehicle use) showed the whole
// Vehicle Management form (fuel/service tiles, vehicle picker,
// odometer) because TransactionModal's vehicle check matched any
// name containing "ယာဉ်" / "ကား" / "vehicle", any sub-category
// name containing "ဆီ", the transport category, and id
// substrings. A name is the user's own label: "ယာဉ်စီမံက
// ယာဉ်စီမံသပ်သပ်ပဲ ဖြစ်ရမယ်" — vehicle management is vehicle
// management alone.
//
// The built-in categories keep their IDs when renamed, and
// cat_vehicle is re-seeded on startup when missing (App.tsx /
// categoryCleanUp), so exact-ID checks lose nothing. Custom
// categories always get the normal form, whatever they are called.
// The same rule covers transfer: a custom "ငွေလွှဲ ဝန်ဆောင်ခ"
// is a normal expense, not a paired wallet transfer.

export const VEHICLE_MANAGEMENT_CATEGORY_ID = 'cat_vehicle';
export const TRANSFER_CATEGORY_ID = 'cat_transfer';

/** The one Vehicle Management category, by exact ID. */
export function isVehicleManagementCategory(
  category: { id?: string | null } | null | undefined,
): boolean {
  return category?.id === VEHICLE_MANAGEMENT_CATEGORY_ID;
}

/** Find Vehicle Management in a list — exact ID, so a custom
 *  category with a vehicle-ish name listed first can never
 *  capture fuel / service / tire saves. */
export function findVehicleManagementCategory<T extends { id: string }>(
  categories: readonly T[],
): T | undefined {
  return categories.find((c) => c.id === VEHICLE_MANAGEMENT_CATEGORY_ID);
}

/** The one Transfer category, by exact ID. */
export function isTransferCategoryId(id: string | null | undefined): boolean {
  return id === TRANSFER_CATEGORY_ID;
}
