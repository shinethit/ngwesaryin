import { Hono } from 'hono';
import webpush from 'web-push';
import { getConfig } from '../config.js';
import { deriveBlindIndex, sha256Hex } from '../crypto/envelope.js';
import {
  appendAuditLog,
  checkRateLimit,
  decryptSensitiveText,
  encryptSensitiveText,
  getOrCreateOwnerDek,
  withTenantTx,
} from '../db.js';
import {
  extractClientIp,
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthVariables,
} from '../middleware/auth.js';

export const publicRoutes = new Hono<{ Variables: Partial<AuthVariables> }>();
export const adminRoutes = new Hono<{ Variables: AuthVariables }>();
export const pushRoutes = new Hono<{ Variables: Partial<AuthVariables> }>();

// ----------------------------------------------------------------------------
// Public Community Catalogs (Shops, Units, Broadcasts, Contact Info, Feedbacks)
// ----------------------------------------------------------------------------
publicRoutes.get('/shops', async (c) => {
  const rows = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT id, name, phone, phones, city, state_region AS "stateRegion", township, ward, address, addresses,
              note, shop_category AS "shopCategory", custom_category AS "customCategory", sub_category AS "subCategory",
              added_by AS "addedBy", added_by_uid AS "addedByUid", kpay_number AS "kpayNumber",
              general_notes AS "generalNotes", latitude, longitude, items,
              (EXTRACT(EPOCH FROM created_at) * 1000)::bigint AS "createdAt"
         FROM public.public_shops WHERE status = 'active' ORDER BY created_at DESC LIMIT 500`,
    );
    return r.rows;
  });
  return c.json({ shops: rows });
});

publicRoutes.post('/shops', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as Record<string, any> | null;
  if (!body?.id || !body?.name) return c.json({ error: 'INVALID_PUBLIC_SHOP' }, 400);
  await withTenantTx({ userId: auth.sub, serviceBypass: true }, async (client) => {
    await client.query(
      `INSERT INTO public.public_shops (
         id, name, phone, phones, city, state_region, township, ward, address, addresses,
         note, shop_category, custom_category, sub_category, added_by, added_by_uid,
         kpay_number, general_notes, latitude, longitude, items
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name, phone = EXCLUDED.phone, phones = EXCLUDED.phones,
             city = EXCLUDED.city, state_region = EXCLUDED.state_region, township = EXCLUDED.township, ward = EXCLUDED.ward,
             address = EXCLUDED.address, addresses = EXCLUDED.addresses, note = EXCLUDED.note,
             shop_category = EXCLUDED.shop_category, custom_category = EXCLUDED.custom_category, sub_category = EXCLUDED.sub_category,
             kpay_number = EXCLUDED.kpay_number, general_notes = EXCLUDED.general_notes,
             latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude, items = EXCLUDED.items,
             updated_at = now()`,
      [
        String(body.id), String(body.name), body.phone || '', Array.isArray(body.phones) ? body.phones : [],
        String(body.city || ''), body.stateRegion || null, body.township || null, body.ward || null,
        body.address || null, Array.isArray(body.addresses) ? body.addresses : [],
        body.note || null, body.shopCategory || null, body.customCategory || null, body.subCategory || null,
        body.addedBy || auth.email || 'Member', auth.sub,
        body.kpayNumber || null, body.generalNotes || null, body.latitude ?? null, body.longitude ?? null,
        JSON.stringify(Array.isArray(body.items) ? body.items : []),
      ],
    );
  });
  return c.json({ ok: true });
});

publicRoutes.get('/units', async (c) => {
  const rows = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query('SELECT id, value, added_by AS "addedBy", added_by_uid AS "addedByUid", created_at AS "createdAt" FROM public.public_units ORDER BY value ASC');
    return r.rows;
  });
  return c.json({ units: rows });
});

publicRoutes.post('/units', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as { id?: string; value?: string; addedBy?: string } | null;
  if (!body?.value) return c.json({ error: 'INVALID_UNIT' }, 400);
  await withTenantTx({ serviceBypass: true }, async (client) => {
    await client.query(
      `INSERT INTO public.public_units (id, value, added_by, added_by_uid) VALUES ($1,$2,$3,$4) ON CONFLICT (value) DO NOTHING`,
      [String(body.id || encodeURIComponent(body.value!)), String(body.value).trim(), body.addedBy || auth.email || 'Member', auth.sub],
    );
  });
  return c.json({ ok: true });
});

publicRoutes.get('/system-messages', async (c) => {
  const rows = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT id, title, content, type, is_marquee AS "isMarquee", is_active AS "isActive", author_email AS "authorEmail", created_at AS "createdAt", updated_at AS "updatedAt"
         FROM public.system_messages WHERE is_active = true ORDER BY created_at DESC`,
    );
    return r.rows;
  });
  return c.json({ messages: rows });
});

