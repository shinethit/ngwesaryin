// [v7.6.46] Balance tone rule for the Records navy balance card (and
// anywhere a balance is shown on a dark surface): negative is red,
// below 100,000 MMK is yellow, 100,000 and above stays white.
// Boundaries: exactly 100,000 -> white; 0 -> yellow; -1 -> red.
// Red takes precedence (a negative is also < 100,000).
// [v7.6.57] SATURATED shades: the -300 shades read washed-out pink/grey
// on the navy card (the user showed the card twice asking whether the
// colour is vivid — it was not). -400 shades keep the SAME semantics
// and boundaries, only the saturation changes: rose-400 #fb7185,
// amber-400 #fbbf24, white unchanged.
// [v7.6.60] FLAT like the Hero: the v7.6.58 gradient ground,
// tinted chips and luminous glow were never asked for — the user
// rejected them as a colour wash ('ရောင်ပြေး') and not beautiful.
// They are removed. The card is flat navy again, figures carry
// FLAT tone colours only, like the Dashboard hero. The -400
// saturation and the semantics/boundaries below are unchanged.
// [v7.6.62] RESTORED: the v7.6.61 shades (red-400 / amber-300)
// were justified in comments as 'the Hero's tier scale
// (heroHealthText)' — that justification is FALSE, proved from
// code. heroHealthText (Dashboard.tsx:358-367) maps FINANCIAL
// HEALTH tiers: calculateFinancialHealth (financialHealth.ts:166)
// scores the savings rate, debt ratio and deficit state, NOT the
// 100,000 MMK balance threshold — e.g. a 50,000 MMK balance with
// a 55% savings rate scores 'super_surplus' (purple-300), and a
// 500,000 MMK balance with negative flow scores 'negative'
// (rose-400). The scales answer different questions, and red-400
// appears NOWHERE in heroHealthText (negative/critical are
// rose-400). So the -400 shades from v7.6.57 are restored
// exactly: negative rose-400 #fb7185, low amber-400 #fbbf24,
// high white. Semantics and boundaries are UNCHANGED.
export const LOW_BALANCE_THRESHOLD_MMK = 100000;

/** Tailwind text colour for a balance value on the navy card. */
export function balanceToneClass(
  value: number,
): 'text-rose-400' | 'text-amber-400' | 'text-white' {
  if (value < 0) return 'text-rose-400';
  if (value < LOW_BALANCE_THRESHOLD_MMK) return 'text-amber-400';
  return 'text-white';
}

// [v7.6.75 PENDING-A] Light-surface variant of the SAME rule, for
// balances shown on WHITE cards (wallet cards in WalletsView).
// The dark-surface -400 shades are unreadable on white (measured
// WCAG contrast on #ffffff: rose-400 2.69:1, amber-400 1.67:1),
// so the variant uses the -600 shades instead: rose-600 4.70:1
// (passes AA), amber-600 3.19:1 (passes the 3:1 large-text bar
// for the text-xl font-black figure), high stays slate-900
// (17.85:1 — the colour the cards already used for every
// balance). Semantics and boundaries are IDENTICAL to
// balanceToneClass: red takes precedence, exactly 100,000 is
// high, 0 is low. `value` is MMK: convert a foreign-currency
// balance with convertToMMK first, as WalletsView does for every
// other MMK comparison. balanceToneClass is UNCHANGED — the
// Records navy card keeps its colours exactly.
/** Tailwind text colour for a balance value on a white card. */
export function balanceToneClassLight(
  valueMMK: number,
): 'text-rose-600' | 'text-amber-600' | 'text-slate-900' {
  if (valueMMK < 0) return 'text-rose-600';
  if (valueMMK < LOW_BALANCE_THRESHOLD_MMK) return 'text-amber-600';
  return 'text-slate-900';
}
