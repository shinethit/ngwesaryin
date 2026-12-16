import type { ShopPriceAlert } from '../../utils/shopPriceAlerts';
import type { ShopReport } from '../../utils/shopReports';
import type { VisitorDoc } from '../../types';
import { parseExpiryTime } from '../../context/AuthContext';
import type { Lang } from '../../utils/i18n';
import { textOf } from '../../utils/i18nText';

export interface ActivationCode {
  code: string;
  months: number;
  isUsed: boolean;
  usedBy?: string;
  usedEmail?: string;
  usedAt?: string;
  createdAt: string;
  createdBy: string;
  expiresAt?: string;
  expiresAtMs?: number;
}

export interface UserDoc {
  id: string;
  email?: string;
  displayName?: string;
  plan?: 'free' | 'premium';
  premiumExpiresAt?: string;
  premiumActivatedAt?: string;
  premiumMonths?: number;
  premiumCodeUsed?: string;
  accountStatus?: 'active' | 'pending_deletion';
  deletionRequestedAt?: string;
  deletionScheduledFor?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const sortUsersNewestFirst = (users: UserDoc[]): UserDoc[] =>
  [...users].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

export const shopReportTime = (r: { reportedAt: unknown }): number => {
  const v = r.reportedAt as unknown;
  if (!v) return 0;
  if (typeof (v as { toDate?: unknown }).toDate === 'function') {
    try {
      return (v as { toDate: () => Date }).toDate().getTime();
    } catch {
      return 0;
    }
  }
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const t = Date.parse(v);
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof (v as { seconds?: unknown }).seconds === 'number') {
    return (v as { seconds: number }).seconds * 1000;
  }
  return 0;
};

export const sortShopReportsNewestFirst = (reports: ShopReport[]): ShopReport[] =>
  [...reports].sort((a, b) => shopReportTime(b) - shopReportTime(a));

export const formatShopReportDate = (r: ShopReport): string => {
  const t = shopReportTime(r);
  return t ? new Date(t).toLocaleDateString('en-GB') : '—';
};

export const sortShopPriceAlertsNewestFirst = (alerts: ShopPriceAlert[]): ShopPriceAlert[] =>
  [...alerts].sort((a, b) => shopReportTime(b) - shopReportTime(a));

export const formatShopPriceAlertDate = (a: ShopPriceAlert): string => {
  const t = shopReportTime(a);
  return t ? new Date(t).toLocaleDateString('en-GB') : '—';
};

export const computeUserEffectivePlan = (u: UserDoc, nowMs: number = Date.now()): 'free' | 'premium' => {
  if (u.plan !== 'premium') return 'free';
  if (!u.premiumExpiresAt) return 'premium';
  const t = parseExpiryTime(u.premiumExpiresAt);
  if (t === null) return 'premium';
  return t < nowMs ? 'free' : 'premium';
};

const AUDIT_ACTION_LABELS: Record<string, [string, string]> = {
  grant_premium: ['Premium ပေးခြင်း', 'Granted Premium'],
  revoke_code: ['ကုဒ် ရုပ်သိမ်းခြင်း', 'Revoked code'],
  delete_code: ['ကုဒ် ဖျက်ခြင်း', 'Deleted code'],
  delete_account: ['အကောင့် ဖျက်ခြင်း', 'Deleted account'],
  purge_user: ['အသုံးပြုသူ မှတ်တမ်းများ ရှင်းလင်းခြင်း', 'Purged user records'],
  purge_category: ['ကဏ္ဍ မှတ်တမ်းများ ရှင်းလင်းခြင်း', 'Purged category records'],
  generate_codes: ['ကုဒ်များ ထုတ်ပေးခြင်း', 'Generated codes'],
  create_broadcast: ['ကြေညာချက် ဖန်တီးခြင်း', 'Created broadcast'],
  update_broadcast: ['ကြေညာချက် ပြင်ဆင်ခြင်း', 'Updated broadcast'],
  delete_broadcast: ['ကြေညာချက် ဖျက်ခြင်း', 'Deleted broadcast'],
  redeem_activation_code: ['ကုဒ် သုံးခြင်း', 'Redeemed activation code'],
  session_revoked: ['Session ထွက်စေခြင်း', 'Revoked session'],
  sessions_revoked_others: ['အခြား Session များ ထွက်စေခြင်း', 'Revoked other sessions'],
  save_contact_info: ['ဆက်သွယ်ရန် အချက်အလက် ပြင်ဆင်ခြင်း', 'Updated contact info'],
};

export const getAuditActionLabel = (action: string, lang: Lang): string => {
  const pair = AUDIT_ACTION_LABELS[action];
  return pair ? textOf({ my: pair[0], en: pair[1] }, lang) : action;
};

export const findAssignedUserForCode = (
  code: ActivationCode,
  usersList: UserDoc[],
): { email: string; id: string; expiresAt?: string } | null => {
  if (!code.isUsed) return null;

  if (code.usedEmail || code.usedBy) {
    const foundUser = usersList.find(
      (u) =>
        u.id === code.usedBy ||
        (u.email && u.email.toLowerCase() === code.usedEmail?.toLowerCase()),
    );
    return {
      email: code.usedEmail || foundUser?.email || code.usedBy || 'Unknown User',
      id: code.usedBy || foundUser?.id || '',
      expiresAt: foundUser?.premiumExpiresAt,
    };
  }

  const matchedUser = usersList.find((u) => u.premiumCodeUsed === code.code);
  if (matchedUser) {
    return {
      email: matchedUser.email || matchedUser.id,
      id: matchedUser.id,
      expiresAt: matchedUser.premiumExpiresAt,
    };
  }

  return null;
};

export const isActivationCodeExpired = (c: ActivationCode, nowMs: number = Date.now()): boolean =>
  !c.isUsed && !!c.expiresAt && new Date(c.expiresAt).getTime() < nowMs;

export const buildRegisteredUserSet = (usersList: UserDoc[]): Set<string> => {
  const set = new Set<string>();
  usersList.forEach((u) => {
    if (u.id) {
      set.add(u.id);
      set.add(u.id.toLowerCase());
    }
    if (u.email) {
      set.add(u.email.toLowerCase());
    }
  });
  return set;
};

export const isRegisteredMemberVisitor = (v: VisitorDoc, registeredUserSet: Set<string>): boolean => {
  const cleanId = v.id?.replace(/^u_/, '').replace(/^user_/, '');
  const isRegistered =
    registeredUserSet.has(v.id) ||
    registeredUserSet.has(v.id.toLowerCase()) ||
    (Boolean(cleanId) && (registeredUserSet.has(cleanId) || registeredUserSet.has(cleanId.toLowerCase()))) ||
    (Boolean(v.userId) && (registeredUserSet.has(v.userId!) || registeredUserSet.has(v.userId!.toLowerCase()))) ||
    (Boolean(v.userEmail) && registeredUserSet.has(v.userEmail!.toLowerCase()));

  if (isRegistered || v.id?.startsWith('u_') || v.id?.startsWith('user_') || Boolean(v.userId || v.userEmail)) {
    return true;
  }
  return false;
};
