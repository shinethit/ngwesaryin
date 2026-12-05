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
  status?: 'active' | 'pending_deletion';
  deletionScheduledFor?: number | null;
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
    if (!data?.uid) return null;
    return {
      emailHash,
      uid: data.uid,
      providers: Array.isArray(data.providers) ? data.providers : [],
      createdAt: typeof data.createdAt === 'number' ? data.createdAt : undefined,
      updatedAt: typeof data.updatedAt === 'number' ? data.updatedAt : Date.now(),
      status: data.status === 'pending_deletion' ? 'pending_deletion' : 'active',
      deletionScheduledFor: typeof data.deletionScheduledFor === 'number' ? data.deletionScheduledFor : null,
    };
  } catch {
    return null;
  }
}

/**
 * Records or updates the canonical email -> single UID mapping for the
 * currently authenticated user. Never overwrites a different UID's lock.
 */
export async function syncEmailRegistryForUser(
  user: User | null | undefined,
  options?: { status?: 'active' | 'pending_deletion'; deletionScheduledFor?: number | null },
): Promise<boolean> {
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
    const nextStatus =
      options?.status || (existing?.data()?.status === 'pending_deletion' ? 'pending_deletion' : 'active');
    const payload: Record<string, unknown> = {
      emailHash,
      uid: user.uid,
      providers: mergedProviders.slice(0, 5),
      createdAt: existing && existing.exists() && typeof existing.data()?.createdAt === 'number'
        ? existing.data()!.createdAt
        : now,
      updatedAt: now,
      status: nextStatus,
    };
    if (nextStatus === 'pending_deletion' && typeof options?.deletionScheduledFor === 'number') {
      payload.deletionScheduledFor = options.deletionScheduledFor;
    } else if (nextStatus === 'active') {
      payload.deletionScheduledFor = null;
    }
    return await safeSetDoc(ref, payload, { merge: true });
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
