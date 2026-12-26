// [v7.8.7] Guest-scope poisoning: a write queued while the app had
// fallen back to the 'guest' scope (offline/VPN boot before the
// cached identity landed) carries targetUid 'guest'. No PG session
// can ever confirm users/guest/... so it dead-letters forever even
// after the real account signs back in. Once a real uid is known,
// retarget those tasks (and their payload userId) to it and let
// them drain; the record itself is untouched.
export interface RetargetableTask {
  targetUid: string;
  entityType: string;
  entityId: string;
  operation: string;
  data?: any;
  status?: string;
  retryCount?: number;
  lastError?: string;
  lastAttemptAt?: number;
}
export function retargetGuestTasks<T extends RetargetableTask>(tasks: T[], realUid: string | null | undefined): { tasks: T[]; changed: number } {
  if (!realUid || realUid === 'guest') return { tasks, changed: 0 };
  let changed = 0;
  const out = tasks.map((t) => {
    if (t.targetUid !== 'guest') return t;
    changed++;
    const data = t.data && typeof t.data === 'object'
      ? { ...t.data, ...(t.data.userId === 'guest' ? { userId: realUid } : {}) }
      : t.data;
    return { ...t, targetUid: realUid, data, status: 'pending', retryCount: 0, lastError: undefined, lastAttemptAt: 0 };
  });
  return { tasks: out, changed };
}
export function sanitizeWorkspaceId(id: string | null | undefined): string | null {
  return !id || id === 'guest' ? null : id;
}