publicRoutes.get('/contact-info', async (c) => {
  const row = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(`SELECT value FROM public.system_settings WHERE key = 'contactInfo'`);
    return r.rows[0]?.value || null;
  });
  return c.json({ contactInfo: row });
});

publicRoutes.get('/feedbacks', optionalAuth, async (c) => {
  const auth = c.get('auth');
  const scope = c.req.query('scope') || 'all';
  const rows = await withTenantTx({ serviceBypass: true }, async (client) => {
    const q =
      auth?.isAdmin
        ? 'SELECT * FROM public.feedbacks ORDER BY created_at DESC LIMIT 100'
        : scope === 'mine' && auth?.sub
        ? 'SELECT * FROM public.feedbacks WHERE owner_id = $1 ORDER BY created_at DESC LIMIT 100'
        : 'SELECT * FROM public.feedbacks WHERE is_public = true ORDER BY created_at DESC LIMIT 100';
    const params = !auth?.isAdmin && scope === 'mine' && auth?.sub ? [auth.sub] : [];
    const r = await client.query(q, params);
    return r.rows.map((f) => ({
      id: f.id,
      userId: f.owner_id,
      userName: f.user_name,
      userPlan: f.user_plan,
      rating: Number(f.rating),
      category: f.category,
      comment: f.comment,
      adminReply: f.admin_reply || undefined,
      adminRepliedAt: f.admin_replied_at || undefined,
      status: f.status,
      isPublic: Boolean(f.is_public),
      createdAt: new Date(f.created_at).getTime(),
    }));
  });
  return c.json({ feedbacks: rows });
});

