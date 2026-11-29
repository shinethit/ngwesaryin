// [v7.6.64] Shop map links — no map library, no new dependency.
// The map itself opens in the device's map app / browser (an
// external Google Maps link, the pattern ShopCard already used).
// A shop WITH coordinates links straight to the point; a shop
// WITHOUT coordinates links to an address search instead — never
// a fake map, never invented coordinates. Opening a map needs
// internet; GPS is only used to fill coordinates in the form,
// never required to save a shop — the UI says so plainly.

export interface ShopMapInput {
  name: string;
  stateRegion?: string;
  township?: string;
  address?: string;
  addresses?: string[];
  latitude?: number;
  longitude?: number;
}

function firstAddress(shop: ShopMapInput): string {
  if (shop.addresses && shop.addresses.length > 0) return shop.addresses[0] || '';
  return shop.address || '';
}

export function hasShopCoordinates(shop: ShopMapInput): boolean {
  return (
    typeof shop.latitude === 'number' &&
    Number.isFinite(shop.latitude) &&
    typeof shop.longitude === 'number' &&
    Number.isFinite(shop.longitude)
  );
}

function isValidCoordinate(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/** Parse a coordinate text field: Myanmar digits + blanks allowed, empty = undefined. */
export function parseCoordinate(value: string): number | undefined {
  const cleaned = value.replace(/[၀-၉]/g, (ch) => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(ch))).trim();
  if (!cleaned) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * The external-map URL for a shop: `lat,lng` when valid
 * coordinates exist, otherwise a search for name + region +
 * township + address. Returns '' only when there is nothing at
 * all to search for (no name and no address).
 */
export function buildShopMapUrl(shop: ShopMapInput): string {
  if (
    hasShopCoordinates(shop) &&
    isValidCoordinate(shop.latitude as number, shop.longitude as number)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`;
  }
  const query = `${shop.name || ''} ${shop.stateRegion || ''} ${shop.township || ''} ${firstAddress(shop)}`
    .replace(/\s+/g, ' ')
    .trim();
  if (!query) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
