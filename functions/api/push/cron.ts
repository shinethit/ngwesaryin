import { jsonResponse, readBearerToken } from '../../_passkeyConfig';
import {
  firestoreDeleteDoc,
  firestoreListCollection,
  firestoreListCollectionAll,
  firestoreSetDoc,
} from '../../_firebaseAdminRest';
import { constantTimeEqual, isPushServerConfigured, type PushEnv } from '../../_pushConfig';
import { sendWebPushMessage } from '../../_webPush';
import {
  countUrgentAlertsForPush,
  getLocalDateTimeFromOffset,
  isDailyPushWindowDue,
  isDigestWindowDue,
} from '../../_pushSchedule';

export const onRequestPost = async (context: {
  request: Request;
  env: PushEnv;
}): Promise<Response> => {
  try {
    const { request, env } = context;
    const expectedSecret = (env.PUSH_CRON_SECRET || '').trim();
    if (!expectedSecret) {
      return jsonResponse({ error: 'CRON_SECRET_NOT_CONFIGURED' }, 500);
    }
    const provided = readBearerToken(request) || '';
    if (!provided || !constantTimeEqual(provided, expectedSecret)) {
      return jsonResponse({ error: 'UNAUTHORIZED' }, 401);
    }
    if (!isPushServerConfigured(env)) {
      return jsonResponse({ error: 'PUSH_SERVER_NOT_CONFIGURED' }, 503);
    }

    const nowMs = Date.now();
    const subscriptions = await firestoreListCollectionAll(env, 'pushIndex');
    const userCache = new Map<
      string,
      {
        transactions?: Array<Record<string, any>>;
        debts?: Array<Record<string, any>>;
        vehicles?: Array<Record<string, any>>;
        maintenance?: Array<Record<string, any>>;
      }
    >();

    const getUserData = async (uid: string) => {
      let entry = userCache.get(uid);
      if (!entry) {
        entry = {};
        userCache.set(uid, entry);
      }
      return entry;
    };

    let processed = 0;
    let dailySent = 0;
    let skippedAlreadyLogged = 0;
    let digestSent = 0;
    let purgedGone = 0;
    let failed = 0;

    for (const sub of subscriptions) {
      processed++;
      const uid = String(sub.data.uid || sub.data.userId || '');
      const endpoint = String(sub.data.endpoint || '');
      const p256dh = String(sub.data.p256dh || '');
      const auth = String(sub.data.auth || '');
      if (!uid || !endpoint || !p256dh || !auth) continue;

      const lang: 'my' | 'en' = sub.data.lang === 'en' ? 'en' : 'my';
      const localNow = getLocalDateTimeFromOffset(nowMs, Number(sub.data.utcOffsetMinutes ?? 390));
      let gone = false;

      // 1. Scheduled Daily Reminder Push
      if (
        isDailyPushWindowDue({
          enabled: sub.data.dailyReminderEnabled !== false,
          targetHour: Number(sub.data.dailyReminderHour ?? 21),
          targetMinute: Number(sub.data.dailyReminderMinute ?? 0),
          localNow,
          lastDailyPushDate: sub.data.lastDailyPushDate,
        })
      ) {
        let hasLoggedToday = false;
        if (sub.data.skipIfLoggedToday !== false) {
          const cache = await getUserData(uid);
          if (!cache.transactions) {
            const docs = await firestoreListCollectionAll(env, `users/${uid}/transactions`, 100, 400).catch(() => []);
            cache.transactions = docs.map((d) => d.data);
          }
          hasLoggedToday = cache.transactions.some((tx) => String(tx.date || '').startsWith(localNow.dateStr));
        }

        if (hasLoggedToday) {
          skippedAlreadyLogged++;
          await firestoreSetDoc(env, `pushIndex/${sub.id}`, { lastDailyPushDate: localNow.dateStr }, ['lastDailyPushDate']).catch(() => {});
          await firestoreSetDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`, { lastDailyPushDate: localNow.dateStr }, ['lastDailyPushDate']).catch(() => {});
        } else {
          const res = await sendWebPushMessage(
            env,
            { endpoint, keys: { p256dh, auth } },
            {
              title: lang === 'my' ? 'ငွေစာရင်းသွင်းရန် အချိန်ကျပါပြီ' : 'Time to record transactions!',
              body:
                lang === 'my'
                  ? 'ဒီနေ့ရဲ့ ဝင်ငွေ/ထွက်ငွေတွေကို မှတ်တမ်းတင်လိုက်ပါ။'
                  : 'Record your income/expense for today.',
              url: '/?tab=dashboard',
              actionTab: 'dashboard',
              tag: `ngwe-daily-${localNow.dateStr}`,
            },
            'normal',
          );
          if (res.ok) {
            dailySent++;
            await firestoreSetDoc(env, `pushIndex/${sub.id}`, { lastDailyPushDate: localNow.dateStr }, ['lastDailyPushDate']).catch(() => {});
            await firestoreSetDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`, { lastDailyPushDate: localNow.dateStr }, ['lastDailyPushDate']).catch(() => {});
          } else if (res.gone) {
            gone = true;
            purgedGone++;
            await firestoreDeleteDoc(env, `pushIndex/${sub.id}`).catch(() => {});
            await firestoreDeleteDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`).catch(() => {});
          } else {
            failed++;
          }
        }
      }

      if (gone) continue;

      // 2. Morning Urgent Expiry / Overdue Debt Digest (09:00-12:00 local)
      if (isDigestWindowDue({ localNow, lastAlertDigestDate: sub.data.lastAlertDigestDate })) {
        const cache = await getUserData(uid);
        if (!cache.debts) {
          cache.debts = (await firestoreListCollection(env, `users/${uid}/debts`).catch(() => [])).map((d) => d.data);
        }
        if (!cache.vehicles) {
          cache.vehicles = (await firestoreListCollection(env, `users/${uid}/vehicles`).catch(() => [])).map((d) => d.data);
        }
        if (!cache.maintenance) {
          cache.maintenance = (await firestoreListCollection(env, `users/${uid}/vehicleMaintenance`).catch(() => [])).map((d) => d.data);
        }

        const counts = countUrgentAlertsForPush({
          todayStr: localNow.dateStr,
          debts: cache.debts,
          vehicles: cache.vehicles,
          maintenanceLogs: cache.maintenance,
        });

        if (counts.totalUrgent > 0) {
          const partsMy: string[] = [];
          const partsEn: string[] = [];
          if (counts.urgentDebts > 0) {
            partsMy.push(`အကြွေး ${counts.urgentDebts} ခု`);
            partsEn.push(`${counts.urgentDebts} urgent debt(s)`);
          }
          if (counts.urgentVehicles > 0) {
            partsMy.push(`ယာဉ်သက်တမ်း ${counts.urgentVehicles} ခု`);
            partsEn.push(`${counts.urgentVehicles} vehicle expiry alert(s)`);
          }
          const res = await sendWebPushMessage(
            env,
            { endpoint, keys: { p256dh, auth } },
            {
              title: lang === 'my' ? 'NgweSarYin — အရေးကြီး သတိပေးချက်' : 'NgweSarYin — Urgent Reminders',
              body:
                lang === 'my'
                  ? `${partsMy.join(' နှင့် ')} စစ်ဆေးရန် ရှိနေပါသည်။`
                  : `You have ${partsEn.join(' and ')} to review.`,
              url: '/?open=notifications',
              openNotifications: true,
              badgeCount: counts.totalUrgent,
              tag: `ngwe-digest-${localNow.dateStr}`,
            },
            'high',
          );
          if (res.ok) {
            digestSent++;
            await firestoreSetDoc(env, `pushIndex/${sub.id}`, { lastAlertDigestDate: localNow.dateStr }, ['lastAlertDigestDate']).catch(() => {});
            await firestoreSetDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`, { lastAlertDigestDate: localNow.dateStr }, ['lastAlertDigestDate']).catch(() => {});
          } else if (res.gone) {
            purgedGone++;
            await firestoreDeleteDoc(env, `pushIndex/${sub.id}`).catch(() => {});
            await firestoreDeleteDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`).catch(() => {});
          } else {
            failed++;
          }
        } else {
          await firestoreSetDoc(env, `pushIndex/${sub.id}`, { lastAlertDigestDate: localNow.dateStr }, ['lastAlertDigestDate']).catch(() => {});
          await firestoreSetDoc(env, `users/${uid}/pushSubscriptions/${sub.id}`, { lastAlertDigestDate: localNow.dateStr }, ['lastAlertDigestDate']).catch(() => {});
        }
      }
    }

    return jsonResponse({
      processed,
      dailySent,
      skippedAlreadyLogged,
      digestSent,
      purgedGone,
      failed,
    });
  } catch (err: any) {
    return jsonResponse({ error: 'CRON_RUN_FAILED', message: err?.message || 'Internal error' }, 500);
  }
};