publicRoutes.post('/feedbacks', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as Record<string, any> | null;
  if (!body?.comment || !body?.rating) return c.json({ error: 'INVALID_FEEDBACK' }, 400);
  const id = String(body.id || `fb_${Date.now()}`);
  await withTenantTx({ userId: auth.sub, serviceBypass: true }, async (client) => {
    const dek = await getOrCreateOwnerDek(client, auth.sub);
    const emailEnc = encryptSensitiveText(dek, auth.email || '');
    await client.query(
      `INSERT INTO public.feedbacks (id, owner_id, user_name, user_email_enc, user_email_iv_tag, user_plan, rating, category, comment, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        id,
        auth.sub,
        String(body.userName || auth.email || 'User'),
        emailEnc.enc,
        emailEnc.ivTag,
        body.userPlan || auth.plan,
        Math.min(5, Math.max(1, Number(body.rating))),
        ['general', 'feature_request', 'bug_report', 'app_review'].includes(body.category) ? body.category : 'general',
        String(body.comment).slice(0, 4000),
        body.isPublic !== false,
      ],
    );
  });
  return c.json({ ok: true, id }, 201);
});

publicRoutes.post('/visitors', optionalAuth, async (c) => {
  const ip = extractClientIp(c);
  const rl = await checkRateLimit(`vis:${ip}`, 30, 300);
  if (!rl.allowed) return c.json({ ok: true });
  const auth = c.get('auth');
  const body = (await c.req.json().catch(() => ({}))) as Record<string, any>;
  if (!body?.id) return c.json({ ok: false }, 400);

  await withTenantTx({ serviceBypass: true }, async (client) => {
    await client.query(
      `INSERT INTO public.visitors (id, is_guest, owner_id, user_name, country, country_code, city, device, browser, geo_inferred)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (id) DO UPDATE
         SET visit_count = public.visitors.visit_count + 1,
             is_guest = EXCLUDED.is_guest,
             owner_id = COALESCE(EXCLUDED.owner_id, public.visitors.owner_id),
             last_active_at = now()`,
      [
        String(body.id),
        !auth?.sub,
        auth?.sub || null,
        body.userName || null,
        body.country || 'Myanmar',
        body.countryCode || 'MM',
        body.city || 'Yangon',
        body.device || 'desktop',
        body.browser || 'Unknown',
        body.geoInferred !== false,
      ],
    );
  });
  return c.json({ ok: true });
});

// Activation Code Redemption (Atomic Row Lock FOR UPDATE prevents race-condition double spend!)
publicRoutes.post('/activation-codes/redeem', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as { code?: string } | null;
  const cleanCode = String(body?.code || '').trim().toUpperCase();
  if (!cleanCode) return c.json({ error: 'CODE_REQUIRED' }, 400);

  const outcome = await withTenantTx({ userId: auth.sub, serviceBypass: true, isolationLevel: 'SERIALIZABLE' }, async (client) => {
    const codeRes = await client.query('SELECT * FROM public.activation_codes WHERE code = $1 FOR UPDATE', [cleanCode]);
    const row = codeRes.rows[0];
    if (!row) return { ok: false as const, error: 'INVALID_CODE' };
    if (row.is_used) return { ok: false as const, error: 'CODE_ALREADY_USED' };
    if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) return { ok: false as const, error: 'CODE_EXPIRED' };

    const months = Number(row.months || 1);
    const accRes = await client.query<{ premium_expires_at: Date | null }>('SELECT premium_expires_at FROM public.accounts WHERE id = $1 FOR UPDATE', [auth.sub]);
    const currentExp = accRes.rows[0]?.premium_expires_at ? new Date(accRes.rows[0].premium_expires_at).getTime() : 0;
    const baseMs = Math.max(Date.now(), currentExp);
    const nextExp = new Date(baseMs + months * 30 * 24 * 60 * 60 * 1000).toISOString();

    await client.query(
      `UPDATE public.activation_codes SET is_used = true, used_by = $2, used_email = $3, used_at = now() WHERE code = $1`,
      [cleanCode, auth.sub, auth.email || ''],
    );
    await client.query(
      `UPDATE public.accounts SET plan = 'premium', premium_activated_at = COALESCE(premium_activated_at, now()), premium_months = $2, premium_expires_at = $3, premium_code_used = $4, updated_at = now() WHERE id = $1`,
      [auth.sub, months, nextExp, cleanCode],
    );
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'redeem_activation_code',
      targetId: cleanCode,
      result: 'success',
      detailSummary: `months=${months}`,
      ip: extractClientIp(c),
    });
    return { ok: true as const, months, premiumExpiresAt: nextExp };
  });

  if (!outcome.ok) return c.json(outcome, 400);
  return c.json(outcome);
});

// ----------------------------------------------------------------------------
// Admin Console Routes (requireAdmin + tamper-evident audit logging)
// Phase 2 (dash.ngwesaryin.cc.cd): admin surface. Identity (email/display
// name) is decrypted server-side so the admin can tell who an account is;
// financial contents are never included. Email search via blind index.
// ----------------------------------------------------------------------------
adminRoutes.use('*', requireAuth, requireAdmin);

// Per-account fixed-window rate limit on every admin route. Fail CLOSED:
// if Redis is unreachable the admin surface answers 503 rather than
// running unthrottled (admin traffic is tiny; availability cost is low).
adminRoutes.use('*', async (c, next) => {
  const auth = c.get('auth')!;
  try {
    const rl = await checkRateLimit(`admin:${auth.sub}`, 120, 60);
    if (!rl.allowed) {
      return c.json({ error: 'ADMIN_RATE_LIMITED', retryAfterSeconds: rl.retryAfterSeconds }, 429);
    }
  } catch {
    return c.json({ error: 'ADMIN_RATE_LIMIT_UNAVAILABLE' }, 503);
  }
  await next();
});

function pageParams(c: { req: { query: (k: string) => string | undefined } }): { page: number; pageSize: number; offset: number } {
  const page = Math.max(1, Math.min(10000, Number(c.req.query('page')) || 1));
  const pageSize = Math.max(1, Math.min(100, Number(c.req.query('pageSize')) || 25));
  return { page, pageSize, offset: (page - 1) * pageSize };
}

function escapeLike(v: string): string {
  return v.replace(/[\\%_]/g, (m) => `\\${m}`);
}

// Aggregate counts only — no user rows, no ledger/financial contents.
adminRoutes.get('/overview', async (c) => {
  const stats = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT
         (SELECT COUNT(*)::int FROM public.accounts) AS "totalUsers",
         (SELECT COUNT(*)::int FROM public.accounts
           WHERE plan = 'premium' AND (premium_expires_at IS NULL OR premium_expires_at > now())) AS "premiumUsers",
         (SELECT COUNT(*)::int FROM public.accounts WHERE created_at >= now() - interval '7 days') AS "signups7d",
         (SELECT COUNT(*)::int FROM public.accounts WHERE created_at >= now() - interval '30 days') AS "signups30d",
         (SELECT COUNT(*)::int FROM security.refresh_token_families
           WHERE revoked_at IS NULL AND expires_at > now()) AS "activeSessions",
         (SELECT COUNT(DISTINCT account_id)::int FROM security.refresh_token_families
           WHERE revoked_at IS NULL AND expires_at > now()) AS "activeSessionUsers",
         (SELECT COUNT(*)::int FROM public.visitors) AS "visitorsTotal",
         (SELECT COUNT(*)::int FROM public.visitors
           WHERE last_active_at >= now() - interval '7 days') AS "visitors7d",
         (SELECT COUNT(*)::int FROM public.feedbacks) AS "feedbackTotal",
         (SELECT COUNT(*)::int FROM public.feedbacks WHERE status = 'pending') AS "feedbackPending",
         (SELECT COUNT(*)::int FROM public.activation_codes
           WHERE NOT is_used AND (expires_at IS NULL OR expires_at > now())) AS "codesAvailable",
         (SELECT COUNT(*)::int FROM public.system_messages WHERE is_active = true) AS "broadcastsActive"`,
    );
    return r.rows[0];
  });
  return c.json({ stats, generatedAt: new Date().toISOString() });
});

