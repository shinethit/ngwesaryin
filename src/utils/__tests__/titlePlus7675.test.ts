// [v7.6.75 fix2] Gate completions: (1-F4) the Notifications header
// title span must not truncate, so the full title shows in both
// languages; (3-F2) the Add Wallet button must show a single plus
// (the Plus icon) with no leading '+ ' in the label text. Source
// reads use `new URL` — NO path comparisons, NO path.join/readdirSync.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const NOTIF_SRC = readFileSync(
  new URL('../../components/NotificationModal.tsx', import.meta.url),
  'utf8',
);
const WALLETS_SRC = readFileSync(
  new URL('../../components/WalletsView.tsx', import.meta.url),
  'utf8',
);

describe('Add Wallet button shows a single plus (3-F2)', () => {
  it('label branches contain no leading plus prefix', () => {
    expect(WALLETS_SRC).toContain(
      "{pick('ပိုက်ဆံအိတ်အသစ်', 'Add Wallet', lang)}",
    );
    expect(WALLETS_SRC).not.toContain("'+ ပိုက်ဆံအိတ်အသစ်'");
    expect(WALLETS_SRC).not.toContain("{pick('အကောင့်သစ်', 'Add Wallet', lang)}");
    expect(WALLETS_SRC).not.toContain("'+ Add Wallet'");
  });

  it('the Plus icon stays as the single plus on the button', () => {
    expect(WALLETS_SRC).toContain('<Plus className="w-4 h-4 text-white stroke-[2.5]" />');
  });
});

describe('Notifications header title shows in full (1-F4)', () => {
  it('the title span has no truncate class', () => {
    const titleLine = NOTIF_SRC.split('\n').find((line) =>
      line.includes('Notifications & Alerts'),
    );
    expect(titleLine).toBeDefined();
    expect(titleLine).not.toContain('truncate');
    expect(titleLine).toContain('<span>');
    expect(titleLine).toContain("{pick('အသိပေးချက်များ', 'Notifications & Alerts', lang)}");
  });

  it('both language title strings are unchanged', () => {
    expect(NOTIF_SRC).toContain('အသိပေးချက်များ');
    expect(NOTIF_SRC).toContain('Notifications & Alerts');
  });
});
