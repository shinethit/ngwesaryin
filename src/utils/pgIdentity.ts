// [v7.7.64] Firebase uid vs Postgres account id for the signed-in
// user. They can differ (the server may match an existing account
// by email), and user.uid deliberately stays the Firebase uid —
// Firebase listeners and paths are keyed by it, so swapping it
// app-wide would break them. Only the Postgres router translates:
// a workspace owner that is MY OWN Firebase uid becomes my
// Postgres account id. Any other owner (a shared workspace) is
// passed through untouched; the server normalises identities and
// checks membership itself.
let ownFirebaseUid: string | null = null;
let ownPgUid: string | null = null;

export function setPgIdentity(firebaseUid: string | null | undefined, pgUid: string | null | undefined): void {
  ownFirebaseUid = firebaseUid || null;
  ownPgUid = pgUid || null;
}

export function getOwnPgUid(): string | null { return ownPgUid; }
export function getOwnFirebaseUid(): string | null { return ownFirebaseUid; }

export function resolvePgWorkspaceOwner(
  targetUid: string,
  firebaseUid: string | null = ownFirebaseUid,
  pgUid: string | null = ownPgUid,
): string {
  return pgUid && firebaseUid && targetUid === firebaseUid ? pgUid : targetUid;
}