const USER_META_SELECT = `
  a.id, a.plan, a.status, a.is_admin AS "isAdmin",
  a.email_enc AS "_emailEnc", a.email_iv_tag AS "_emailIvTag",
  a.display_name_enc AS "_nameEnc", a.display_name_iv_tag AS "_nameIvTag",
  a.email_verified AS "emailVerified", a.preferred_lang AS "preferredLang",
  a.premium_expires_at AS "premiumExpiresAt",
  a.created_at AS "createdAt", a.updated_at AS "updatedAt",
  (a.password_hash IS NOT NULL) AS "hasPassword",
  EXISTS (SELECT 1 FROM public.passkey_credentials p WHERE p.owner_id = a.id) AS "hasPasskey",
  COALESCE((SELECT array_agg(DISTINCT ui.provider) FROM public.user_identities ui
             WHERE ui.account_id = a.id), '{}') AS "loginMethods",
  (SELECT MAX(f.last_active_at) FROM security.refresh_token_families f
    WHERE f.account_id = a.id) AS "lastActiveAt",
  (SELECT COUNT(*)::int FROM security.refresh_token_families f
    WHERE f.account_id = a.id AND f.revoked_at IS NULL AND f.expires_at > now()) AS "activeSessions"`;


// Decrypt identity fields in place and strip the ciphertext from the row.
async function attachIdentity(client: any, rows: any[]): Promise<any[]> {
  for (const row of rows) {
    let email = '';
    let displayName = '';
    try {
      const dek = await getOrCreateOwnerDek(client, row.id);
      email = decryptSensitiveText(dek, row._emailEnc, row._emailIvTag);
      displayName = decryptSensitiveText(dek, row._nameEnc, row._nameIvTag);
    } catch { /* identity stays blank rather than failing the list */ }
    delete row._emailEnc; delete row._emailIvTag;
    delete row._nameEnc; delete row._nameIvTag;
    row.email = email;
    row.displayName = displayName;
  }
  return rows;
}


// Resolve account ids to decrypted identity for audit/code rows.
async function identityMap(client: any, ids: Array<string | null | undefined>) {
  const uniq = [...new Set(ids.filter(Boolean) as string[])];
  const map = new Map<string, { email: string; displayName: string }>();
  if (!uniq.length) return map;
  const res = await client.query(
    `SELECT id, email_enc AS "_emailEnc", email_iv_tag AS "_emailIvTag",
            display_name_enc AS "_nameEnc", display_name_iv_tag AS "_nameIvTag"
       FROM public.accounts WHERE id = ANY($1)`, [uniq]);
  const rows = await attachIdentity(client, res.rows);
  for (const r of rows) map.set(r.id, { email: r.email, displayName: r.displayName });
  return map;
}

