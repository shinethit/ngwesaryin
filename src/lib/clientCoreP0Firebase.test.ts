/**
 * client-core P0 (part C) — firebase.ts caller pins.
 *
 * P0-2: on a PG session (engine + token + canRouteDocToPostgres),
 * a PG-owned path whose route returns routed=false or throws must
 * NEVER fall through to Firestore — that splits the record across
 * engines (PG reads never see the Firestore copy; a Firestore
 * delete leaves the PG row to resurrect on the next pull).
 * Owned + unrouted/throw: queue the retry / record the delete
 * intent where a queue entity exists, report unconfirmed (false).
 * Non-owned paths (public_shops, visitors, admins, account
 * deletion) keep the Firestore fallthrough.
 *
 * Plus: safeSetDoc outcome 'local' (SDK-local accept, no server
 * confirmation) must keep the retry queued and report false for
 * entity paths — never removeUpsertOnly — while no-entity
 * admin/public paths keep reporting true.
 *
 * Source-level pins (repo style): firebase.ts initializes the SDK
 * at import, so the wiring is pinned by text + ordering, which is
 * exactly what regressed before (fallthrough after the PG block).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('./firebase.ts', import.meta.url), 'utf8');

/** Slice one exported function body up to the next top-level export. */
function fnBody(name: string): string {
  const start = src.indexOf(`export async function ${name}`);
  expect(start, `${name} exists`).toBeGreaterThanOrEqual(0);
  const rest = src.slice(start + 1);
  const next = rest.indexOf('\nexport ');
  return next === -1 ? rest : rest.slice(0, next);
}

const occurrences = (haystack: string, needle: string) =>
  haystack.split(needle).length - 1;

describe('client-core P0-2: PG-owned paths never fall through to Firestore', () => {
  it('all three safe* shortcuts consult isPostgresOwnedPath via dynamic import', () => {
    expect(occurrences(src, 'isPostgresOwnedPath } = await import(\'./postgresDocRouter\')')).toBe(4); // +v7.7.90 safeUpdateDoc no-token fail-closed
    for (const fn of ['safeSetDoc', 'safeDeleteDoc', 'safeUpdateDoc']) {
      expect(fnBody(fn)).toContain('pgOwned = isPostgresOwnedPath(docRef.path)');
    }
  });

  it('safeSetDoc: owned + routed=false/throw queues users-4seg retry, returns false', () => {
    const body = fnBody('safeSetDoc');
    // Ownership is decided BEFORE routing, so the catch can use it.
    expect(body.indexOf('pgOwned = isPostgresOwnedPath')).toBeLessThan(
      body.indexOf('await routeSetDocToPostgres'),
    );
    // Both the routed=false leg and the throw leg stop here.
    expect(occurrences(body, 'if (pgOwned) { await queueOwnedRetry(); return false; }')).toBe(2);
    // Retry enqueue is users 4-seg only; root-doc / sharedWallets
    // owned writes still return false (caller leg above is
    // unconditional on pgOwned, the enqueue leg is not).
    const retry = body.slice(body.indexOf('const queueOwnedRetry'), body.indexOf('    };\n    try {', body.indexOf('const queueOwnedRetry')));
    expect(retry).toContain("p.length === 4 && p[0] === 'users'");
    expect(retry).toContain("syncQueue.enqueue(p[2] as any, p[3], 'upsert', p[1], data, { idempotencyKey })");
    // Non-owned paths still reach the Firestore transport below.
    expect(body.indexOf('executeSyncTask')).toBeGreaterThan(body.indexOf('queueOwnedRetry(); return false'));
  });

  it('safeDeleteDoc: owned + routed=false/throw records delete intent, returns false', () => {
    const body = fnBody('safeDeleteDoc');
    // Intent recorder is defined before the PG shortcut uses it.
    expect(body.indexOf('const recordDeleteIntent')).toBeLessThan(
      body.indexOf('routeDeleteDocToPostgres'),
    );
    expect(body.indexOf('pgOwned = isPostgresOwnedPath')).toBeLessThan(
      body.indexOf('await routeDeleteDocToPostgres'),
    );
    expect(occurrences(body, 'if (pgOwned) { await recordDeleteIntent(); return false; }')).toBe(2);
    // users/{uid} 2-seg delete = account deletion: never PG-owned
    // for delete, even though root-doc writes are.
    expect(body).toContain("!(parts.length === 2 && parts[0] === 'users')");
    // Non-owned deletes still reach the Firestore transport below.
    expect(body.indexOf('executeSyncTask')).toBeGreaterThan(
      body.lastIndexOf('recordDeleteIntent(); return false'),
    );
  });

  it('safeUpdateDoc: owned + routed=false/throw returns false, no Firestore updateDoc', () => {
    const body = fnBody('safeUpdateDoc');
    expect(body.indexOf('pgOwned = isPostgresOwnedPath')).toBeLessThan(
      body.indexOf('await routeSetDocToPostgres'),
    );
    expect(occurrences(body, 'if (pgOwned) return false;')).toBe(2);
    // updateDoc exists only below the PG shortcut (non-owned leg).
    expect(body.indexOf('updateDoc(docRef')).toBeGreaterThan(
      body.lastIndexOf('if (pgOwned) return false;'),
    );
  });
});

describe("client-core P0: safeSetDoc outcome 'local' is not confirmation", () => {
  it('entity paths enqueue the retry and return false, without removeUpsertOnly', () => {
    const body = fnBody('safeSetDoc');
    const localStart = body.indexOf("if (result.outcome === 'local')");
    expect(localStart).toBeGreaterThanOrEqual(0);
    // The local branch runs before the confirmed-path queue cleanup.
    expect(localStart).toBeLessThan(body.indexOf('syncQueue.removeUpsertOnly'));
    const localBranch = body.slice(localStart, body.indexOf('syncQueue.removeUpsertOnly'));
    expect(localBranch).toContain("'upsert'");
    expect(localBranch).toContain('syncQueue.enqueue(queueEntityType as any, queueEntityId');
    expect(localBranch).toContain('return false;');
    expect(localBranch).not.toContain('syncQueue.removeUpsertOnly');
    expect(localBranch).not.toContain('dispatchCloudTxConfirmed');
    // No queue entity (admin/public): local accept still reports true.
    expect(localBranch).toContain('return true;');
  });
});
