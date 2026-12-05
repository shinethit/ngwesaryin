/**
 * Identity & UUID v4 utilities:
 * - RFC 4122 UUID v4 generation backed by Web Crypto (`crypto.randomUUID` / `getRandomValues`).
 * - Email canonicalization (lowercasing + Gmail/Googlemail dot & `+tag` normalization).
 * - One-way SHA-256 hashing of canonical emails for privacy-preserving Firestore registry lookups.
 */

const GMAIL_DOMAINS = new Set(['gmail.com', 'googlemail.com']);

/**
 * Generates an RFC 4122 version-4 UUID using Web Crypto.
 */
export function generateUuidV4(): string {
  const webCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (webCrypto && typeof webCrypto.randomUUID === 'function') {
    return webCrypto.randomUUID();
  }
  if (webCrypto && typeof webCrypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    webCrypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
    return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
  }
  throw new Error('Secure Web Crypto random generator unavailable');
}

/**
 * Generates a unique entity ID backed by a full UUID v4.
 * Optional prefix preserves entity readability (`tx_<uuid>`, `v_<uuid>`, etc.).
 */
export function generateEntityId(prefix?: string): string {
  const id = generateUuidV4();
  return prefix ? `${prefix}_${id}` : id;
}

/**
 * Canonicalizes an email address so visually/provider-equivalent addresses
 * map to ONE canonical identity:
 * - Trims whitespace and lowercases local + domain
 * - Normalizes `googlemail.com` -> `gmail.com`
 * - Strips dots (`.`) and `+tag` subaddresses on Gmail addresses
 */
export function canonicalizeEmail(rawEmail: string): string {
  const trimmed = (rawEmail || '').trim().toLowerCase();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 0) return trimmed;
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  if (!GMAIL_DOMAINS.has(domain)) {
    return `${local}@${domain}`;
  }
  const plusIdx = local.indexOf('+');
  const baseLocal = plusIdx >= 0 ? local.slice(0, plusIdx) : local;
  const cleanLocal = baseLocal.replace(/\./g, '');
  return `${cleanLocal}@gmail.com`;
}

/**
 * Returns the 64-char lowercase hex SHA-256 hash of the canonical email.
 * Never exposes raw email addresses as Firestore document keys.
 */
export async function hashCanonicalEmail(rawEmail: string): Promise<string> {
  const canonical = canonicalizeEmail(rawEmail);
  const webCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!webCrypto || !webCrypto.subtle) {
    throw new Error('Web Crypto subtle digest unavailable');
  }
  const encoded = new TextEncoder().encode(canonical);
  const digest = await webCrypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