adminRoutes.get('/users', async (c) => {
  const { page, pageSize, offset } = pageParams(c);
  const q = (c.req.query('q') || '').trim();
  const plan = c.req.query('plan') || '';
  const status = c.req.query('status') || '';
  const where: string[] = [];
  const params: unknown[] = [];
  if (q.includes('@')) {
    // Exact-email lookup via blind index — the plaintext email is never
    // stored or returned; partial-email search is impossible by design.
    params.push(deriveBlindIndex(q, getConfig().blindIndexPepper));
    where.push(`a.email_blind_idx = $${params.length}`);
  } else if (q) {
    params.push(`%${escapeLike(q)}%`);
    where.push(`a.id ILIKE $${params.length}`);
  }
  if (plan === 'free' || plan === 'premium') {
    params.push(plan);
    where.push(`a.plan = $${params.length}`);
  }
  if (['active', 'pending_deletion', 'archived', 'purged'].includes(status)) {
    params.push(status);
    where.push(`a.status = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const totalRes = await client.query(
      `SELECT COUNT(*)::int AS total FROM public.accounts a ${whereSql}`,
      params,
    );
    const rowsRes = await client.query(
      `SELECT ${USER_META_SELECT} FROM public.accounts a ${whereSql}
        ORDER BY a.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset],
    );
    return { total: totalRes.rows[0]?.total || 0, users: await attachIdentity(client, rowsRes.rows) };
  });
  return c.json({ ...data, page, pageSize });
});

adminRoutes.get('/users/:id', async (c) => {
  const id = c.req.param('id') || '';
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const acc = await client.query(
      `SELECT ${USER_META_SELECT},
              a.premium_activated_at AS "premiumActivatedAt",
              a.premium_months AS "premiumMonths",
              a.trial_claimed AS "trialClaimed",
              a.trial_claimed_at AS "trialClaimedAt",
              a.deletion_requested_at AS "deletionRequestedAt",
              a.deletion_scheduled_for AS "deletionScheduledFor"
         FROM public.accounts a WHERE a.id = $1`,
      [id],
    );
    if (!acc.rows[0]) return null;
    await attachIdentity(client, acc.rows);
    const sessions = await client.query(
      `SELECT family_id AS id, device_label AS "deviceLabel", browser, os,
              login_method AS "loginMethod", ip_truncated AS "ipTruncated",
              created_at AS "createdAt", last_active_at AS "lastActiveAt",
              revoked_at AS "revokedAt", expires_at AS "expiresAt"
         FROM security.refresh_token_families
        WHERE account_id = $1
        ORDER BY last_active_at DESC NULLS LAST, created_at DESC LIMIT 50`,
      [id],
    );
    // Aggregate counts only — never transaction contents or amounts.
    const counts = await client.query(
      `SELECT
         (SELECT COUNT(*)::int FROM public.journal_entries WHERE owner_id = $1) AS "txCount",
         (SELECT MIN(entry_date) FROM public.journal_entries WHERE owner_id = $1) AS "firstTxDate",
         (SELECT MAX(entry_date) FROM public.journal_entries WHERE owner_id = $1) AS "lastTxDate",
         (SELECT COUNT(*)::int FROM public.wallets WHERE owner_id = $1) AS "walletCount",
         (SELECT COUNT(*)::int FROM public.feedbacks WHERE owner_id = $1) AS "feedbackCount",
         (SELECT COUNT(*)::int FROM public.passkey_credentials WHERE owner_id = $1) AS "passkeyCount"`,
      [id],
    );
    const identities = await client.query(
      `SELECT provider, created_at AS "createdAt" FROM public.user_identities
        WHERE account_id = $1 ORDER BY created_at ASC`,
      [id],
    );
    return {
      user: acc.rows[0],
      sessions: sessions.rows,
      counts: counts.rows[0],
      identities: identities.rows,
    };
  });
  if (!data) return c.json({ error: 'USER_NOT_FOUND' }, 404);
  return c.json(data);
});

