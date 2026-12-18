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
  getRedis,
  withTenantTx,
} from '../db.js';
import {
  consumeStepUpToken,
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


// Bug report notify: fire-and-forget webhook to corpus receiver, which
// forwards to the assistant inbox. Privacy: NO context bundle/screenshot.
let notifySkipLogged = false;
export function buildBugNotifyPayload(input: {
  id: string; severity: string | null; version?: string; screen?: string;
  comment: string; reporterEmail?: string;
}) {
  return {
    type: 'bug_report',
    id: input.id,
    severity: input.severity,
    version: input.version || '',
    screen: input.screen || '',
    comment: String(input.comment || '').slice(0, 500),
    reporterEmail: input.reporterEmail || undefined,
    createdAt: new Date().toISOString(),
    adminUrl: 'https://dash.ngwesaryin.cc.cd',
  };
}
function notifyBugReport(payload: ReturnType<typeof buildBugNotifyPayload>) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  const secret = process.env.NOTIFY_WEBHOOK_SECRET;
  if (!url || !secret) {
    if (!notifySkipLogged) { notifySkipLogged = true; console.log('[bug-notify] NOTIFY_WEBHOOK_URL/SECRET unset, skipping'); }
    return;
  }
  void fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-notify-secret': secret },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(5000),
  }).catch((e) => console.warn('[bug-notify] failed', String(e?.message || e)));
}

