import {
  jsonResponse,
  PasskeyEnv,
  readBearerToken,
  sha256Hex,
} from '../../_passkeyConfig';
import {
  firestoreDeleteDoc,
  firestoreGetDoc,
  firestoreListCollection,
  isSafeFirestoreDocId,
  verifyFirebaseIdToken,
} from '../../_firebaseAdminRest';

export const onRequestPost = async (context: {
  request: Request;
  env: PasskeyEnv;
}): Promise<Response> => {
  try {
    const { request, env } = context;
    if (!env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
      return jsonResponse({ error: 'SERVER_NOT_CONFIGURED' }, 500);
    }

    const idToken = readBearerToken(request);
    const verifiedUser = idToken ? await verifyFirebaseIdToken(idToken) : null;
    if (!verifiedUser) {
      return jsonResponse({ error: 'UNAUTHORIZED' }, 401);
    }

    const body = (await request.json().catch(() => ({}))) as {
      credId?: string;
      all?: boolean;
    } | null;

    if (body?.all) {
      const docs = await firestoreListCollection(env, `users/${verifiedUser.uid}/passkeys`);
      for (const d of docs) {
        const credId = String(d.data.credId || d.id);
        const hash = String(d.data.credIdHash || (await sha256Hex(credId)));
        // Stored fields are not trusted as path segments: skip anything
        // that is not a plain ID, and only delete an index doc we own.
        if (isSafeFirestoreDocId(credId)) {
          await firestoreDeleteDoc(env, `users/${verifiedUser.uid}/passkeys/${credId}`);
        }
        if (isSafeFirestoreDocId(hash)) {
          const indexDoc = await firestoreGetDoc(env, `passkeyIndex/${hash}`).catch(() => undefined);
          if (indexDoc === null || indexDoc?.uid === verifiedUser.uid) {
            await firestoreDeleteDoc(env, `passkeyIndex/${hash}`);
          }
        }
      }
      return jsonResponse({ revokedCount: docs.length });
    }

    const credId = typeof body?.credId === 'string' ? body.credId.trim() : '';
    if (!credId) {
      return jsonResponse({ error: 'CREDENTIAL_ID_REQUIRED' }, 400);
    }
    if (!isSafeFirestoreDocId(credId)) {
      return jsonResponse({ error: 'INVALID_CREDENTIAL_ID' }, 400);
    }

    const hash = await sha256Hex(credId);
    const indexDoc = await firestoreGetDoc(env, `passkeyIndex/${hash}`);
    if (indexDoc && indexDoc.uid !== verifiedUser.uid) {
      return jsonResponse({ error: 'FORBIDDEN' }, 403);
    }

    await firestoreDeleteDoc(env, `users/${verifiedUser.uid}/passkeys/${credId}`);
    await firestoreDeleteDoc(env, `passkeyIndex/${hash}`);
    return jsonResponse({ revoked: true, credId });
  } catch (err: any) {
    return jsonResponse({ error: 'REVOKE_FAILED', message: err?.message || 'Revoke failed' }, 500);
  }
};
