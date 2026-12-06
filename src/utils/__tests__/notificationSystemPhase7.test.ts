import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  DEFAULT_DAILY_REMINDER_CONFIG,
  evaluateDailyReminderSchedule,
  formatReminderTime,
  normalizeDailyReminderConfig,
} from '../dailyReminderConfig';
import { mergeReadNotificationIds, pruneReadNotificationIds } from '../notificationReadState';
import { getMaintenanceAlerts } from '../vehicleAnalytics';
import { getLocalDateString, shiftLocalDate } from '../dateUtils';
import {
  createVapidAuthorization,
  encryptWebPushPayload,
  generateVapidKeyPair,
} from '../../../functions/_webPush';
import { base64UrlDecode, base64UrlEncode } from '../../../functions/_passkeyConfig';
import {
  countUrgentAlertsForPush,
  getLocalDateTimeFromOffset,
  isDailyPushWindowDue,
  isDigestWindowDue,
} from '../../../functions/_pushSchedule';
import type { Vehicle, VehicleMaintenance } from '../../types';

const ROOT = resolve(__dirname, '../../..');
const readRepo = (rel: string) => readFileSync(resolve(ROOT, rel), 'utf8');

async function hmacSha256(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes.buffer.slice(keyBytes.byteOffset, keyBytes.byteOffset + keyBytes.byteLength) as ArrayBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign(
    'HMAC',
    key,
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer,
  );
  return new Uint8Array(sig);
}

async function hkdfSha256(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const actualSalt = salt.length > 0 ? salt : new Uint8Array(32);
  const prk = await hmacSha256(actualSalt, ikm);
  const blocks: Uint8Array[] = [];
  let prev = new Uint8Array(0);
  let total = 0;
  let c = 1;
  while (total < length) {
    const inp = new Uint8Array(prev.length + info.length + 1);
    inp.set(prev, 0);
    inp.set(info, prev.length);
    inp[prev.length + info.length] = c;
    prev = await hmacSha256(prk, inp);
    blocks.push(prev);
    total += prev.length;
    c++;
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const b of blocks) {
    out.set(b, off);
    off += b.length;
  }
  return out.slice(0, length);
}

async function decryptAes128GcmPayload(
  uaPrivateKey: CryptoKey,
  uaPublicBytes: Uint8Array,
  authSecret: Uint8Array,
  body: Uint8Array,
): Promise<string> {
  const salt = body.slice(0, 16);
  const idLen = body[20];
  expect(idLen).toBe(65);
  const asPublicBytes = body.slice(21, 21 + idLen);
  const ciphertext = body.slice(21 + idLen);

  const asPubKey = await crypto.subtle.importKey(
    'raw',
    asPublicBytes.buffer.slice(asPublicBytes.byteOffset, asPublicBytes.byteOffset + asPublicBytes.byteLength) as ArrayBuffer,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: asPubKey }, uaPrivateKey, 256),
  );
  const enc = new TextEncoder();
  const keyInfo = new Uint8Array(14 + uaPublicBytes.length + asPublicBytes.length);
  keyInfo.set(enc.encode('WebPush: info\0'), 0);
  keyInfo.set(uaPublicBytes, 14);
  keyInfo.set(asPublicBytes, 14 + uaPublicBytes.length);

  const ikm = await hkdfSha256(authSecret, sharedSecret, keyInfo, 32);
  const cek = await hkdfSha256(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfSha256(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey(
    'raw',
    cek.buffer.slice(cek.byteOffset, cek.byteOffset + cek.byteLength) as ArrayBuffer,
    { name: 'AES-GCM', length: 128 },
    false,
    ['decrypt'],
  );
  const padded = new Uint8Array(
    await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: nonce.buffer.slice(nonce.byteOffset, nonce.byteOffset + nonce.byteLength) as ArrayBuffer, tagLength: 128 },
      aesKey,
      ciphertext.buffer.slice(ciphertext.byteOffset, ciphertext.byteOffset + ciphertext.byteLength) as ArrayBuffer,
    ),
  );
  expect(padded[padded.length - 1]).toBe(0x02);
  return new TextDecoder().decode(padded.slice(0, padded.length - 1));
}