publicRoutes.post('/feedbacks', optionalAuth, async (c) => {
  const auth = c.get('auth');
  const body = (await c.req.json().catch(() => null)) as Record<string, any> | null;
  const category = ['general', 'feature_request', 'bug_report', 'app_review'].includes(body?.category)
    ? (body as Record<string, any>).category : 'general';
  const isBug = category === 'bug_report';
  // Zero-text bug reports are valid; other feedback keeps old rules.
  if (!body || (!isBug && (!body.comment || !body.rating))) {
    return c.json({ error: 'INVALID_FEEDBACK' }, 400);
  }
  if (!isBug && !auth?.sub) return c.json({ error: 'UNAUTHORIZED' }, 401);
  const ip = extractClientIp(c);
  const rl = await checkRateLimit(`fb:${auth?.sub || ip}`, 20, 3600);
  if (!rl.allowed) return c.json({ error: 'RATE_LIMITED' }, 429);

  // Context bundle cap 64KB; screenshot cap 1.5MB decoded.
  let context: unknown = null;
  if (isBug && body.context && typeof body.context === 'object') {
    const raw = JSON.stringify(body.context);
    if (raw.length > 65536) return c.json({ error: 'CONTEXT_TOO_LARGE' }, 413);
    context = body.context;
  }
  let screenshot: Buffer | null = null;
  let screenshotMime: string | null = null;
  if (isBug && typeof body.screenshot === 'string' && body.screenshot.startsWith('data:image/')) {
    const m = body.screenshot.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (m) {
      screenshot = Buffer.from(m[2], 'base64');
      if (screenshot.length > 1572864) return c.json({ error: 'SCREENSHOT_TOO_LARGE' }, 413);
      screenshotMime = m[1];
    }
  }
  const ctx = (context || {}) as Record<string, any>;
  const severity = ['critical', 'major', 'minor'].includes(body.severity)
    ? body.severity : isBug ? (ctx.crash ? 'critical' : 'major') : null;
  const firstStack = Array.isArray(ctx.errors) ? ctx.errors.find((e: any) => e?.stack)?.stack : null;
  const stackHash = firstStack
    ? sha256Hex(String(firstStack).split('\n').slice(0, 3).join('\n')).slice(0, 16)
    : null;
  const id = String(body.id || `fb_${Date.now()}`);
  await withTenantTx({ userId: auth?.sub, serviceBypass: true }, async (client) => {
    let emailEnc: { enc: Buffer | null; ivTag: Buffer | null } | null = null;
    if (auth?.sub) {
      const dek = await getOrCreateOwnerDek(client, auth.sub);
      emailEnc = encryptSensitiveText(dek, auth.email || '');
    }
    await client.query(
      `INSERT INTO public.feedbacks
         (id, owner_id, user_name, user_email_enc, user_email_iv_tag, user_plan,
          rating, category, comment, is_public, context, severity, stack_hash,
          screenshot, screenshot_mime)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        id,
        auth?.sub || null,
        String(body.userName || auth?.email || 'Guest'),
        emailEnc?.enc || null,
        emailEnc?.ivTag || null,
        body.userPlan || auth?.plan || 'free',
        Math.min(5, Math.max(1, Number(body.rating) || 1)),
        category,
        String(body.comment || '').slice(0, 4000),
        // Guardrail: bug reports are NEVER public, whatever client sends.
        isBug ? false : body.isPublic !== false,
        context ? JSON.stringify(context) : null,
        severity,
        stackHash,
        screenshot,
        screenshotMime,
      ],
    );
  });
  if (isBug) {
    notifyBugReport(buildBugNotifyPayload({
      id, severity, version: ctx.version, screen: ctx.screen,
      comment: String(body.comment || ''), reporterEmail: auth?.email,
    }));
  }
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

// Presence semantics (Phase 4): online <=2min, away <=15min, else offline.
export type PresenceState = 'online' | 'away' | 'offline';
export function presenceOf(lastSeenAt: string | Date | null | undefined): {
  presence: PresenceState; secondsAgo: number | null;
} {
  if (!lastSeenAt) return { presence: 'offline', secondsAgo: null };
  const ms = new Date(lastSeenAt).getTime();
  if (Number.isNaN(ms)) return { presence: 'offline', secondsAgo: null };
  const secondsAgo = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  return {
    presence: secondsAgo <= 120 ? 'online' : secondsAgo <= 900 ? 'away' : 'offline',
    secondsAgo,
  };
}
function attachPresence(rows: any[], key = 'lastSeenAt'): any[] {
  for (const row of rows) {
    const p = presenceOf(row[key]);
    row.presence = p.presence;
    row.secondsAgo = p.secondsAgo;
  }
  return rows;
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
         (SELECT COUNT(*)::int FROM public.feedbacks WHERE category = 'bug_report' AND status IN ('pending','reviewed','in_progress')) AS "bugsOpen",
         (SELECT COUNT(*)::int FROM public.activation_codes
           WHERE NOT is_used AND (expires_at IS NULL OR expires_at > now())) AS "codesAvailable",
         (SELECT COUNT(*)::int FROM public.system_messages WHERE is_active = true) AS "broadcastsActive",
         (SELECT COUNT(*)::int FROM public.accounts
           WHERE last_seen_at >= now() - interval '2 minutes') AS "onlineNow",
         (SELECT COUNT(*)::int FROM public.accounts
           WHERE last_seen_at < now() - interval '2 minutes'
             AND last_seen_at >= now() - interval '15 minutes') AS "awayNow",
         (SELECT COUNT(*)::int FROM public.accounts
           WHERE last_seen_at IS NULL OR last_seen_at < now() - interval '30 days') AS "dormant30",
         (SELECT COUNT(*)::int FROM public.accounts
           WHERE plan = 'premium' AND premium_expires_at > now()
             AND premium_expires_at <= now() + interval '30 days') AS "premiumExpiring30"`,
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
  a.last_seen_at AS "lastSeenAt",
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
  if (['active', 'disabled', 'pending_deletion', 'archived', 'purged'].includes(status)) {
    params.push(status);
    where.push(`a.status = $${params.length}`);
  }
  const presence = c.req.query('presence') || '';
  if (presence === 'online') where.push(`a.last_seen_at >= now() - interval '2 minutes'`);
  else if (presence === 'away') where.push(`a.last_seen_at < now() - interval '2 minutes' AND a.last_seen_at >= now() - interval '15 minutes'`);
  else if (presence === 'offline') where.push(`(a.last_seen_at IS NULL OR a.last_seen_at < now() - interval '15 minutes')`);
  else if (presence === 'dormant30') where.push(`(a.last_seen_at IS NULL OR a.last_seen_at < now() - interval '30 days')`);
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
    return { total: totalRes.rows[0]?.total || 0, users: attachPresence(await attachIdentity(client, rowsRes.rows)) };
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
              last_seen_at AS "lastSeenAt",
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
    attachPresence(acc.rows);
    attachPresence(sessions.rows);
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


// ----------------------------------------------------------------------------
// Phase 3: user management actions, feedback, analytics.
// Every mutation needs a fresh step-up token and writes an audit entry.
// ----------------------------------------------------------------------------

async function revokeAllSessions(client: any, accountId: string, reason: string): Promise<number> {
  const res = await client.query(
    `UPDATE security.refresh_token_families
        SET revoked_at = now(), revoked_reason = $2
      WHERE account_id = $1 AND revoked_at IS NULL
      RETURNING family_id`,
    [accountId, reason],
  );
  const r = getRedis();
  for (const row of res.rows) {
    await r.del(`rt:${row.family_id}`);
    await r.set(`rt_revoked:${row.family_id}`, '1', 'EX', 30 * 24 * 60 * 60);
  }
  return res.rows.length;
}

// Shared guard+step-up for user actions. Returns target row or a Response.
async function adminUserAction(
  c: any,
  opts: { selfGuard?: boolean },
  fn: (client: any, target: any, auth: any, method: string) => Promise<any>,
) {
  const auth = c.get('auth')!;
  const id = c.req.param('id') || '';
  if (opts.selfGuard && id === auth.sub) {
    return c.json({ error: 'CANNOT_TARGET_SELF' }, 400);
  }
  const stepUp = await consumeStepUpToken(c, auth.sub);
  if (!stepUp.ok) return stepUp.response;
  const outcome = await withTenantTx({ serviceBypass: true }, async (client) => {
    const acc = await client.query('SELECT * FROM public.accounts WHERE id = $1', [id]);
    if (!acc.rows[0]) return { notFound: true as const };
    return fn(client, acc.rows[0], auth, stepUp.method);
  });
  if (outcome?.notFound) return c.json({ error: 'USER_NOT_FOUND' }, 404);
  if (outcome?.error) return c.json({ error: outcome.error }, outcome.status || 400);
  return c.json({ ok: true, ...outcome });
}

adminRoutes.post('/users/:id/disable', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { reason?: string };
  return adminUserAction(c, { selfGuard: true }, async (client, target, auth, method) => {
    if (target.status === 'disabled') return { error: 'ALREADY_DISABLED', status: 409 };
    await client.query(
      `UPDATE public.accounts SET status = 'disabled', updated_at = now() WHERE id = $1`,
      [target.id],
    );
    const revoked = await revokeAllSessions(client, target.id, 'admin_disabled');
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'disable_account',
      targetId: target.id, result: 'success',
      detailSummary: `stepup=${method}, revoked=${revoked}${body.reason ? `, reason=${String(body.reason).slice(0, 200)}` : ''}`,
      ip: extractClientIp(c),
    });
    return { revoked };
  });
});

adminRoutes.post('/users/:id/enable', async (c) =>
  adminUserAction(c, {}, async (client, target, auth, method) => {
    if (target.status !== 'disabled') return { error: 'NOT_DISABLED', status: 409 };
    await client.query(
      `UPDATE public.accounts SET status = 'active', updated_at = now() WHERE id = $1`,
      [target.id],
    );
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'enable_account',
      targetId: target.id, result: 'success', detailSummary: `stepup=${method}`,
      ip: extractClientIp(c),
    });
    return {};
  }),
);

