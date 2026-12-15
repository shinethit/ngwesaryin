// [Phase 5] Wallet create entry must stay findable: a labelled
// ပိုက်ဆံအိတ်အသစ် button in the Wallets header AND the empty
// state, never hidden at the plan limit (Free -> upgrade, Guest ->
// sign-in, both explained by the limit banner). Source-text
// assertions, same pattern as walletSelectionLabel7619.test.ts
// (vitest node env, no test renderer). NO path comparisons:
// sources are read via new URL(..., import.meta.url).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const WALLETS_SRC = readFileSync(
  new URL('../../components/WalletsView.tsx', import.meta.url),
  'utf8',
);
const I18N_SRC = readFileSync(
  new URL('../../data/i18nTables.ts', import.meta.url),
  'utf8',
);

const LABEL = "{pick('ပိုက်ဆံအိတ်အသစ်', 'Add Wallet', lang)}";

describe('wallet create entry (Phase 5)', () => {
  it('header and empty state both carry the labelled create button', () => {
    // Exactly two render sites share the one label/handler.
    expect(WALLETS_SRC.split(LABEL).length - 1).toBe(2);
    expect(WALLETS_SRC.split('onClick={handleOpenAddWallet}').length - 1).toBe(2);
    // Empty state is not a dead end: art + message + button.
    const empty = WALLETS_SRC.slice(
      WALLETS_SRC.indexOf('displayedWallets.length === 0'),
      WALLETS_SRC.indexOf('displayedWallets.map'),
    );
    expect(empty).toContain(LABEL);
    expect(empty).toContain('onClick={handleOpenAddWallet}');
  });

  it('the old sign-up-sounding label is gone from the create entry', () => {
    expect(WALLETS_SRC).not.toContain("{pick('အကောင့်သစ်', 'Add Wallet', lang)}");
  });

  it('create buttons keep a 44px target and no tracking/uppercase on the Myanmar label', () => {
    const buttons = WALLETS_SRC.split('\n').filter(
      (line) => line.includes('bg-violet-600') && line.includes('min-h-11'),
    );
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    for (const line of buttons) {
      expect(line).not.toContain('tracking-');
      expect(line).not.toContain('uppercase');
    }
    // Mobile: header actions take the full row, buttons share it.
    expect(WALLETS_SRC).toContain('flex items-center gap-2 w-full sm:w-auto');
  });

  it('at the limit the entry explains instead of hiding', () => {
    const handler = WALLETS_SRC.slice(
      WALLETS_SRC.indexOf('const handleOpenAddWallet'),
      WALLETS_SRC.indexOf('const handleOpenEditWallet'),
    );
    expect(handler).toContain("if (isAtLimit && plan === 'free')");
    expect(handler).toContain('onOpenUpgradeModal();');
    expect(handler).toContain("if (isAtLimit && plan === 'guest' && onOpenSignIn)");
    expect(handler).toContain('onOpenSignIn();');
    // Below the limit (incl. Premium) the form opens.
    expect(handler).toContain('setWalletToEdit(null);');
    expect(handler).toContain('setIsWalletModalOpen(true);');
    // Limit banner stays, with a guest sign-in action.
    expect(WALLETS_SRC).toContain("plan === 'guest' && onOpenSignIn ? onOpenSignIn : onOpenUpgradeModal");
  });

  it('new pick pairs have th/zh entries in i18nTables', () => {
    expect(I18N_SRC).toContain('["ပိုက်ဆံအိတ်အသစ်", "Add Wallet", "เพิ่มกระเป๋าเงิน", "添加钱包"]');
    expect(I18N_SRC).toContain('["ပိုက်ဆံအိတ် မရှိသေးပါ", "No wallets yet"');
    expect(I18N_SRC).toContain('Sign in to add more wallets.');
  });
});
