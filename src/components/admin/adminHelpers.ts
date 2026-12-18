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

// Action names, not nominalizations: label economy (no ခြင်း filler).
const AUDIT_ACTION_LABELS: Record<string, [string, string]> = {
  grant_premium: ['Premium ပေး', 'Grant Premium'],
  revoke_code: ['ကုဒ် ရုပ်သိမ်း', 'Revoke code'],
  delete_code: ['ကုဒ် ဖျက်', 'Delete code'],
  delete_account: ['အကောင့် ဖျက်', 'Delete account'],
  purge_user: ['အသုံးပြုသူ မှတ်တမ်း ရှင်း', 'Purge user records'],
  purge_category: ['ကဏ္ဍ မှတ်တမ်း ရှင်း', 'Purge category records'],
  generate_codes: ['ကုဒ် ထုတ်', 'Generate codes'],
  create_broadcast: ['ကြေညာချက် အသစ်', 'Create broadcast'],
  update_broadcast: ['ကြေညာချက် ပြင်', 'Update broadcast'],
  delete_broadcast: ['ကြေညာချက် ဖျက်', 'Delete broadcast'],
  redeem_activation_code: ['ကုဒ် သုံး', 'Redeem code'],
  session_revoked: ['Session ထုတ်', 'Revoke session'],
  sessions_revoked_others: ['အခြား session များ ထုတ်', 'Revoke other sessions'],
  save_contact_info: ['ဆက်သွယ်ရန် အချက်အလက် ပြင်', 'Update contact info'],
  disable_account: ['အကောင့် ပိတ်', 'Disable account'],
  enable_account: ['အကောင့် ပြန်ဖွင့်', 'Enable account'],
  revoke_premium: ['Premium ရုပ်သိမ်း', 'Revoke Premium'],
  sessions_revoked_admin: ['Session အားလုံး ထုတ်', 'Revoke all sessions'],
  grant_admin: ['Admin ပေး', 'Grant admin'],
  revoke_admin: ['Admin ရုပ်သိမ်း', 'Revoke admin'],
  feedback_reply: ['အကြံပြုချက် ပြန်စာ', 'Reply to feedback'],
  export_users: ['အသုံးပြုသူ စာရင်း ထုတ်', 'Export users'],
  auth_login_failed: ['ဝင်ရောက်မှု မအောင်မြင်', 'Login failed'],
  feedback_status: ['အကြံပြုချက် အခြေအနေ ပြောင်း', 'Change feedback status'],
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