adminRoutes.get('/audit', async (c) => {
  const { page, pageSize, offset } = pageParams(c);
  const action = (c.req.query('action') || '').trim();
  const account = (c.req.query('account') || '').trim();
  const result = c.req.query('result') || '';
  const where: string[] = [];
  const params: unknown[] = [];
  if (action) {
    params.push(action);
    where.push(`action = $${params.length}`);
  }
  if (account.includes('@')) {
    params.push(deriveBlindIndex(account, getConfig().blindIndexPepper));
    where.push(`actor_email_blind_idx = $${params.length}`);
  } else if (account) {
    params.push(account);
    where.push(`(actor_id = $${params.length} OR target_id = $${params.length})`);
  }
  if (['success', 'failed', 'blocked'].includes(result)) {
    params.push(result);
    where.push(`result = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const totalRes = await client.query(
      `SELECT COUNT(*)::int AS total FROM public.audit_logs ${whereSql}`,
      params,
    );
    const rowsRes = await client.query(
      `SELECT id::text AS id, actor_id AS "actorId", action, target_id AS "targetId",
              detail_summary AS detail, result, entry_hash AS "entryHash",
              created_at AS "createdAt"
         FROM public.audit_logs ${whereSql}
        ORDER BY id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset],
    );
    const actionsRes = await client.query(
      `SELECT DISTINCT action FROM public.audit_logs ORDER BY action ASC LIMIT 100`,
    );
    const idMap = await identityMap(client, rowsRes.rows.flatMap((r: any) => [r.actorId, r.targetId]));
    for (const r of rowsRes.rows) {
      r.actorEmail = idMap.get(r.actorId)?.email || '';
      r.actorName = idMap.get(r.actorId)?.displayName || '';
      r.targetEmail = idMap.get(r.targetId)?.email || '';
      r.targetName = idMap.get(r.targetId)?.displayName || '';
    }
    return {
      total: totalRes.rows[0]?.total || 0,
      entries: rowsRes.rows,
      actions: actionsRes.rows.map((r: { action: string }) => r.action),
    };
  });
  return c.json({ ...data, page, pageSize });
});

adminRoutes.get('/activation-codes', async (c) => {
  const { page, pageSize, offset } = pageParams(c);
  const status = c.req.query('status') || 'all';
  const where =
    status === 'available'
      ? `WHERE NOT is_used AND (expires_at IS NULL OR expires_at > now())`
      : status === 'used'
        ? `WHERE is_used`
        : status === 'expired'
          ? `WHERE NOT is_used AND expires_at IS NOT NULL AND expires_at <= now()`
          : '';
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const totalRes = await client.query(
      `SELECT COUNT(*)::int AS total FROM public.activation_codes ${where}`,
    );
    const rowsRes = await client.query(
      `SELECT code, months, is_used AS "isUsed", used_by AS "usedBy",
              used_at AS "usedAt", created_by AS "createdBy",
              expires_at AS "expiresAt", created_at AS "createdAt"
         FROM public.activation_codes ${where}
        ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [pageSize, offset],
    );
    const idMap = await identityMap(client, rowsRes.rows.map((r: any) => r.usedBy));
    for (const r of rowsRes.rows) {
      r.usedByEmail = idMap.get(r.usedBy)?.email || '';
      r.usedByName = idMap.get(r.usedBy)?.displayName || '';
    }
    return { total: totalRes.rows[0]?.total || 0, codes: rowsRes.rows };
  });
  return c.json({ ...data, page, pageSize });
});

adminRoutes.post('/activation-codes', async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as { codes: string[]; months: number } | null;
  const months = Number(body?.months);
  if (!Array.isArray(body?.codes) || body.codes.length === 0 || body.codes.length > 500
      || !Number.isInteger(months) || months < 1 || months > 120) {
    return c.json({ error: 'INVALID_CODES' }, 400);
  }
  const expAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  let created = 0;
  await withTenantTx({ serviceBypass: true }, async (client) => {
    for (const raw of body.codes) {
      const code = String(raw).trim().toUpperCase();
      if (!code) continue;
      const r = await client.query(
        `INSERT INTO public.activation_codes (code, months, created_by, expires_at) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
        [code, months, auth.email || auth.sub, expAt],
      );
      created += r.rowCount || 0;
    }
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'generate_codes',
      detailSummary: `count=${body.codes.length}, created=${created}, months=${months}`,
      result: 'success',
      ip: extractClientIp(c),
    });
  });
  return c.json({ ok: true, created });
});

adminRoutes.delete('/activation-codes/:code', async (c) => {
  const auth = c.get('auth')!;
  const code = (c.req.param('code') || '').trim().toUpperCase();
  const outcome = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `DELETE FROM public.activation_codes WHERE code = $1 AND NOT is_used`,
      [code],
    );
    if ((r.rowCount || 0) === 0) return 'not_deleted' as const;
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'delete_code',
      targetId: code,
      result: 'success',
      ip: extractClientIp(c),
    });
    return 'deleted' as const;
  });
  if (outcome === 'not_deleted') return c.json({ error: 'CODE_NOT_DELETABLE' }, 409);
  return c.json({ ok: true });
});