adminRoutes.post('/users/:id/premium', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { months?: number };
  const months = Number(body.months);
  if (!Number.isInteger(months) || months < 1 || months > 120) {
    return c.json({ error: 'INVALID_MONTHS' }, 400);
  }
  return adminUserAction(c, {}, async (client, target, auth, method) => {
    const res = await client.query(
      `UPDATE public.accounts
          SET plan = 'premium',
              premium_activated_at = COALESCE(premium_activated_at, now()),
              premium_months = COALESCE(premium_months, 0) + $2,
              premium_expires_at = GREATEST(now(), COALESCE(premium_expires_at, now()))
                                   + ($2 || ' months')::interval,
              updated_at = now()
        WHERE id = $1
        RETURNING premium_expires_at AS "premiumExpiresAt"`,
      [target.id, months],
    );
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'grant_premium',
      targetId: target.id, result: 'success',
      detailSummary: `stepup=${method}, months=${months}`,
      ip: extractClientIp(c),
    });
    return { premiumExpiresAt: res.rows[0].premiumExpiresAt };
  });
});

adminRoutes.delete('/users/:id/premium', async (c) =>
  adminUserAction(c, {}, async (client, target, auth, method) => {
    await client.query(
      `UPDATE public.accounts
          SET plan = 'free', premium_expires_at = NULL, updated_at = now()
        WHERE id = $1`,
      [target.id],
    );
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'revoke_premium',
      targetId: target.id, result: 'success', detailSummary: `stepup=${method}`,
      ip: extractClientIp(c),
    });
    return {};
  }),
);

adminRoutes.post('/users/:id/revoke-sessions', async (c) =>
  adminUserAction(c, {}, async (client, target, auth, method) => {
    const revoked = await revokeAllSessions(client, target.id, 'admin_revoked');
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'sessions_revoked_admin',
      targetId: target.id, result: 'success',
      detailSummary: `stepup=${method}, revoked=${revoked}`,
      ip: extractClientIp(c),
    });
    return { revoked };
  }),
);

