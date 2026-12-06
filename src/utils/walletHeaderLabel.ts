// [v7.6.68] Card-header wallet button label (user correction,
// 2026-12-01 14:47): when there is exactly ONE wallet in total,
// the button shows that wallet's NAME (which wallet it is must
// be visible); with more than one wallet it shows the count
// display exactly as before. The rule is on the TOTAL wallet
// count, not the scoped count: a single wallet picked out of
// many still shows the count display, as today. Pure function;
// the name resolution mirrors the row wallet pill
// ((lang === 'my' ? name : nameEn) || name). An empty name falls
// back to the count display rather than rendering blank.
import type { Wallet } from '../types';
import type { Lang } from './i18n';
import { nameOf } from './i18nText';

export function getWalletHeaderLabel(
  wallets: Pick<Wallet, 'name' | 'nameEn'>[],
  scopeCount: number,
  lang: Lang,
): string {
  if (wallets.length === 1) {
    const only = wallets[0];
    const name = nameOf(only, lang);
    if (name) return name;
  }
  return lang === 'my'
    ? `ပိုက်ဆံအိတ် ${scopeCount} ခု`
    : scopeCount === 1
      ? '1 wallet'
      : `${scopeCount} wallets`;
}
