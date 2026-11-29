// [v7.6.64] Shop map links: coordinates preferred, address
// search fallback, empty when there is nothing to search.
// No map library, no new dependency. Pure helper tests +
// wiring assertions.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildShopMapUrl,
  hasShopCoordinates,
  parseCoordinate,
} from '../shopMap';
import type { ShopContact } from '../../types';

const CARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);
const MODAL_SRC = readFileSync(
  new URL('../../components/shops/ShopModal.tsx', import.meta.url),
  'utf8',
);

const shop = (overrides: Partial<ShopContact> = {}): ShopContact =>
  ({
    id: 's1',
    name: 'ABC Store',
    phone: '',
    phones: [],
    stateRegion: 'ရှမ်းပြည်နယ်',
    township: 'တောင်ကြီး',
    city: '',
    ward: '',
    address: 'Main Road',
    addresses: ['Main Road'],
    note: '',
    items: [],
    createdAt: 0,
    ...overrides,
  }) as ShopContact;

describe('parseCoordinate', () => {
  it('parses Latin and Myanmar digits', () => {
    expect(parseCoordinate('20.788')).toBe(20.788);
    expect(parseCoordinate('၂၀.၇၈၈')).toBe(20.788);
    expect(parseCoordinate('-97.037')).toBe(-97.037);
  });

  it('returns undefined for blanks and non-numbers', () => {
    expect(parseCoordinate('')).toBeUndefined();
    expect(parseCoordinate('  ')).toBeUndefined();
    expect(parseCoordinate('abc')).toBeUndefined();
    expect(parseCoordinate('NaN')).toBeUndefined();
  });

  it('parses out-of-range numbers — range is enforced at link time, not here', () => {
    // A 91 latitude is a real number; buildShopMapUrl falls back
    // to the address search instead of linking to a wrong point.
    expect(parseCoordinate('91')).toBe(91);
    const url = buildShopMapUrl(shop({ latitude: 91, longitude: 97.037 }));
    expect(url).not.toContain('91,97.037');
    expect(decodeURIComponent(url)).toContain('ABC Store');
  });
});

describe('hasShopCoordinates', () => {
  it('needs both latitude and longitude as finite numbers', () => {
    expect(hasShopCoordinates(shop({ latitude: 20.7, longitude: 97.0 }))).toBe(true);
    expect(hasShopCoordinates(shop({ latitude: 20.7 }))).toBe(false);
    expect(hasShopCoordinates(shop({}))).toBe(false);
    expect(hasShopCoordinates(shop({ latitude: NaN, longitude: 97.0 }))).toBe(false);
  });
});

describe('buildShopMapUrl', () => {
  it('prefers coordinates as a lat,lng query', () => {
    const url = buildShopMapUrl(shop({ latitude: 20.788, longitude: 97.037 }));
    expect(url).toBe(
      'https://www.google.com/maps/search/?api=1&query=20.788,97.037',
    );
  });

  it('falls back to the name + region + township + address search', () => {
    const url = buildShopMapUrl(shop({}));
    expect(url).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(decodeURIComponent(url)).toContain('ABC Store');
    expect(decodeURIComponent(url)).toContain('တောင်ကြီး');
    expect(decodeURIComponent(url)).toContain('Main Road');
  });

  it('returns empty only when there is nothing to search', () => {
    expect(buildShopMapUrl(shop({ name: '', stateRegion: '', township: '', address: '', addresses: [] }))).toBe('');
  });
});

describe('shop map wiring', () => {
  it('ShopCard links through the helper in both views', () => {
    expect(CARD_SRC).toContain('buildShopMapUrl(shop)');
    expect(CARD_SRC).toContain('hasShopCoordinates');
    expect(CARD_SRC).not.toContain('google.com/maps/search/?api=1&query=${encodeURIComponent');
  });

  it('ShopCard shows the no-location fallback in both views when there are no coordinates and no address', () => {
    // [v7.6.64 repair] The fallback used to sit inside the
    // `{primaryAddress && ...}` block, where its own
    // `!primaryAddress` condition could never hold; the grid view
    // had no fallback at all. Both views now render it as a
    // sibling of the address block, and both boxes open for the
    // no-coords/no-address case. (No test renderer in this repo;
    // the live render is proven by the 390px harness screenshots
    // in renders-7664-repair/.)
    const fallbacks = CARD_SRC.match(/!hasMapCoords && !primaryAddress && \(/g) || [];
    expect(fallbacks.length).toBe(2);
    expect(CARD_SRC).toContain('တည်နေရာ မရှိသေးပါ');
    expect(CARD_SRC).toContain('No location saved yet');
    expect(CARD_SRC).toContain(
      '(primaryAddress || secondaryPhones.length > 0 || shop.kpayNumber || (!hasMapCoords && !primaryAddress))',
    );
    expect(CARD_SRC).toContain(
      '(shop.kpayNumber || primaryAddress || shop.generalNotes || (!hasMapCoords && !primaryAddress))',
    );
  });

  it('ShopModal collects coordinates with a GPS button and an internet note', () => {
    expect(MODAL_SRC).toContain('formLatitude');
    expect(MODAL_SRC).toContain('geolocation');
    expect(MODAL_SRC).toContain('အင်တာနက် လိုအပ်ပါသည်');
  });

  it('ShopModal blocks a save with exactly one coordinate filled', () => {
    // [v7.6.64 repair] Both-or-neither: a lone coordinate was
    // silently ignored by buildShopMapUrl. No ShopModal test
    // renderer exists in this repo (vitest node env), so the guard
    // is pinned in source; the range checks below it are untouched.
    expect(MODAL_SRC).toContain('(latRaw && !lngRaw) || (!latRaw && lngRaw)');
    expect(MODAL_SRC).toContain('နှစ်ခုလုံး ထည့်ပါ');
    expect(MODAL_SRC).toContain('Enter both latitude and longitude, or leave both blank');
  });
});