adminRoutes.post('/users/:id/delete', async (c) =>
  adminUserAction(c, { selfGuard: true }, async (client, target, auth, method) => {
    if (target.status === 'pending_deletion') return { error: 'ALREADY_PENDING_DELETION', status: 409 };
    const scheduledFor = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    await client.query(
      `UPDATE public.accounts
          SET status = 'pending_deletion', deletion_requested_at = now(),
              deletion_scheduled_for = $2, retention_until = $2, updated_at = now()
        WHERE id = $1`,
      [target.id, scheduledFor],
    );
    const revoked = await revokeAllSessions(client, target.id, 'admin_delete');
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'delete_account',
      targetId: target.id, result: 'success',
      detailSummary: `stepup=${method}, scheduled=${scheduledFor}, revoked=${revoked}`,
      ip: extractClientIp(c),
    });
    return { deletionScheduledFor: scheduledFor, revoked };
  }),
);

adminRoutes.post('/users/:id/admin', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { isAdmin?: boolean };
  if (typeof body.isAdmin !== 'boolean') return c.json({ error: 'INVALID_IS_ADMIN' }, 400);
  return adminUserAction(c, { selfGuard: !body.isAdmin }, async (client, target, auth, method) => {
    await client.query(
      `UPDATE public.accounts SET is_admin = $2, updated_at = now() WHERE id = $1`,
      [target.id, body.isAdmin],
    );
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email,
      action: body.isAdmin ? 'grant_admin' : 'revoke_admin',
      targetId: target.id, result: 'success', detailSummary: `stepup=${method}`,
      ip: extractClientIp(c),
    });
    return { isAdmin: body.isAdmin };
  });
});

adminRoutes.get('/feedback', async (c) => {
  const { page, pageSize, offset } = pageParams(c);
  const q = (c.req.query('q') || '').trim();
  const status = c.req.query('status') || '';
  const category = c.req.query('category') || '';
  const where: string[] = [];
  const params: unknown[] = [];
  if (['pending', 'reviewed', 'in_progress', 'fixed', 'resolved'].includes(status)) {
    params.push(status); where.push(`f.status = $${params.length}`);
  }
  if (['general', 'feature_request', 'bug_report', 'app_review'].includes(category)) {
    params.push(category); where.push(`f.category = $${params.length}`);
  }
  if (q) {
    params.push(`%${escapeLike(q)}%`);
    where.push(`(f.comment ILIKE $${params.length} OR f.user_name ILIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const totalRes = await client.query(
      `SELECT COUNT(*)::int AS total FROM public.feedbacks f ${whereSql}`, params);
    const rowsRes = await client.query(
      `SELECT f.id, f.owner_id AS "ownerId", f.user_name AS "userName",
              f.user_email_enc AS "_emailEnc", f.user_email_iv_tag AS "_emailIvTag",
              f.user_plan AS "userPlan", f.rating, f.category, f.comment,
              f.admin_reply AS "adminReply", f.admin_replied_at AS "adminRepliedAt",
              f.status, f.is_public AS "isPublic", f.created_at AS "createdAt",
              f.context, f.severity, f.stack_hash AS "stackHash",
              (f.screenshot IS NOT NULL) AS "hasScreenshot",
              (SELECT COUNT(*)::int FROM public.feedbacks d
                WHERE d.stack_hash IS NOT NULL AND d.stack_hash = f.stack_hash) AS "dupeCount"
         FROM public.feedbacks f ${whereSql}
        ORDER BY f.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, pageSize, offset]);
    for (const row of rowsRes.rows) {
      row.userEmail = '';
      if (row.ownerId && row._emailEnc) {
        try {
          const dek = await getOrCreateOwnerDek(client, row.ownerId);
          row.userEmail = decryptSensitiveText(dek, row._emailEnc, row._emailIvTag);
        } catch { /* stays blank */ }
      }
      delete row._emailEnc; delete row._emailIvTag;
    }
    return { total: totalRes.rows[0]?.total || 0, feedback: rowsRes.rows };
  });
  return c.json({ ...data, page, pageSize });
});

