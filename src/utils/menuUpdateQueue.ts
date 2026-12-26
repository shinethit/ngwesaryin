// [v7.8.7] Durable retry queue for public-shop menu price updates.
//
// Root cause of the 2026-12-26 report: BOC is a public shop, so its
// menu write goes straight to Firestore `public_shops` via
// safeUpdateDoc (attempt-only, 8s timeout, no queue). When that one
// attempt fails — permission, timeout, VPN route — the update was
// simply lost and the modal blamed the connection ("try again")
// even with Wi-Fi on. Now a failed public menu write is persisted
// on-device and retried automatically (boot, `online`, interval)
// until Firestore confirms it. Latest items per shop win.
export interface QueuedMenuUpdate {
  shopId: string;
  shopName: string;
  items: unknown[];
  queuedAt: number;
}

export const MENU_UPDATE_QUEUE_KEY = 'ngwesaryin:menu-update-queue:v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadMenuUpdateQueue(storage: StorageLike | null = defaultStorage()): QueuedMenuUpdate[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(MENU_UPDATE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is QueuedMenuUpdate =>
        !!e && typeof e.shopId === 'string' && Array.isArray(e.items),
    );
  } catch {
    return [];
  }
}

function saveMenuUpdateQueue(queue: QueuedMenuUpdate[], storage: StorageLike | null): void {
  if (!storage) return;
  try {
    if (queue.length === 0) storage.removeItem(MENU_UPDATE_QUEUE_KEY);
    else storage.setItem(MENU_UPDATE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Storage full/blocked — the in-modal error still tells the truth.
  }
}

export function enqueueMenuUpdate(
  entry: Omit<QueuedMenuUpdate, 'queuedAt'>,
  storage: StorageLike | null = defaultStorage(),
): QueuedMenuUpdate[] {
  const queue = loadMenuUpdateQueue(storage).filter((e) => e.shopId !== entry.shopId);
  queue.push({ ...entry, queuedAt: Date.now() });
  saveMenuUpdateQueue(queue, storage);
  return queue;
}

export async function drainMenuUpdateQueue(
  write: (shopId: string, items: unknown[]) => Promise<boolean>,
  storage: StorageLike | null = defaultStorage(),
): Promise<{ applied: string[]; remaining: QueuedMenuUpdate[] }> {
  const queue = loadMenuUpdateQueue(storage);
  const applied: string[] = [];
  const remaining: QueuedMenuUpdate[] = [];
  for (const entry of queue) {
    let ok = false;
    try {
      ok = await write(entry.shopId, entry.items);
    } catch {
      ok = false;
    }
    if (ok) applied.push(entry.shopName || entry.shopId);
    else remaining.push(entry);
  }
  saveMenuUpdateQueue(remaining, storage);
  return { applied, remaining };
}
