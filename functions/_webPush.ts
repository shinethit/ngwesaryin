// Pure WebCrypto implementation of RFC 8292 (VAPID JWT ES256) and
// RFC 8291 (Web Push Message Encryption, aes128gcm).
// Runs natively in Cloudflare Workers, Pages Functions, and Node 20+.

import { base64UrlDecode, base64UrlEncode } from './_passkeyConfig';
import { DEFAULT_VAPID_SUBJECT, isValidPushEndpoint, type PushEnv } from './_pushConfig';

export interface PushSubscriptionRecord {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  actionTab?: string;
  openNotifications?: boolean;
  badgeCount?: number;
  requireInteraction?: boolean;
}

export interface WebPushSendResult {
  ok: boolean;
  status: number;
  gone: boolean;
  errorText?: string;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

async function hmacSha256(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(keyBytes),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, toArrayBuffer(data));
  return new Uint8Array(sig);
}

async function hkdfSha256(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  length: number,
): Promise<Uint8Array> {
  const actualSalt = salt.length > 0 ? salt : new Uint8Array(32);
  const prk = await hmacSha256(actualSalt, ikm);
  const blocks: Uint8Array[] = [];
  let prev = new Uint8Array(0);
  let counter = 1;
  let totalLen = 0;
  while (totalLen < length) {
    const input = concatBytes(prev, info, new Uint8Array([counter]));
    prev = new Uint8Array(await hmacSha256(prk, input));
    blocks.push(prev);
    totalLen += prev.length;
    counter++;
  }
  return concatBytes(...blocks).slice(0, length);
}

export async function generateVapidKeyPair(): Promise<{ publicKey: string; privateKey: string }> {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  );
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  if (!jwk.x || !jwk.y || !jwk.d) throw new Error('VAPID_KEYGEN_FAILED');
  const x = base64UrlDecode(jwk.x);
  const y = base64UrlDecode(jwk.y);
  const uncompressed = concatBytes(new Uint8Array([0x04]), x, y);
  return {
    publicKey: base64UrlEncode(uncompressed),
    privateKey: jwk.d,
  };
}

export async function createVapidAuthorization(params: {
  audience: string;
  subject?: string;
  publicKeyB64u: string;
  privateKeyB64u: string;
  nowSeconds?: number;
  ttlSeconds?: number;
}): Promise<{ jwt: string; authorizationHeader: string }> {
  const pubRaw = base64UrlDecode(params.publicKeyB64u.trim());
  if (pubRaw.length !== 65 || pubRaw[0] !== 0x04) {
    throw new Error('INVALID_VAPID_PUBLIC_KEY');
  }
  const privRaw = base64UrlDecode(params.privateKeyB64u.trim());
  if (privRaw.length !== 32) {
    throw new Error('INVALID_VAPID_PRIVATE_KEY');
  }
  const jwk: JsonWebKey = {
    kty: 'EC',
    crv: 'P-256',
    x: base64UrlEncode(pubRaw.slice(1, 33)),
    y: base64UrlEncode(pubRaw.slice(33, 65)),
    d: params.privateKeyB64u.trim(),
    ext: false,
  };
  const signingKey = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );

  const nowSec = params.nowSeconds ?? Math.floor(Date.now() / 1000);
  const exp = nowSec + Math.min(params.ttlSeconds ?? 12 * 3600, 24 * 3600);
  const headerB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claimsB64 = base64UrlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        aud: params.audience,
        exp,
        sub: (params.subject || DEFAULT_VAPID_SUBJECT).trim(),
      }),
    ),
  );
  const signingInput = `${headerB64}.${claimsB64}`;
  const sig = new Uint8Array(
    await crypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      signingKey,
      toArrayBuffer(new TextEncoder().encode(signingInput)),
    ),
  );
  const jwt = `${signingInput}.${base64UrlEncode(sig)}`;
  return {
    jwt,
    authorizationHeader: `vapid t=${jwt}, k=${params.publicKeyB64u.trim()}`,
  };
}

export async function encryptWebPushPayload(
  subscription: PushSubscriptionRecord,
  plaintextUtf8: string,
  saltOverride?: Uint8Array,
): Promise<Uint8Array> {
  const uaPublicBytes = base64UrlDecode(subscription.keys.p256dh.trim());
  if (uaPublicBytes.length !== 65 || uaPublicBytes[0] !== 0x04) {
    throw new Error('INVALID_SUBSCRIPTION_P256DH');
  }
  const authSecret = base64UrlDecode(subscription.keys.auth.trim());
  if (authSecret.length !== 16) {
    throw new Error('INVALID_SUBSCRIPTION_AUTH');
  }

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(uaPublicBytes),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );

  const asKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits'],
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', asKeyPair.publicKey));
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: uaPublicKey },
      asKeyPair.privateKey,
      256,
    ),
  );

  const enc = new TextEncoder();
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = await hkdfSha256(authSecret, sharedSecret, keyInfo, 32);

  const salt = saltOverride ? new Uint8Array(saltOverride) : crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdfSha256(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfSha256(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const plaintext = enc.encode(plaintextUtf8);
  const paddedRecord = concatBytes(plaintext, new Uint8Array([0x02]));

  const aesKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(cek),
    { name: 'AES-GCM', length: 128 },
    false,
    ['encrypt'],
  );
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(nonce), tagLength: 128 },
      aesKey,
      toArrayBuffer(paddedRecord),
    ),
  );

  const rsBytes = new Uint8Array(4);
  new DataView(rsBytes.buffer).setUint32(0, 4096, false);
  const idLenBytes = new Uint8Array([asPublicBytes.length]);

  return concatBytes(salt, rsBytes, idLenBytes, asPublicBytes, ciphertext);
}

export async function sendWebPushMessage(
  env: PushEnv,
  subscription: PushSubscriptionRecord,
  payload: PushPayload,
  urgency: 'very-low' | 'low' | 'normal' | 'high' = 'normal',
): Promise<WebPushSendResult> {
  if (!isValidPushEndpoint(subscription.endpoint)) {
    return { ok: false, status: 400, gone: false, errorText: 'INVALID_ENDPOINT' };
  }
  const publicKeyB64u = (env.VAPID_PUBLIC_KEY || '').trim();
  const privateKeyB64u = (env.VAPID_PRIVATE_KEY || '').trim();
  if (!publicKeyB64u || !privateKeyB64u) {
    return { ok: false, status: 500, gone: false, errorText: 'MISSING_VAPID_KEYS' };
  }

  const endpointUrl = new URL(subscription.endpoint);
  const { authorizationHeader } = await createVapidAuthorization({
    audience: endpointUrl.origin,
    subject: env.VAPID_SUBJECT || DEFAULT_VAPID_SUBJECT,
    publicKeyB64u,
    privateKeyB64u,
  });

  const bodyBytes = await encryptWebPushPayload(subscription, JSON.stringify(payload));
  const res = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authorizationHeader,
      TTL: '86400',
      Urgency: urgency,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
    },
    body: toArrayBuffer(bodyBytes),
  });

  const gone = res.status === 404 || res.status === 410;
  const errorText = res.ok ? undefined : await res.text().catch(() => '');
  return {
    ok: res.ok,
    status: res.status,
    gone,
    errorText: errorText ? errorText.slice(0, 240) : undefined,
  };
}
