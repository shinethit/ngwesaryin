// [v7.6.90] Merge-all clarity pins: the zero-mergeable reason,
// persistent named results (merge-all + per-pair), the hidden
// overview mount, and the bar-pin CSS/class wiring.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SHOP_MERGE_STRINGS } from '../../components/shops/shopMergeStrings';
import { textOf } from '../i18nText';

function normalizeTestPath(p: string): string {
  return p.replace(/\\/g, '/');
}
function src(rel: string): string {
  return readFileSync(new URL(normalizeTestPath(rel), import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

describe('mergeAllNoMergeable string', () => {
  it('exists in all four languages, th/zh real, {0} placeholder present', () => {
    const d = SHOP_MERGE_STRINGS.mergeAllNoMergeable;
    expect(d.my).toContain('{0}');
    expect(d.en).toContain('{0}');
    expect(d.th).toContain('{0}');
    expect(d.zh).toContain('{0}');
    expect(d.th).not.toBe(d.en);
    expect(d.zh).not.toBe(d.en);
    expect(textOf(SHOP_MERGE_STRINGS.mergeAllNoMergeable, 'my')).toContain('ပေါင်း၍ ရသော စုံ မရှိပါ');
    expect(textOf(SHOP_MERGE_STRINGS.mergeAllNoMergeable, 'en')).toContain('No mergeable pairs');
  });
});

describe('ShopDuplicateMerge result + reason wiring (v7.6.90)', () => {
  const dm = src('../../components/shops/ShopDuplicateMerge.tsx');
  it('shows the zero-mergeable reason under the disabled button', () => {
    expect(dm).toContain('data-merge-all-zero-reason');
    // [v7.6.91] The reason slot now covers pre-scan and
    // scan-error too: gated only by !scanning, with the
    // pre-scan / error / 0-groups / refused branches inside.
    expect(dm).toContain('mergeAllPlan.mergeable.length === 0 && !scanning');
    expect(dm).toContain("t('mergeAllNoMergeable')");
    expect(dm).toContain("disabled={scanning || merging || mergingAll || mergeAllPlan.mergeable.length === 0}");
  });
  it('merge-all result carries merged/refused pairs by name', () => {
    expect(dm).toContain('setMergeAllResult({ merged, refused, failed, mergedPairs, refusedPairs });');
    expect(dm).toContain('mergedPairs.push({ kept: pair.preview.survivor.name, dropped: pair.preview.dropped.name })');
    expect(dm).toContain('refusedPairs.push({ kept: rp.preview.survivor.name, dropped: rp.preview.dropped.name })');
    expect(dm).toContain('data-merge-all-result');
  });
  it('per-pair result is set AFTER the trailing rescan, with names', () => {
    const cm = dm.slice(dm.indexOf('const confirmMerge'));
    const scanAt = cm.indexOf('await runScan();');
    const okAt = cm.indexOf("setResultKind('ok');");
    expect(scanAt).toBeGreaterThan(0);
    expect(okAt).toBeGreaterThan(scanAt);
    expect(dm).toContain("setPairResult({ kind: 'ok', kept: keptName, dropped: droppedName });");
    expect(dm).toContain('data-merge-result');
  });
  it('scan stays on-demand: no auto-scan effect in the panel', () => {
    expect(dm).not.toContain('useEffect');
  });
});

describe('AdminPanel Phase 2 tabs (dash admin)', () => {
  const ap = src('../../components/AdminPanel.tsx');
  it('renders server-backed tabs; analytics is a Phase 3 placeholder', () => {
    for (const tab of ['overview', 'users', 'audit', 'broadcast', 'codes', 'contact', 'analytics']) {
      expect(ap).toContain(`activeTab === '${tab}'`);
    }
    expect(ap).toContain('Analytics — Phase 3');
    expect(ap).not.toContain("from 'firebase/firestore'");
  });
});

describe('bar-pin CSS/class wiring (v7.6.97)', () => {
  it('index.css removes the root overflow hazard and empties the bar-pin rules', () => {
    const raw = src('../../index.css');
    const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toContain('.bar-pin-top');
    expect(css).toContain('.bar-pin-bottom');
    expect(css).not.toContain('overflow-x: clip');
    expect(css).not.toContain('position: -webkit-sticky;');
    // (translateZ(0) still legitimately GPU-promotes inner scroll
    // containers in the mobile media query — only the bar-pin rules
    // must be free of it, asserted on their bodies below.)
    // The bar-pin rule bodies carry no position/transform rule.
    for (const sel of ['.bar-pin-top', '.bar-pin-bottom']) {
      const m = new RegExp(sel.replace('.', '\\.') + '\\s*\\{([^}]*)\\}').exec(css);
      expect(m).not.toBeNull();
      expect(m![1]).not.toContain('position');
      expect(m![1]).not.toContain('transform');
    }
    // No standalone html/body rule sets any overflow.
    expect(/(^|[}\n])\s*(html|body)\s*\{[^}]*overflow\s*:/.test(css)).toBe(false);
    expect(raw).toContain('WebKit Bug 160953');
  });
  it('Navbar is fixed and App keeps the bottom-bar marker, nothing else moved', () => {
    expect(src('../../components/Navbar.tsx')).toContain('bar-pin-top');
    expect(src('../../App.tsx')).toContain('bar-pin-bottom');
    expect(src('../../components/Navbar.tsx')).toContain('fixed top-0 left-0 right-0 z-50 bg-white');
    expect(src('../../components/Navbar.tsx')).not.toContain('sticky top-0');
  });
  it('Windows backslash paths normalise to slash paths', () => {
    expect(normalizeTestPath('src\\components\\shops\\x.tsx')).toBe('src/components/shops/x.tsx');
  });
});