describe('P0: Daily Reminder Config & Smart Schedule', () => {
  it('normalizes invalid times safely to defaults and formats HH:MM', () => {
    expect(normalizeDailyReminderConfig(null)).toEqual(DEFAULT_DAILY_REMINDER_CONFIG);
    expect(normalizeDailyReminderConfig({ enabled: false, hour: 99, minute: -5, skipIfLoggedToday: false })).toEqual({
      enabled: false,
      hour: 21,
      minute: 0,
      skipIfLoggedToday: false,
    });
    expect(formatReminderTime(8, 5)).toBe('08:05');
  });

  it('fires only when enabled, granted, past target time, not sent today, and respecting skipIfLoggedToday', () => {
    const nowLate = new Date(2026, 11, 6, 21, 15, 0);
    expect(
      evaluateDailyReminderSchedule({
        config: { enabled: true, hour: 21, minute: 0, skipIfLoggedToday: true },
        now: nowLate,
        lastSentDateStr: null,
        transactionsTodayCount: 0,
        permission: 'granted',
      }).due,
    ).toBe(true);

    // Skips when user already recorded a transaction today
    expect(
      evaluateDailyReminderSchedule({
        config: { enabled: true, hour: 21, minute: 0, skipIfLoggedToday: true },
        now: nowLate,
        lastSentDateStr: null,
        transactionsTodayCount: 2,
        permission: 'granted',
      }).due,
    ).toBe(false);

    // Skips when already sent today
    const today = getLocalDateString(nowLate);
    expect(
      evaluateDailyReminderSchedule({
        config: { enabled: true, hour: 21, minute: 0, skipIfLoggedToday: false },
        now: nowLate,
        lastSentDateStr: today,
        transactionsTodayCount: 0,
        permission: 'granted',
      }).due,
    ).toBe(false);
  });
});

describe('P0: Maintenance license alerts local date & no overdue silent drop', () => {
  it('continues emitting license overdue alerts even when 10 days past expiry', () => {
    const vehicle = {
      id: 'v1',
      name: 'Crown',
      type: 'car',
      fuelType: 'Octane 92',
      currentOdometer: 10000,
      odometerUnit: 'km',
      createdAt: 0,
    } as Vehicle;
    const todayLocal = getLocalDateString();
    const start10DaysAgo = shiftLocalDate(todayLocal, -40);
    const log = {
      id: 'lic_1',
      vehicleId: 'v1',
      serviceType: 'license_renewal',
      title: 'License',
      date: start10DaysAgo,
      cost: 50000,
      expectedLifespanDays: 30,
      createdAt: 0,
    } as VehicleMaintenance;

    const alerts = getMaintenanceAlerts(vehicle, [log], 'en');
    expect(alerts).toHaveLength(1);
    expect(alerts[0].milestone).toBe('0d');
    expect(alerts[0].severity).toBe('danger');
    expect(alerts[0].title).toContain('EXPIRED 10 day(s) ago');
  });
});

describe('P1: Bounded & pruned read notification IDs', () => {
  it('prunes trailing date IDs older than 90 days and deduplicates', () => {
    const nowMs = new Date(2026, 11, 6).getTime();
    const ids = [
      'notif_debt_old_2025-01-01',
      'notif_budget_warning_food_2026-01',
      'notif_debt_recent_2026-12-01',
      'notif_debt_recent_2026-12-01',
      'notif_system_msg1',
    ];
    expect(pruneReadNotificationIds(ids, nowMs)).toEqual([
      'notif_debt_recent_2026-12-01',
      'notif_system_msg1',
    ]);
    expect(mergeReadNotificationIds(['notif_system_msg1'], ['notif_debt_recent_2026-12-01'], nowMs)).toEqual([
      'notif_debt_recent_2026-12-01',
      'notif_system_msg1',
    ]);
  });
});

describe('P2: RFC 8292 VAPID JWT & RFC 8291 Web Push AES-128-GCM Crypto', () => {
  it('generates verifiable ES256 VAPID authorization headers', async () => {
    const kp = await generateVapidKeyPair();
    expect(base64UrlDecode(kp.publicKey)).toHaveLength(65);
    expect(base64UrlDecode(kp.privateKey)).toHaveLength(32);

    const { jwt, authorizationHeader } = await createVapidAuthorization({
      audience: 'https://fcm.googleapis.com',
      subject: 'https://www.ngwesaryin.cc.cd',
      publicKeyB64u: kp.publicKey,
      privateKeyB64u: kp.privateKey,
      nowSeconds: 1796500000,
    });
    expect(authorizationHeader).toBe(`vapid t=${jwt}, k=${kp.publicKey}`);

    const [h, p, s] = jwt.split('.');
    const pubRaw = base64UrlDecode(kp.publicKey);
    const verifyKey = await crypto.subtle.importKey(
      'jwk',
      {
        kty: 'EC',
        crv: 'P-256',
        x: base64UrlEncode(pubRaw.slice(1, 33)),
        y: base64UrlEncode(pubRaw.slice(33, 65)),
      },
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify'],
    );
    const sigBytes = base64UrlDecode(s);
    const ok = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      verifyKey,
      sigBytes.buffer.slice(sigBytes.byteOffset, sigBytes.byteOffset + sigBytes.byteLength) as ArrayBuffer,
      new TextEncoder().encode(`${h}.${p}`),
    );
    expect(ok).toBe(true);
    const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(p)));
    expect(claims.aud).toBe('https://fcm.googleapis.com');
    expect(claims.sub).toBe('https://www.ngwesaryin.cc.cd');
  });

  it('encrypts Myanmar Unicode JSON payloads into RFC 8291 aes128gcm that round-trip decrypt cleanly', async () => {
    const uaKeyPair = await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits'],
    );
    const uaPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', uaKeyPair.publicKey));
    const authSecret = crypto.getRandomValues(new Uint8Array(16));

    const payload = JSON.stringify({
      title: 'ငွေစာရင်း — စမ်းသပ်ချက်',
      body: 'App ပိတ်ထားချိန် Push Notification အလုပ်လုပ်ပါသည်။',
      actionTab: 'debts',
    });

    const encrypted = await encryptWebPushPayload(
      {
        endpoint: 'https://web.push.apple.com/QTest',
        keys: {
          p256dh: base64UrlEncode(uaPublicBytes),
          auth: base64UrlEncode(authSecret),
        },
      },
      payload,
    );

    const decrypted = await decryptAes128GcmPayload(uaKeyPair.privateKey, uaPublicBytes, authSecret, encrypted);
    expect(decrypted).toBe(payload);
  });
});

