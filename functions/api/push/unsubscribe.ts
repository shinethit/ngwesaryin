import { jsonResponse, readBearerToken, sha256Hex } from '../../_passkeyConfig';
import {
  firestoreDeleteDoc,
  firestoreGetDoc,
  firestoreListCollection,
  isSafeFirestoreDocId,
  verifyFirebaseIdToken,
} from '../../_firebaseAdminRest';
import type { PushEnv } from '../../_pushConfig';

/** Owner uid of pushIndex/<subId>, or null when the index doc is absent.
 *  pushIndex is not under the caller's uid, so ownership must be checked
 *  before deleting it. */
async function pushIndexOwner(env: PushEnv, subId: string): Promise<string | null> {
  const indexDoc = await firestoreGetDoc(env, `pushIndex/${subId}`);
  if (!indexDoc) return null;
  return String(indexDoc.uid ?? indexDoc.userId ?? '');
}

export const onRequestPost = async (context: {
  request: Request;
  env: PushEnv;
}): Promise<Response> => {
  try {
    const { request, env } = context;
    const idToken = readBearerToken(request);
    const verified = idToken ? await verifyFirebaseIdToken(idToken) : null;
    if (!verified) {
      return jsonResponse({ error: 'UNAUTHORIZED' }, 401);
    }

    const body = (await request.json().catch(() => ({}))) as {
      endpoint?: string;
      id?: string;
      all?: boolean;
    } | null;

    if (body?.all) {
      const subs = await firestoreListCollection(env, `users/${verified.uid}/pushSubscriptions`);
      for (const s of subs) {
        if (!isSafeFirestoreDocId(s.id)) continue;
        await firestoreDeleteDoc(env, `users/${verified.uid}/pushSubscriptions/${s.id}`).catch(() => {});
        // Fail closed: only delete the index doc if it is ours.
        const owner = await pushIndexOwner(env, s.id).catch(() => undefined);
        if (owner === verified.uid) {
          await firestoreDeleteDoc(env, `pushIndex/${s.id}`).catch(() => {});
        }
      }
      return jsonResponse({ removed: subs.length });
    }

    let subId = String(body?.id || '').trim();
    const endpoint = String(body?.endpoint || '').trim();
    if (!subId && endpoint) {
      subId = (await sha256Hex(`${verified.uid}:${endpoint}`)).slice(0, 40);
    }
    if (!subId) {
      return jsonResponse({ error: 'MISSING_SUBSCRIPTION_ID' }, 400);
    }
    if (!isSafeFirestoreDocId(subId)) {
      return jsonResponse({ error: 'INVALID_SUBSCRIPTION_ID' }, 400);
    }

    const owner = await pushIndexOwner(env, subId);
    if (owner !== null && owner !== verified.uid) {
      return jsonResponse({ error: 'FORBIDDEN' }, 403);
    }

    await firestoreDeleteDoc(env, `users/${verified.uid}/pushSubscriptions/${subId}`);
    if (owner === verified.uid) {
      await firestoreDeleteDoc(env, `pushIndex/${subId}`);
    }
    return jsonResponse({ removed: 1, id: subId });
  } catch (err: any) {
    return jsonResponse({ error: 'UNSUBSCRIBE_FAILED', message: err?.message || 'Internal error' }, 500);
  }
};
