export const ASCII_ODOMETER_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
export const MYANMAR_ODOMETER_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'] as const;

export type OdometerDigitReel = typeof ASCII_ODOMETER_DIGITS | typeof MYANMAR_ODOMETER_DIGITS;

export type OdometerToken =
  | {
      kind: 'digit';
      key: string;
      char: string;
      digitIndex: number;
      reel: OdometerDigitReel;
    }
  | {
      kind: 'static';
      key: string;
      text: string;
    };

function resolveDigit(ch: string): { digitIndex: number; reel: OdometerDigitReel } | null {
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) {
    return { digitIndex: code - 48, reel: ASCII_ODOMETER_DIGITS };
  }
  if (code >= 0x1040 && code <= 0x1049) {
    return { digitIndex: code - 0x1040, reel: MYANMAR_ODOMETER_DIGITS };
  }
  return null;
}

/**
 * Splits a formatted currency / lakh / numeric string into digit reels keyed
 * relative to the decimal anchor (`int-0` at the ones place, `frac-0` after `.`)
 * so digits align naturally across magnitude shifts while leaving non-numeric
 * prefixes/units (including Burmese glyphs like သိန်း, ကျပ်) outside clipped reels.
 */
export function parseOdometerTokens(rawValue: string): OdometerToken[] {
  const text = String(rawValue ?? '');
  if (!text) return [];

  const chars = Array.from(text);
  const dotIdx = chars.indexOf('.');

  let intDigitsTotal = 0;
  for (let i = 0; i < (dotIdx === -1 ? chars.length : dotIdx); i++) {
    if (resolveDigit(chars[i]) !== null) intDigitsTotal++;
  }

  const tokens: OdometerToken[] = [];
  let seenIntDigits = 0;
  let seenFracDigits = 0;
  let afterDecimal = false;
  let staticBuffer = '';
  let staticCounter = 0;

  const flushStatic = () => {
    if (!staticBuffer) return;
    tokens.push({
      kind: 'static',
      key: `static-${staticCounter++}`,
      text: staticBuffer,
    });
    staticBuffer = '';
  };

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '.' && !afterDecimal) {
      afterDecimal = true;
      staticBuffer += ch;
      continue;
    }
    const resolved = resolveDigit(ch);
    if (resolved) {
      flushStatic();
      const key = afterDecimal
        ? `frac-${seenFracDigits++}`
        : `int-${Math.max(0, intDigitsTotal - 1 - seenIntDigits++)}`;
      tokens.push({
        kind: 'digit',
        key,
        char: ch,
        digitIndex: resolved.digitIndex,
        reel: resolved.reel,
      });
    } else {
      staticBuffer += ch;
    }
  }
  flushStatic();
  return tokens;
}
