// [v7.6.77] Updater name hidden on public shop cards: the card must
// never render the updater's name or email prefix — neither in the
// compact header, nor on menu item tiles, nor in the detail list,
// nor in the card footer (which also carried the FULL email in a
// hover tooltip). Display only: addedBy/addedByUid writes and the
// ownership logic (isShopOwner/canManage/canDelete) are untouched.
// The update DATE in the detail list stays visible. Source-text
// assertions (same pattern as costRangePreset7676.test.ts) — the
// components have no test renderer in this repo (vitest node env,
// no testing-library); runtime behaviour is verified by renders.
// URL-based source reads only: NO path comparisons, so no Windows
// separator risk.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const SHOPCARD_SRC = readFileSync(
  new URL('../../components/shops/ShopCard.tsx', import.meta.url),
  'utf8',
);

describe('updater name hidden on shop cards (v7.6.77)', () => {
  it('renders no email-prefix name anywhere on the card', () => {
    // All four render sites used addedBy.split('@')[0]; none may survive.
    expect(SHOPCARD_SRC).not.toContain("split('@')");
    expect(SHOPCARD_SRC).not.toContain('item.addedBy');
    expect(SHOPCARD_SRC).not.toContain('pub.addedBy');
  });

  it('carries no full-email tooltip and no Contributor Attribution block', () => {
    expect(SHOPCARD_SRC).not.toContain('title={pub.addedBy}');
    expect(SHOPCARD_SRC).not.toContain('Contributor Attribution');
  });

  it('keeps the update date in the detail list', () => {
    expect(SHOPCARD_SRC).toContain(
      "new Date(item.updatedAt).toLocaleDateString('en-GB')",
    );
  });

  it('keeps prices rendering on the item tiles', () => {
    expect(SHOPCARD_SRC).toContain('{item.price.toLocaleString(\'en-US\')} Ks');
  });

  it('keeps the addedByUid ownership logic untouched', () => {
    // isShopOwner / canManage / canDelete still gate on addedByUid.
    expect(SHOPCARD_SRC).toContain('pub?.addedByUid');
    expect(SHOPCARD_SRC).toContain('auth.currentUser?.uid === pub?.addedByUid');
  });

  it('drops the now-unused User icon import', () => {
    const importLine = SHOPCARD_SRC.split('\n').find((l) =>
      l.includes("from 'lucide-react'"),
    );
    expect(importLine).toBeDefined();
    expect(importLine).toContain('ThumbsUp, AlertTriangle');
    expect(importLine).not.toContain('User,');
  });
});
