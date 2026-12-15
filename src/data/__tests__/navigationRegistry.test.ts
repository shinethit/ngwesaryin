import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { NAVIGATION_REGISTRY } from '../navigationRegistry';

const DESKTOP_SRC = readFileSync(new URL('../../components/DesktopNavRail.tsx', import.meta.url), 'utf8');
const SIDEBAR_SRC = readFileSync(new URL('../../components/Sidebar.tsx', import.meta.url), 'utf8');
const ANALYTICS_SRC = readFileSync(new URL('../../components/AnalyticsView.tsx', import.meta.url), 'utf8');

describe('shared navigation registry', () => {
  it('has unique ids and includes each primary, setup, and optional destination once', () => {
    const ids = NAVIGATION_REGISTRY.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      'dashboard', 'transactions', 'budget', 'reports', 'wallets', 'debts', 'badges',
      'categories', 'data_management', 'settings', 'education', 'feedback', 'plans',
      'vehicles', 'shops', 'compare',
    ]);
  });

  it('drives both desktop and mobile navigation and removes the duplicate analytics switcher', () => {
    expect(DESKTOP_SRC).toContain("from '../data/navigationRegistry'");
    expect(SIDEBAR_SRC).toContain("from '../data/navigationRegistry'");
    // [v7.7.15] Mobile audit: tab labels are icon + plain text, no
    // duplicate emoji beside the Lucide icon.
    expect(ANALYTICS_SRC).not.toContain('📊');
    expect(ANALYTICS_SRC).not.toContain('🛒');
  });
});