describe('P2: Cron Schedule Offset & Urgent Alert Counter', () => {
  it('computes local MMT (+390m) date/time accurately across UTC midnight', () => {
    const utcMs = Date.UTC(2026, 11, 6, 17, 45, 0); // 17:45 UTC = 00:15 MMT next day
    const local = getLocalDateTimeFromOffset(utcMs, 390);
    expect(local.dateStr).toBe('2026-12-07');
    expect(local.hour).toBe(0);
    expect(local.minute).toBe(15);
  });

  it('matches daily push window & morning digest window', () => {
    expect(
      isDailyPushWindowDue({
        enabled: true,
        targetHour: 21,
        targetMinute: 0,
        localNow: { dateStr: '2026-12-06', hour: 21, minute: 15, minutesOfDay: 21 * 60 + 15 },
      }),
    ).toBe(true);
    expect(
      isDailyPushWindowDue({
        enabled: true,
        targetHour: 21,
        targetMinute: 0,
        localNow: { dateStr: '2026-12-06', hour: 22, minute: 35, minutesOfDay: 22 * 60 + 35 },
      }),
    ).toBe(false);
    expect(
      isDigestWindowDue({
        localNow: { dateStr: '2026-12-06', hour: 9, minute: 30, minutesOfDay: 9 * 60 + 30 },
      }),
    ).toBe(true);
  });

  it('counts urgent debts and expiring vehicles correctly', () => {
    const res = countUrgentAlertsForPush({
      todayStr: '2026-12-06',
      debts: [
        { status: 'active', dueDate: '2026-12-05', totalAmount: 50000, paidAmount: 0 },
        { status: 'active', dueDate: '2026-12-09', totalAmount: 50000, paidAmount: 0 },
        { status: 'settled', dueDate: '2026-12-01', totalAmount: 50000, paidAmount: 50000 },
        { status: 'active', dueDate: '2026-12-20', totalAmount: 50000, paidAmount: 0 },
      ],
      vehicles: [
        { id: 'v1', insuranceExpiryDate: '2026-12-10' },
        { id: 'v2', insuranceExpiryDate: '2027-03-01' },
      ],
      maintenanceLogs: [
        { id: 'm1', date: '2026-11-10', expectedLifespanDays: 30 }, // Dec 10 (4 days left <= 7)
      ],
    });
    expect(res).toEqual({ totalUrgent: 4, urgentDebts: 2, urgentVehicles: 2 });
  });
});

describe('Source wiring pins (P0/P1/P2)', () => {
  it('App.tsx fixes budget mark-all-read bug, timer leaks, blocking alert(), and Safari expiry date parsing', () => {
    const app = readRepo('src/App.tsx');
    expect(app).toContain('clearReminderTimers()');
    expect(app).not.toContain("ids.push(`notif_budget_exceeded_${b.categoryId}_${currentMonthStr}`);\n      ids.push(`notif_budget_warning_${b.categoryId}_${currentMonthStr}`);");
    expect(app).toContain('getPremiumDaysLeft(resolvePremiumExpiryIso(userProfile.premiumExpiresAt, null))');
    expect(app).toContain('expiryDebtIds');
    expect(app).toContain('NGWE_PUSH_OPEN');
  });

  it('sw.js, _headers, and workers/push-cron carry required P2 Web Push wiring', () => {
    const sw = readRepo('public/sw.js');
    const headers = readRepo('public/_headers');
    const wrangler = readRepo('workers/push-cron/wrangler.toml');
    expect(sw).toContain('[phase7]');
    expect(sw).toContain("self.addEventListener(\x27push\x27");
    expect(sw).toContain("self.addEventListener(\x27notificationclick\x27");
    expect(sw).toContain("self.addEventListener(\x27pushsubscriptionchange\x27");
    expect(headers).toContain('/api/push/*');
    expect(wrangler).toContain('crons = ["*/15 * * * *"]');
    expect(wrangler).toContain('[observability.traces]');
  });
});
