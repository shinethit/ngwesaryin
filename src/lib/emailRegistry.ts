import { doc, getDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, safeDeleteDoc, safeSetDoc } from './firebase';
import { canonicalizeEmail, hashCanonicalEmail } from '../utils/identity';

export const EMAIL_REGISTRY_COLLECTION = 'emailRegistry';

export interface EmailRegistryEntry {
  emailHash: string;
  uid: string;
  providers: string[];
  createdAt?: number;
  updatedAt: number;
}

/**
 * Looks up a canonical email's single-account registry record by SHA-256 hash.
 * Returns null if no entry exists or if offline/unavailable.
 */
export async function lookupEmailRegistry(email: string): Promise<EmailRegistryEntry | null> {
  const canonical = canonicalizeEmail(email);
  if (!canonical || !canonical.includes('@')) return null;
  try {
    const emailHash = await hashCanonicalEmail(canonical);
    const snap = await getDoc(doc(db, EMAIL_REGISTRY_COLLECTION, emailHash));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<EmailRegistryEntry>;
    if (!data || typeof data.uid !== 'string') return null;
    return {
      emailHash,
      uid: data.uid,
      providers: Array.isArray(data.providers) ? data.providers.filter((p): p is string => typeof p === 'string') : [],
      createdAt: typeof data.createdAt === 'number' ? data.createdAt : undefined,
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

/**
 * Records or updates the canonical email -> single UID mapping for the
 * currently authenticated user. Never overwrites a different UID's lock.
 */
export async function syncEmailRegistryForUser(user: User | null | undefined): Promise<boolean> {
  if (!user?.uid || !user.email) return false;
  const canonical = canonicalizeEmail(user.email);
  if (!canonical || !canonical.includes('@')) return false;

  try {
    const emailHash = await hashCanonicalEmail(canonical);
    const ref = doc(db, EMAIL_REGISTRY_COLLECTION, emailHash);
    const existing = await getDoc(ref).catch(() => null);
    if (existing && existing.exists()) {
      const existingData = existing.data() as Partial<EmailRegistryEntry>;
      if (existingData?.uid && existingData.uid !== user.uid) {
        console.warn('[emailRegistry] Canonical email already bound to another UID — refusing overwrite');
        return false;
      }
    }

    const rawProviders = (user.providerData || [])
      .map((p) => p?.providerId)
      .filter((p): p is string => typeof p === 'string' && p.length > 0);
    const existingProviders =
      existing && existing.exists() && Array.isArray(existing.data()?.providers)
        ? (existing.data()!.providers as string[])
        : [];
    const mergedProviders = Array.from(new Set([...existingProviders, ...rawProviders]));
    if (mergedProviders.length === 0) mergedProviders.push('password');

    const now = Date.now();
    return await safeSetDoc(
      ref,
      {
        emailHash,
        uid: user.uid,
        providers: mergedProviders.slice(0, 5),
        createdAt: existing && existing.exists() && typeof existing.data()?.createdAt === 'number'
          ? existing.data()!.createdAt
          : now,
        updatedAt: now,
      },
      { merge: true },
    );
  } catch (err) {
    console.warn('[emailRegistry] Sync notice:', err);
    return false;
  }
}

/**
 * Deletes the canonical email registry entry when an account is permanently deleted.
 */
export async function deleteEmailRegistryForEmail(email?: string | null): Promise<void> {
  if (!email) return;
  const canonical = canonicalizeEmail(email);
  if (!canonical || !canonical.includes('@')) return;
  try {
    const emailHash = await hashCanonicalEmail(canonical);
    await safeDeleteDoc(doc(db, EMAIL_REGISTRY_COLLECTION, emailHash));
  } catch {
    // Non-fatal cleanup
  }
}
