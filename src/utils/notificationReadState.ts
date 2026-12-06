// Bounded & pruned read-notification state management.
// Prevents unbounded localStorage growth across months while preserving all
// recent / active notification read marks.

const MAX_READ_NOTIFICATION_IDS = 350;
const STALE_DAY_AGE_MS = 90 * 86400000;

function extractTrailingDateMs(id: string): number | null {
  const dayMatch = /_(\d{4})-(\d{2})-(\d{2})$/.exec(id);
  if (dayMatch) {
    const ms = new Date(Number(dayMatch[1]), Number(dayMatch[2]) - 1, Number(dayMatch[3])).getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  const monthMatch = /_(\d{4})-(\d{2})$/.exec(id);
  if (monthMatch) {
    const ms = new Date(Number(monthMatch[1]), Number(monthMatch[2]) - 1, 1).getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function pruneReadNotificationIds(
  ids: readonly string[],
  nowMs: number = Date.now(),
): string[] {
  const seen = new Set<string>();
  const kept: string[] = [];
  for (let i = ids.length - 1; i >= 0; i--) {
    const id = ids[i];
    if (typeof id !== 'string' || !id || seen.has(id)) continue;
    const trailingMs = extractTrailingDateMs(id);
    if (trailingMs !== null && nowMs - trailingMs > STALE_DAY_AGE_MS) {
      continue;
    }
    seen.add(id);
    kept.push(id);
    if (kept.length >= MAX_READ_NOTIFICATION_IDS) break;
  }
  kept.reverse();
  return kept;
}

export function mergeReadNotificationIds(
  localIds: readonly string[],
  remoteIds: readonly string[],
  nowMs: number = Date.now(),
): string[] {
  return pruneReadNotificationIds([...remoteIds, ...localIds], nowMs);
}
