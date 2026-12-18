// [v7.7.61] Seasonal (Christmas / winter) theme: falling snow plus
// small touches. Pure date/mode logic, kept apart from rendering so
// the boundaries are unit-testable. 'auto' is on 1 December through
// 5 January inclusive (local date) and off outside that window.
export type SeasonalThemeMode = 'auto' | 'on' | 'off';

export function isSeasonalDate(date: Date): boolean {
  const month = date.getMonth(); // 0 = January, 11 = December
  if (month === 11) return true;
  if (month === 0) return date.getDate() <= 5;
  return false;
}

export function isSeasonalThemeOn(mode: SeasonalThemeMode, date: Date = new Date()): boolean {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  return isSeasonalDate(date);
}

/** Snow only falls when the theme is on AND motion is allowed. */
export function shouldShowSnow(
  mode: SeasonalThemeMode,
  prefersReducedMotion: boolean,
  date: Date = new Date(),
): boolean {
  return !prefersReducedMotion && isSeasonalThemeOn(mode, date);
}

export function parseSeasonalThemeMode(raw: string | null): SeasonalThemeMode {
  try {
    if (!raw) return 'auto';
    const parsed = raw.startsWith('"') ? JSON.parse(raw) : raw;
    return parsed === 'on' || parsed === 'off' ? parsed : 'auto';
  } catch {
    return 'auto';
  }
}
