const ACTIVATION_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 chars (power of 2 for zero modulo bias)

/**
 * Generates an 8-character promo/activation code formatted as XXXX-XXXX
 * using Web Crypto (`crypto.getRandomValues`) instead of `Math.random()`.
 */
export function generateSecureActivationCode(): string {
  const bytes = new Uint8Array(8);
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Secure Web Crypto API is unavailable for code generation.');
  }
  cryptoObj.getRandomValues(bytes);
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += ACTIVATION_CODE_ALPHABET.charAt(bytes[i] & 31);
  }
  return result.slice(0, 4) + '-' + result.slice(4);
}