// Broadcasts: admin list includes inactive (public endpoint serves active only).
adminRoutes.get('/system-messages', async (c) => {
  const rows = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT id, title, content, type, is_marquee AS "isMarquee", is_active AS "isActive",
              created_at AS "createdAt", updated_at AS "updatedAt"
         FROM public.system_messages ORDER BY created_at DESC LIMIT 200`,
    );
    return r.rows;
  });
  return c.json({ messages: rows });
});

function cleanBroadcastBody(body: Record<string, any> | null): {
  title: string; content: string; type: string; isMarquee: boolean; isActive: boolean;
} | null {
  const title = String(body?.title || '').trim().slice(0, 200);
  const content = String(body?.content || '').trim().slice(0, 4000);
  if (!title || !content) return null;
  return {
    title,
    content,
    type: ['announcement', 'notice', 'note'].includes(body?.type) ? body!.type : 'announcement',
    isMarquee: Boolean(body?.isMarquee),
    isActive: body?.isActive !== false,
  };
}

adminRoutes.post('/system-messages', async (c) => {
  const auth = c.get('auth')!;
  const clean = cleanBroadcastBody((await c.req.json().catch(() => null)) as Record<string, any> | null);
  if (!clean) return c.json({ error: 'INVALID_MESSAGE' }, 400);
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  await withTenantTx({ serviceBypass: true }, async (client) => {
    await client.query(
      `INSERT INTO public.system_messages (id, title, content, type, is_marquee, is_active, author_email)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, clean.title, clean.content, clean.type, clean.isMarquee, clean.isActive, auth.email || null],
    );
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'create_broadcast',
      targetId: id,
      detailSummary: `type=${clean.type}, marquee=${clean.isMarquee}, active=${clean.isActive}`,
      result: 'success',
      ip: extractClientIp(c),
    });
  });
  return c.json({ ok: true, id }, 201);
});

adminRoutes.put('/system-messages/:id', async (c) => {
  const auth = c.get('auth')!;
  const id = c.req.param('id') || '';
  const clean = cleanBroadcastBody((await c.req.json().catch(() => null)) as Record<string, any> | null);
  if (!clean) return c.json({ error: 'INVALID_MESSAGE' }, 400);
  const updated = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `UPDATE public.system_messages
          SET title = $2, content = $3, type = $4, is_marquee = $5, is_active = $6, updated_at = now()
        WHERE id = $1`,
      [id, clean.title, clean.content, clean.type, clean.isMarquee, clean.isActive],
    );
    if ((r.rowCount || 0) === 0) return false;
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'update_broadcast',
      targetId: id,
      detailSummary: `type=${clean.type}, marquee=${clean.isMarquee}, active=${clean.isActive}`,
      result: 'success',
      ip: extractClientIp(c),
    });
    return true;
  });
  if (!updated) return c.json({ error: 'MESSAGE_NOT_FOUND' }, 404);
  return c.json({ ok: true });
});

adminRoutes.delete('/system-messages/:id', async (c) => {
  const auth = c.get('auth')!;
  const id = c.req.param('id') || '';
  const deleted = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(`DELETE FROM public.system_messages WHERE id = $1`, [id]);
    if ((r.rowCount || 0) === 0) return false;
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'delete_broadcast',
      targetId: id,
      result: 'success',
      ip: extractClientIp(c),
    });
    return true;
  });
  if (!deleted) return c.json({ error: 'MESSAGE_NOT_FOUND' }, 404);
  return c.json({ ok: true });
});

adminRoutes.get('/contact-info', async (c) => {
  const row = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(`SELECT value FROM public.system_settings WHERE key = 'contactInfo'`);
    return r.rows[0]?.value || null;
  });
  return c.json({ contactInfo: row });
});