adminRoutes.post('/feedback/:id/reply', async (c) => {
  const auth = c.get('auth')!;
  const id = c.req.param('id') || '';
  const body = (await c.req.json().catch(() => ({}))) as { reply?: string };
  const reply = String(body.reply || '').trim();
  if (!reply) return c.json({ error: 'EMPTY_REPLY' }, 400);
  const stepUp = await consumeStepUpToken(c, auth.sub);
  if (!stepUp.ok) return stepUp.response;
  const updated = await withTenantTx({ serviceBypass: true }, async (client) => {
    const res = await client.query(
      `UPDATE public.feedbacks
          SET admin_reply = $2, admin_replied_at = now(),
              status = CASE WHEN status = 'pending' THEN 'reviewed' ELSE status END
        WHERE id = $1 RETURNING id, status`,
      [id, reply.slice(0, 4000)]);
    if (!res.rows[0]) return null;
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'feedback_reply',
      targetId: id, result: 'success', detailSummary: `stepup=${stepUp.method}`,
      ip: extractClientIp(c),
    });
    return res.rows[0];
  });
  if (!updated) return c.json({ error: 'FEEDBACK_NOT_FOUND' }, 404);
  return c.json({ ok: true, status: updated.status });
});

adminRoutes.patch('/feedback/:id', async (c) => {
  const auth = c.get('auth')!;
  const id = c.req.param('id') || '';
  const body = (await c.req.json().catch(() => ({}))) as { status?: string; severity?: string };
  if (!['pending', 'reviewed', 'in_progress', 'fixed', 'resolved'].includes(body.status || '')) {
    return c.json({ error: 'INVALID_STATUS' }, 400);
  }
  const stepUp = await consumeStepUpToken(c, auth.sub);
  if (!stepUp.ok) return stepUp.response;
  const updated = await withTenantTx({ serviceBypass: true }, async (client) => {
    const res = await client.query(
      `UPDATE public.feedbacks
          SET status = $2,
              severity = CASE WHEN $3::text IS NULL THEN severity ELSE $3 END
        WHERE id = $1 RETURNING id, status, severity`,
      [id, body.status, ['critical', 'major', 'minor'].includes(body.severity || '') ? body.severity : null]);
    if (!res.rows[0]) return null;
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'feedback_status',
      targetId: id, result: 'success',
      detailSummary: `stepup=${stepUp.method}, status=${body.status}`,
      ip: extractClientIp(c),
    });
    return res.rows[0];
  });
  if (!updated) return c.json({ error: 'FEEDBACK_NOT_FOUND' }, 404);
  return c.json({ ok: true, status: updated.status });
});