adminRoutes.put('/contact-info', async (c) => {
  const auth = c.get('auth')!;
  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: 'INVALID_CONTACT_INFO' }, 400);
  await withTenantTx({ serviceBypass: true }, async (client) => {
    await client.query(
      `INSERT INTO public.system_settings (key, value, updated_at) VALUES ('contactInfo', $1, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [JSON.stringify({ ...body, updatedAt: new Date().toISOString() })],
    );
    await appendAuditLog(client, {
      actorId: auth.sub,
      actorEmail: auth.email,
      action: 'save_contact_info',
      result: 'success',
      ip: extractClientIp(c),
    });
  });
  return c.json({ ok: true });
});

// ----------------------------------------------------------------------------
// Web Push Subscriptions & Dispatch (Backed cleanly by PostgreSQL!)
// ----------------------------------------------------------------------------
pushRoutes.get('/vapid-public-key', (c) => {
  const cfg = getConfig();
  return c.json({
    configured: Boolean(cfg.vapidPublicKey && cfg.vapidPrivateKey),
    publicKey: cfg.vapidPublicKey || null,
  });
});

pushRoutes.post('/subscribe', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => null)) as {
    subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    lang?: string;
    deviceLabel?: string;
    utcOffsetMinutes?: number;
    dailyReminderEnabled?: boolean;
    dailyReminderHour?: number;
    dailyReminderMinute?: number;
    skipIfLoggedToday?: boolean;
  } | null;
  const endpoint = String(body?.subscription?.endpoint || '').trim();
  const p256dh = String(body?.subscription?.keys?.p256dh || '').trim();
  const authKey = String(body?.subscription?.keys?.auth || '').trim();
  if (!endpoint || !p256dh || !authKey) return c.json({ error: 'INVALID_SUBSCRIPTION' }, 400);

  const subId = sha256Hex(endpoint).slice(0, 40);
  await withTenantTx({ userId: auth.sub }, async (client) => {
    await client.query(
      `INSERT INTO public.push_subscriptions (
         id, owner_id, endpoint, p256dh, auth, lang, device_label, utc_offset_minutes,
         daily_reminder_enabled, daily_reminder_hour, daily_reminder_minute, skip_if_logged_today
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       ON CONFLICT (endpoint) DO UPDATE
         SET owner_id = EXCLUDED.owner_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth,
             lang = EXCLUDED.lang, device_label = EXCLUDED.device_label,
             utc_offset_minutes = EXCLUDED.utc_offset_minutes,
             daily_reminder_enabled = EXCLUDED.daily_reminder_enabled,
             daily_reminder_hour = EXCLUDED.daily_reminder_hour,
             daily_reminder_minute = EXCLUDED.daily_reminder_minute,
             skip_if_logged_today = EXCLUDED.skip_if_logged_today,
             updated_at = now()`,
      [
        subId,
        auth.sub,
        endpoint,
        p256dh,
        authKey,
        body?.lang === 'en' ? 'en' : 'my',
        body?.deviceLabel || 'Web Device',
        Number(body?.utcOffsetMinutes ?? 390),
        body?.dailyReminderEnabled !== false,
        Number(body?.dailyReminderHour ?? 21),
        Number(body?.dailyReminderMinute ?? 0),
        body?.skipIfLoggedToday !== false,
      ],
    );
  });
  return c.json({ ok: true, id: subId });
});

pushRoutes.post('/unsubscribe', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const body = (await c.req.json().catch(() => ({}))) as { endpoint?: string };
  await withTenantTx({ userId: auth.sub }, async (client) => {
    if (body.endpoint) {
      await client.query('DELETE FROM public.push_subscriptions WHERE owner_id = $1 AND endpoint = $2', [auth.sub, body.endpoint]);
    } else {
      await client.query('DELETE FROM public.push_subscriptions WHERE owner_id = $1', [auth.sub]);
    }
  });
  return c.json({ ok: true });
});

pushRoutes.post('/test', requireAuth, async (c) => {
  const auth = c.get('auth')!;
  const cfg = getConfig();
  if (!cfg.vapidPublicKey || !cfg.vapidPrivateKey) {
    return c.json({ error: 'PUSH_SERVER_NOT_CONFIGURED' }, 503);
  }
  webpush.setVapidDetails(cfg.vapidSubject || 'mailto:support@ngwesaryin.cc.cd', cfg.vapidPublicKey, cfg.vapidPrivateKey);

  const subs = await withTenantTx({ userId: auth.sub }, async (client) => {
    const r = await client.query('SELECT id, endpoint, p256dh, auth, lang FROM public.push_subscriptions WHERE owner_id = $1', [auth.sub]);
    return r.rows;
  });
  if (subs.length === 0) return c.json({ error: 'NO_SUBSCRIPTIONS' }, 404);

  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({
          title: s.lang === 'en' ? 'NgweSarYin Test Notification' : 'ငွေစာရင်း စမ်းသပ်အသိပေးချက်',
          body: s.lang === 'en' ? 'Your PostgreSQL-backed Web Push works!' : 'သင့် Web Push စနစ် ကောင်းမွန်စွာ အလုပ်လုပ်နေပါပြီ!',
          url: '/',
        }),
      );
      sent++;
    } catch {
      // ignore single gone subscription
    }
  }
  return c.json({ ok: true, sent });
});