adminRoutes.get('/feedback/:id/screenshot', async (c) => {
  const id = c.req.param('id') || '';
  const row = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT screenshot, screenshot_mime AS mime FROM public.feedbacks WHERE id = $1`, [id]);
    return r.rows[0] || null;
  });
  if (!row?.screenshot) return c.json({ error: 'NO_SCREENSHOT' }, 404);
  return new Response(row.screenshot, {
    headers: { 'Content-Type': row.mime || 'image/jpeg', 'Cache-Control': 'private, no-store' },
  });
});

adminRoutes.get('/analytics', async (c) => {
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const signups = await client.query(
      `SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
              COUNT(a.id)::int AS count
         FROM generate_series(CURRENT_DATE - INTERVAL '29 days', CURRENT_DATE, INTERVAL '1 day') AS d(day)
         LEFT JOIN public.accounts a ON a.created_at::date = d.day::date
        GROUP BY d.day ORDER BY d.day`);
    const active = await client.query(
      `SELECT
         COUNT(DISTINCT account_id) FILTER (WHERE last_active_at >= CURRENT_DATE)::int AS dau,
         COUNT(DISTINCT account_id) FILTER (WHERE last_active_at >= now() - INTERVAL '7 days')::int AS wau,
         COUNT(DISTINCT account_id) FILTER (WHERE last_active_at >= now() - INTERVAL '30 days')::int AS mau
         FROM security.refresh_token_families WHERE last_active_at IS NOT NULL`);
    const plans = await client.query(
      `SELECT plan, COUNT(*)::int AS count FROM public.accounts GROUP BY plan`);
    const methods = await client.query(
      `SELECT provider, COUNT(DISTINCT account_id)::int AS count
         FROM public.user_identities GROUP BY provider ORDER BY count DESC`);
    const devices = await client.query(
      `SELECT COALESCE(device_label, 'Unknown') AS label, COUNT(*)::int AS count
         FROM security.refresh_token_families
        WHERE revoked_at IS NULL AND expires_at > now()
        GROUP BY device_label ORDER BY count DESC LIMIT 10`);
    const browsers = await client.query(
      `SELECT COALESCE(browser, 'Unknown') AS label, COUNT(*)::int AS count
         FROM security.refresh_token_families
        WHERE revoked_at IS NULL AND expires_at > now()
        GROUP BY browser ORDER BY count DESC LIMIT 10`);
    const txDist = await client.query(
      `SELECT bucket, COUNT(*)::int AS count FROM (
         SELECT CASE
                  WHEN n = 0 THEN '0'
                  WHEN n <= 10 THEN '1-10'
                  WHEN n <= 50 THEN '11-50'
                  WHEN n <= 200 THEN '51-200'
                  ELSE '200+'
                END AS bucket
           FROM (SELECT a.id, COUNT(j.id) AS n
                   FROM public.accounts a
                   LEFT JOIN public.journal_entries j ON j.owner_id = a.id
                  GROUP BY a.id) t
       ) b GROUP BY bucket`);
    const fb = await client.query(
      `SELECT category, status, COUNT(*)::int AS count
         FROM public.feedbacks GROUP BY category, status`);
    // Approximation: only each family's latest last_seen/last_active is
    // stored, so per-day distinct counts undercount earlier days.
    const dauTrend = await client.query(
      `SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
              COUNT(DISTINCT f.account_id)::int AS count
         FROM generate_series(CURRENT_DATE - INTERVAL '29 days', CURRENT_DATE, INTERVAL '1 day') AS d(day)
         LEFT JOIN security.refresh_token_families f
           ON COALESCE(f.last_seen_at, f.last_active_at)::date = d.day::date
        GROUP BY d.day ORDER BY d.day`);
    const peakHour = await client.query(
      `SELECT EXTRACT(HOUR FROM COALESCE(last_seen_at, last_active_at)
                AT TIME ZONE 'Asia/Yangon')::int AS hour,
              COUNT(*)::int AS count
         FROM security.refresh_token_families
        WHERE COALESCE(last_seen_at, last_active_at) IS NOT NULL
        GROUP BY hour ORDER BY hour`);
    // Approximation: retained = last_seen at/after cohort week + 7 days
    // (no per-day activity history is stored).
    const retention = await client.query(
      `SELECT to_char(w.week_start, 'YYYY-MM-DD') AS "weekStart",
              COUNT(a.id)::int AS cohort,
              COUNT(a.id) FILTER (
                WHERE a.last_seen_at >= w.week_start + INTERVAL '7 days')::int AS retained
         FROM generate_series(date_trunc('week', CURRENT_DATE) - INTERVAL '7 weeks',
                              date_trunc('week', CURRENT_DATE), INTERVAL '1 week') AS w(week_start)
         LEFT JOIN public.accounts a
           ON a.created_at >= w.week_start
          AND a.created_at < w.week_start + INTERVAL '1 week'
        GROUP BY w.week_start ORDER BY w.week_start`);
    const fbRating = await client.query(
      `SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0)::float AS "avgRating",
              COUNT(*)::int AS total FROM public.feedbacks`);
    const fbMonthly = await client.query(
      `SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS month,
              ROUND(AVG(rating)::numeric, 2)::float AS "avgRating",
              COUNT(*)::int AS count
         FROM public.feedbacks
        WHERE created_at >= date_trunc('month', CURRENT_DATE) - INTERVAL '5 months'
        GROUP BY month ORDER BY month`);
    const visitorCountries = await client.query(
      `SELECT COALESCE(country, 'Unknown') AS label, COUNT(*)::int AS count
         FROM public.visitors GROUP BY country ORDER BY count DESC LIMIT 10`);
    const visitorDevices = await client.query(
      `SELECT COALESCE(device, 'Unknown') AS label, COUNT(*)::int AS count
         FROM public.visitors GROUP BY device ORDER BY count DESC LIMIT 10`);
    const totalUsers = plans.rows.reduce((s: number, r: any) => s + r.count, 0);
    const premiumUsers = plans.rows.find((r: any) => r.plan === 'premium')?.count || 0;
    return {
      signups30d: signups.rows,
      dau: active.rows[0]?.dau || 0,
      wau: active.rows[0]?.wau || 0,
      mau: active.rows[0]?.mau || 0,
      totalUsers,
      premiumUsers,
      premiumConversionPct: totalUsers ? Math.round((premiumUsers / totalUsers) * 1000) / 10 : 0,
      planSplit: plans.rows,
      loginMethods: methods.rows,
      devices: devices.rows,
      browsers: browsers.rows,
      txDistribution: txDist.rows,
      feedbackSplit: fb.rows,
      dauTrend30: dauTrend.rows,
      peakHour: peakHour.rows,
      retention: retention.rows.map((r: any) => ({
        ...r,
        pct: r.cohort ? Math.round((r.retained / r.cohort) * 1000) / 10 : 0,
      })),
      feedbackAvgRating: fbRating.rows[0]?.avgRating || 0,
      feedbackRatingTotal: fbRating.rows[0]?.total || 0,
      feedbackMonthly: fbMonthly.rows,
      visitorCountries: visitorCountries.rows,
      visitorDevices: visitorDevices.rows,
    };
  });
  return c.json({ analytics: data, generatedAt: new Date().toISOString() });
});


// ----------------------------------------------------------------------------
// Phase 4: presence, reports, system health, CSV export.
// ----------------------------------------------------------------------------
adminRoutes.get('/presence', async (c) => {
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const counts = await client.query(
      `SELECT
         COUNT(*) FILTER (WHERE last_seen_at >= now() - interval '2 minutes')::int AS "onlineNow",
         COUNT(*) FILTER (WHERE last_seen_at < now() - interval '2 minutes'
                            AND last_seen_at >= now() - interval '15 minutes')::int AS "awayNow"
         FROM public.accounts`);
    const rowsRes = await client.query(
      `SELECT a.id, a.plan, a.status, a.last_seen_at AS "lastSeenAt",
              a.email_enc AS "_emailEnc", a.email_iv_tag AS "_emailIvTag",
              a.display_name_enc AS "_nameEnc", a.display_name_iv_tag AS "_nameIvTag",
              (SELECT f.device_label FROM security.refresh_token_families f
                WHERE f.account_id = a.id
                ORDER BY f.last_seen_at DESC NULLS LAST LIMIT 1) AS "deviceLabel"
         FROM public.accounts a
        WHERE a.last_seen_at >= now() - interval '15 minutes'
        ORDER BY a.last_seen_at DESC LIMIT 100`);
    const users = attachPresence(await attachIdentity(client, rowsRes.rows));
    return { ...counts.rows[0], users };
  });
  return c.json({ ...data, generatedAt: new Date().toISOString() });
});

const REPORT_USER_SELECT = `
  a.id, a.plan, a.status, a.is_admin AS "isAdmin",
  a.email_enc AS "_emailEnc", a.email_iv_tag AS "_emailIvTag",
  a.display_name_enc AS "_nameEnc", a.display_name_iv_tag AS "_nameIvTag",
  a.premium_expires_at AS "premiumExpiresAt",
  a.created_at AS "createdAt", a.last_seen_at AS "lastSeenAt"`;

async function reportUsers(client: any, whereSql: string, orderSql: string, limit: number, extraSelect = '') {
  const res = await client.query(
    `SELECT ${REPORT_USER_SELECT}${extraSelect} FROM public.accounts a
      WHERE ${whereSql} ORDER BY ${orderSql} LIMIT ${limit}`);
  return attachPresence(await attachIdentity(client, res.rows));
}

adminRoutes.get('/reports/users', async (c) => {
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const dormantCountRes = await client.query(
      `SELECT COUNT(*)::int AS count FROM public.accounts
        WHERE last_seen_at IS NULL OR last_seen_at < now() - interval '30 days'`);
    const dormant = await reportUsers(client,
      `(a.last_seen_at IS NULL OR a.last_seen_at < now() - interval '30 days')`,
      'a.last_seen_at ASC NULLS FIRST', 50);
    const expiring7 = await reportUsers(client,
      `a.plan = 'premium' AND a.premium_expires_at > now()
         AND a.premium_expires_at <= now() + interval '7 days'`,
      'a.premium_expires_at ASC', 50);
    const expiring30 = await reportUsers(client,
      `a.plan = 'premium' AND a.premium_expires_at > now()
         AND a.premium_expires_at <= now() + interval '30 days'`,
      'a.premium_expires_at ASC', 50);
    const churnRisk = await reportUsers(client,
      `a.plan = 'premium' AND a.premium_expires_at > now()
         AND a.premium_expires_at <= now() + interval '14 days'
         AND (a.last_seen_at IS NULL OR a.last_seen_at < now() - interval '7 days')`,
      'a.premium_expires_at ASC', 50);
    const mostActive = await reportUsers(client, 'true',
      '"txCount" DESC', 20,
      `, (SELECT COUNT(*)::int FROM public.journal_entries j WHERE j.owner_id = a.id) AS "txCount"`);
    const loginFailRes = await client.query(
      `SELECT COUNT(*)::int AS count FROM public.audit_logs
        WHERE action = 'auth_login_failed' AND created_at >= now() - interval '7 days'`);
    const loginFailRecent = await client.query(
      `SELECT id::text AS id, actor_id AS "actorId", detail_summary AS detail,
              result, created_at AS "createdAt"
         FROM public.audit_logs
        WHERE action = 'auth_login_failed' AND created_at >= now() - interval '7 days'
        ORDER BY id DESC LIMIT 20`);
    const idMap = await identityMap(client, loginFailRecent.rows.map((r: any) => r.actorId));
    for (const r of loginFailRecent.rows) {
      r.actorEmail = idMap.get(r.actorId)?.email || '';
      r.actorName = idMap.get(r.actorId)?.displayName || '';
    }
    const guestRes = await client.query(
      `SELECT COUNT(*) FILTER (WHERE is_guest)::int AS guests,
              COUNT(*) FILTER (WHERE owner_id IS NOT NULL)::int AS members,
              COUNT(*)::int AS total
         FROM public.visitors`);
    const g = guestRes.rows[0] || { guests: 0, members: 0, total: 0 };
    return {
      dormantCount: dormantCountRes.rows[0]?.count || 0,
      dormant, expiring7, expiring30, churnRisk, mostActive,
      loginFailures7d: loginFailRes.rows[0]?.count || 0,
      loginFailureRecent: loginFailRecent.rows,
      guestConversion: {
        ...g,
        pct: g.total ? Math.round((g.members / g.total) * 1000) / 10 : 0,
      },
    };
  });
  return c.json({ reports: data, generatedAt: new Date().toISOString() });
});

adminRoutes.get('/system', async (c) => {
  let redisOk = false;
  try {
    redisOk = (await getRedis().ping()) === 'PONG';
  } catch { redisOk = false; }
  const data = await withTenantTx({ serviceBypass: true }, async (client) => {
    const r = await client.query(
      `SELECT pg_database_size(current_database())::bigint AS "dbSizeBytes",
         (SELECT COUNT(*)::int FROM public.accounts) AS accounts,
         (SELECT COUNT(*)::int FROM public.journal_entries) AS "txEntries",
         (SELECT COUNT(*)::int FROM public.wallets) AS wallets,
         (SELECT COUNT(*)::int FROM public.feedbacks) AS feedbacks,
         (SELECT COUNT(*)::int FROM public.visitors) AS visitors,
         (SELECT COUNT(*)::int FROM public.audit_logs) AS "auditLogs",
         (SELECT COUNT(*)::int FROM public.audit_logs
           WHERE result <> 'success' AND created_at >= now() - interval '24 hours') AS "auditFailures24h",
         (SELECT COUNT(*)::int FROM public.activation_codes) AS "codesTotal",
         (SELECT COUNT(*)::int FROM public.activation_codes WHERE is_used) AS "codesUsed",
         (SELECT COUNT(*)::int FROM public.push_subscriptions) AS "pushSubscriptions",
         (SELECT COUNT(*)::int FROM public.system_messages WHERE is_active = true) AS "broadcastsActive"`);
    return r.rows[0];
  });
  return c.json({
    system: {
      ...data,
      dbSizeBytes: Number(data.dbSizeBytes),
      redisOk,
      apiUptimeSeconds: Math.floor(process.uptime()),
    },
    generatedAt: new Date().toISOString(),
  });
});

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

adminRoutes.get('/export/users.csv', async (c) => {
  const auth = c.get('auth')!;
  const stepUp = await consumeStepUpToken(c, auth.sub);
  if (!stepUp.ok) return stepUp.response;
  const csv = await withTenantTx({ serviceBypass: true }, async (client) => {
    const res = await client.query(
      `SELECT ${REPORT_USER_SELECT},
              (SELECT COUNT(*)::int FROM public.journal_entries j WHERE j.owner_id = a.id) AS "txCount"
         FROM public.accounts a ORDER BY a.created_at ASC`);
    const rows = await attachIdentity(client, res.rows);
    await appendAuditLog(client, {
      actorId: auth.sub, actorEmail: auth.email, action: 'export_users',
      result: 'success',
      detailSummary: `stepup=${stepUp.method}, rows=${rows.length}`,
      ip: extractClientIp(c),
    });
    const lines = ['id,name,email,plan,status,created,lastSeen,txCount'];
    for (const r of rows) {
      lines.push([
        r.id, r.displayName, r.email, r.plan, r.status,
        r.createdAt ? new Date(r.createdAt).toISOString() : '',
        r.lastSeenAt ? new Date(r.lastSeenAt).toISOString() : '',
        r.txCount,
      ].map(csvCell).join(','));
    }
    return lines.join('\n');
  });
  c.header('Content-Type', 'text/csv; charset=utf-8');
  c.header('Content-Disposition', 'attachment; filename="ngwesaryin-users.csv"');
  return c.text(csv);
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
