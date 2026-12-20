import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X, Copy, Check, Trash2, Plus, RefreshCw, Key, Megaphone, Users, Search,
  ShieldCheck, Crown, Phone, Send, Save, Eye, Activity, PieChart, FileText,
  ChevronLeft, ChevronRight, AlertTriangle, Smartphone, MessageSquare, Ban, CheckCircle2, LogOut, Shield, BarChart3, Server, Download, Store,
} from 'lucide-react';
import { ShopDuplicateMerge } from './shops/ShopDuplicateMerge';
import { useAuth } from '../context/AuthContext';
import type { Category, ContactInfo } from '../types';
import { generateSecureActivationCode } from '../utils/activationCode';
import { DEFAULT_CONTACT_INFO } from '../lib/contactInfo';
import { sendAdminBroadcastWebPush } from '../lib/pushSubscriptionService';
import {
  apiAdminOverview,
  apiAdminUsers,
  apiAdminUserDetail,
  apiAdminAudit,
  apiAdminCodes,
  apiAdminCreateCodes,
  apiAdminDeleteCode,
  apiAdminBroadcasts,
  apiAdminCreateBroadcast,
  apiAdminUpdateBroadcast,
  apiAdminDeleteBroadcast,
  apiAdminGetContactInfo,
  apiAdminSaveContactInfo,
  apiAdminDisableUser,
  apiAdminEnableUser,
  apiAdminGrantPremium,
  apiAdminRevokePremium,
  apiAdminRevokeSessions,
  apiAdminDeleteUser,
  apiAdminSetAdmin,
  apiAdminFeedback,
  apiAdminReplyFeedback,
  apiAdminSetFeedbackStatus,
  apiAdminAnalytics,
  apiAdminPresence,
  apiAdminUserReports,
  apiAdminSystem,
  apiAdminExportUsersCsv,
  apiIssueStepUp,
  type AdminOverviewStats,
  type AdminUserMeta,
  type AdminUserDetail,
  type AdminAuditEntry,
  type AdminActivationCode,
  type AdminBroadcast,
  type AdminFeedback,
  type AdminAnalytics,
  type AdminPresenceUser,
  type AdminUserReports,
  type AdminReportUser,
  type AdminSystemHealth,
} from '../lib/postgresApiClient';
import { getAuditActionLabel } from './admin/adminHelpers';
import type { Lang } from '../utils/i18n';
import { pick, pickTpl } from '../utils/i18nText';
import { createSyncLatch } from '../utils/dataSafety';

// Phase 2 admin console (dash.ngwesaryin.cc.cd + ?admin=true modal).
// All data comes from the PostgreSQL admin APIs (requireAdmin server-side);
// no Firestore reads. Identity decrypted server-side; no ledger contents.
// Phase 3: user actions, feedback, analytics.

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  categories?: Category[];
  onNavigate?: (tab: string) => void;
  // Full-page mode on the dash.* host (no modal chrome, no close button).
  fullPage?: boolean;
}

type AdminTab = 'overview' | 'users' | 'reports' | 'audit' | 'broadcast' | 'codes' | 'contact' | 'feedback' | 'analytics' | 'system' | 'shops';

// Admin tables keep Latin digits (app numeral policy); th/zh get their locale.
const dateLocale = (lang: Lang): string => (lang === 'th' ? 'th-TH' : lang === 'zh' ? 'zh-CN' : 'en-GB');
const fmtDate = (v: string | null | undefined, lang: Lang): string => {
  if (!v) return '—';
  const t = Date.parse(v);
  return Number.isNaN(t) ? '—' : new Date(t).toLocaleString(dateLocale(lang), { hour12: false });
};
const fmtDay = (v: string | null | undefined, lang: Lang): string => {
  if (!v) return '—';
  const t = Date.parse(v);
  return Number.isNaN(t) ? '—' : new Date(t).toLocaleDateString(dateLocale(lang));
};

// Raw server enums -> user labels. Premium/Free/ADMIN/Passkey stay English:
// app-wide brand tier / familiar technical loanwords (see PremiumModal,
// DevicesCard). Everything else localizes.
const planLabel = (plan: string, lang: Lang): string =>
  plan === 'premium' ? 'Premium' : plan === 'free' ? 'Free' : plan;
const accountStatusLabel = (status: string, lang: Lang): string => {
  switch (status) {
    case 'active': return pick('သုံးနေဆဲ', 'Active', lang);
    case 'disabled': return pick('ပိတ်ထား', 'Disabled', lang);
    case 'pending_deletion': return pick('ဖျက်ရန် စောင့်ဆဲ', 'Pending deletion', lang);
    case 'archived': return pick('မှတ်တမ်းသိမ်း', 'Archived', lang);
    case 'purged': return pick('ရှင်းပြီး', 'Purged', lang);
    default: return status;
  }
};
const auditResultLabel = (result: string, lang: Lang): string => {
  switch (result) {
    case 'success': return pick('အောင်မြင်', 'Success', lang);
    case 'failed': return pick('မအောင်မြင်', 'Failed', lang);
    case 'blocked': return pick('ပိတ်ထား', 'Blocked', lang);
    default: return result;
  }
};
const broadcastTypeLabel = (type: string, lang: Lang): string => {
  switch (type) {
    case 'announcement': return pick('ကြေညာချက်', 'Announcement', lang);
    case 'notice': return pick('အသိပေးချက်', 'Notice', lang);
    case 'note': return pick('မှတ်ချက်', 'Note', lang);
    default: return type;
  }
};
// Mirrors DevicesCard loginMethodLabel, plus provider ids from identities.
const loginMethodLabel = (method: string, lang: Lang): string => {
  switch (method) {
    case 'google':
    case 'google.com': return 'Google';
    case 'passkey': return 'Passkey';
    case 'password': return pick('စကားဝှက်', 'Password', lang);
    case 'firebase':
    case 'firebase_migrated':
    case 'supabase': return pick('အကောင့်', 'Account', lang);
    default: return method;
  }
};
const feedbackStatusLabel = (status: string, lang: Lang): string => {
  switch (status) {
    case 'pending': return pick('စစ်ရန်ကျန်', 'Pending', lang);
    case 'reviewed': return pick('စစ်ပြီး', 'Reviewed', lang);
    case 'in_progress': return pick('ပြင်နေဆဲ', 'In progress', lang);
    case 'fixed': return pick('ပြင်ပြီး', 'Fixed', lang);
    case 'resolved': return pick('ဖြေရှင်းပြီး', 'Resolved', lang);
    default: return status;
  }
};
const feedbackCategoryLabel = (category: string, lang: Lang): string => {
  switch (category) {
    case 'general': return pick('အထွေထွေ', 'General', lang);
    case 'feature_request': return pick('လုပ်ဆောင်ချက် တောင်းဆိုမှု', 'Feature request', lang);
    case 'bug_report': return pick('အမှား အစီရင်ခံမှု', 'Bug report', lang);
    case 'app_review': return pick('အက်ပ် သုံးသပ်ချက်', 'App review', lang);
    default: return category;
  }
};
const langLabel = (code: string): string =>
  ({ my: 'မြန်မာ', en: 'English', th: 'ไทย', zh: '中文' } as Record<string, string>)[code] || code;

const presenceLabel = (presence: string, lang: Lang): string => {
  switch (presence) {
    case 'online': return pick('Online', 'Online', lang);
    case 'away': return pick('ခဏမရှိ', 'Away', lang);
    default: return pick('Offline', 'Offline', lang);
  }
};
// Duration since last seen: ယခုလေးတင် / N မိနစ် ကြာပြီ / နာရီ / ရက်.
const lastSeenText = (secondsAgo: number | null | undefined, lang: Lang): string => {
  if (secondsAgo === null || secondsAgo === undefined) return pick('မဝင်ဖူးသေး', 'Never', lang);
  if (secondsAgo < 120) return pick('ယခုလေးတင်', 'Just now', lang);
  if (secondsAgo < 3600) return pickTpl('{0} မိနစ် ကြာပြီ', '{0} min ago', lang, Math.floor(secondsAgo / 60));
  if (secondsAgo < 86400) return pickTpl('{0} နာရီ ကြာပြီ', '{0} hr ago', lang, Math.floor(secondsAgo / 3600));
  return pickTpl('{0} ရက် ကြာပြီ', '{0} days ago', lang, Math.floor(secondsAgo / 86400));
};
const PresenceDot = ({ presence }: { presence: string }) => (
  <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${presence === 'online' ? 'bg-emerald-500' : presence === 'away' ? 'bg-amber-400' : 'bg-slate-300'}`} />
);

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400';
const labelCls = 'block text-[11px] font-black text-slate-500 mb-1';
const cardCls = 'bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs';
const primaryBtnCls =
  'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold hover:bg-violet-700 disabled:opacity-50 cursor-pointer';
const ghostBtnCls =
  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  lang,
  fullPage = false,
}) => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  }, []);

  // Overview
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [ovLoading, setOvLoading] = useState(false);
  const [ovError, setOvError] = useState<string | null>(null);
  const loadOverview = useCallback(async () => {
    setOvLoading(true);
    setOvError(null);
    try {
      const res = await apiAdminOverview();
      setStats(res.stats);
    } catch (e) {
      setOvError(e instanceof Error ? e.message : String(e));
    } finally {
      setOvLoading(false);
    }
  }, []);

  // Users
  const [users, setUsers] = useState<AdminUserMeta[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [userQuery, setUserQuery] = useState('');
  const [userPlan, setUserPlan] = useState('');
  const [userStatus, setUserStatus] = useState('');
  const [userPresence, setUserPresence] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const res = await apiAdminUsers({
        q: userQuery.trim(), plan: userPlan, status: userStatus, presence: userPresence, page: usersPage, pageSize: 25,
      });
      setUsers(res.users ?? []);
      setUsersTotal(res.total);
    } catch (e) {
      setUsersError(e instanceof Error ? e.message : String(e));
    } finally {
      setUsersLoading(false);
    }
  }, [userQuery, userPlan, userStatus, userPresence, usersPage]);
  const openDetail = useCallback(async (id: string) => {
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      setDetail(await apiAdminUserDetail(id));
    } catch (e) {
      setDetailError(e instanceof Error ? e.message : String(e));
    } finally {
      setDetailLoading(false);
    }
  }, []);

  // Audit
  const [audit, setAudit] = useState<AdminAuditEntry[]>([]);
  const [auditActions, setAuditActions] = useState<string[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [auditAction, setAuditAction] = useState('');
  const [auditAccount, setAuditAccount] = useState('');
  const [auditResult, setAuditResult] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const loadAudit = useCallback(async () => {
    setAuditLoading(true);
    setAuditError(null);
    try {
      const res = await apiAdminAudit({
        action: auditAction, account: auditAccount.trim(), result: auditResult,
        page: auditPage, pageSize: 25,
      });
      setAudit(res.entries ?? []);
      setAuditActions(res.actions ?? []);
      setAuditTotal(res.total);
    } catch (e) {
      setAuditError(e instanceof Error ? e.message : String(e));
    } finally {
      setAuditLoading(false);
    }
  }, [auditAction, auditAccount, auditResult, auditPage]);

  // Broadcast
  const [messages, setMessages] = useState<AdminBroadcast[]>([]);
  const [bcLoading, setBcLoading] = useState(false);
  const [bcError, setBcError] = useState<string | null>(null);
  const [bcForm, setBcForm] = useState({ id: '', title: '', content: '', type: 'announcement', isMarquee: false, isActive: true });
  const [bcPush, setBcPush] = useState(false);
  const [bcBusy, setBcBusy] = useState(false);
  const loadBroadcasts = useCallback(async () => {
    setBcLoading(true);
    setBcError(null);
    try {
      const res = await apiAdminBroadcasts();
      setMessages(res.messages ?? []);
    } catch (e) {
      setBcError(e instanceof Error ? e.message : String(e));
    } finally {
      setBcLoading(false);
    }
  }, []);
  const saveBroadcast = useCallback(async () => {
    if (!bcForm.title.trim() || !bcForm.content.trim()) return;
    setBcBusy(true);
    try {
      const body = {
        title: bcForm.title.trim(), content: bcForm.content.trim(), type: bcForm.type,
        isMarquee: bcForm.isMarquee, isActive: bcForm.isActive,
      };
      let id = bcForm.id;
      if (id) {
        await apiAdminUpdateBroadcast(id, body);
      } else {
        const res = await apiAdminCreateBroadcast(body);
        id = res.id;
      }
      if (bcPush && body.isActive) {
        await sendAdminBroadcastWebPush({ title: body.title, content: body.content, messageId: id }).catch(() => null);
      }
      setBcForm({ id: '', title: '', content: '', type: 'announcement', isMarquee: false, isActive: true });
      setBcPush(false);
      flash(pick('ကြေညာချက် သိမ်းပြီးပါပြီ', 'Broadcast saved', lang));
      await loadBroadcasts();
    } catch (e) {
      setBcError(e instanceof Error ? e.message : String(e));
    } finally {
      setBcBusy(false);
    }
  }, [bcForm, bcPush, flash, lang, loadBroadcasts]);

  // Codes
  const [codes, setCodes] = useState<AdminActivationCode[]>([]);
  const [codesTotal, setCodesTotal] = useState(0);
  const [codesPage, setCodesPage] = useState(1);
  const [codeStatus, setCodeStatus] = useState('all');
  const [codesLoading, setCodesLoading] = useState(false);
  const [codesError, setCodesError] = useState<string | null>(null);
  const [genCount, setGenCount] = useState(5);
  const [genMonths, setGenMonths] = useState(1);
  const [genBusy, setGenBusy] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const loadCodes = useCallback(async () => {
    setCodesLoading(true);
    setCodesError(null);
    try {
      const res = await apiAdminCodes({ status: codeStatus, page: codesPage, pageSize: 25 });
      setCodes(res.codes ?? []);
      setCodesTotal(res.total);
    } catch (e) {
      setCodesError(e instanceof Error ? e.message : String(e));
    } finally {
      setCodesLoading(false);
    }
  }, [codeStatus, codesPage]);
  const generateCodes = useCallback(async () => {
    const count = Math.max(1, Math.min(100, Math.floor(genCount) || 1));
    const months = Math.max(1, Math.min(120, Math.floor(genMonths) || 1));
    setGenBusy(true);
    try {
      const fresh = Array.from({ length: count }, () => generateSecureActivationCode());
      const res = await apiAdminCreateCodes(fresh, months);
      flash(pickTpl('ကုဒ် {0} ခု ထုတ်ပြီးပါပြီ', 'Generated {0} codes', lang, res.created));
      setCodeStatus('available');
      setCodesPage(1);
      await loadCodes();
    } catch (e) {
      setCodesError(e instanceof Error ? e.message : String(e));
    } finally {
      setGenBusy(false);
    }
  }, [genCount, genMonths, flash, lang, loadCodes]);

  // Contact
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [contactLoaded, setContactLoaded] = useState(false);
  const [ctLoading, setCtLoading] = useState(false);
  const [ctError, setCtError] = useState<string | null>(null);
  const [ctBusy, setCtBusy] = useState(false);
  const loadContact = useCallback(async () => {
    setCtLoading(true);
    setCtError(null);
    try {
      const res = await apiAdminGetContactInfo<ContactInfo>();
      if (res.contactInfo) setContact({ ...DEFAULT_CONTACT_INFO, ...res.contactInfo });
      setContactLoaded(true);
    } catch (e) {
      setCtError(e instanceof Error ? e.message : String(e));
    } finally {
      setCtLoading(false);
    }
  }, []);
  const saveContact = useCallback(async () => {
    if (!contactLoaded) return;
    setCtBusy(true);
    try {
      const cleanUsername = (contact.telegramUsername || '').replace(/^@/, '').trim();
      const payload: ContactInfo = {
        ...contact,
        telegramUsername: cleanUsername ? `@${cleanUsername}` : '',
        telegramUrl: cleanUsername ? `https://t.me/${cleanUsername}` : '',
        updatedAt: new Date().toISOString(),
      };
      await apiAdminSaveContactInfo(payload as unknown as Record<string, unknown>);
      setContact(payload);
      flash(pick('ဆက်သွယ်ရန် အချက်အလက် သိမ်းပြီးပါပြီ', 'Contact info saved', lang));
    } catch (e) {
      setCtError(e instanceof Error ? e.message : String(e));
    } finally {
      setCtBusy(false);
    }
  }, [contact, contactLoaded, flash, lang]);


  // Step-up confirm: every Phase 3 mutation re-authenticates first.
  const [pendingAction, setPendingAction] = useState<{
    title: string;
    run: (stepupToken: string) => Promise<void>;
  } | null>(null);
  const [stepUpPassword, setStepUpPassword] = useState('');
  const [stepUpBusy, setStepUpBusy] = useState(false);
  const [stepUpError, setStepUpError] = useState<string | null>(null);
  const [grantMonths, setGrantMonths] = useState(1);
  // [v7.7.76 AM-06] Synchronous latch, not state alone: Enter in
  // the password field calls confirmStepUp while the button is
  // disabled, and a second Enter in the same tick would re-run
  // the pending mutation before stepUpBusy ever re-renders.
  const stepUpLatchRef = useRef(createSyncLatch());
  const confirmStepUp = useCallback(async () => {
    if (!pendingAction || !stepUpPassword) return;
    if (!stepUpLatchRef.current.tryAcquire()) return;
    setStepUpBusy(true);
    setStepUpError(null);
    try {
      const st = await apiIssueStepUp({ password: stepUpPassword });
      await pendingAction.run(st.stepupToken);
      setPendingAction(null);
      setStepUpPassword('');
    } catch (e) {
      setStepUpError(e instanceof Error ? e.message : String(e));
    } finally {
      stepUpLatchRef.current.release();
      setStepUpBusy(false);
    }
  }, [pendingAction, stepUpPassword]);

  // Feedback
  const [feedback, setFeedback] = useState<AdminFeedback[]>([]);
  const [feedbackTotal, setFeedbackTotal] = useState(0);
  const [feedbackPage, setFeedbackPage] = useState(1);
  const [fbQuery, setFbQuery] = useState('');
  const [fbStatus, setFbStatus] = useState('');
  const [fbCategory, setFbCategory] = useState('');
  const [fbLoading, setFbLoading] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);
  const [fbOpenId, setFbOpenId] = useState<string | null>(null);
  const [fbReply, setFbReply] = useState('');
  const loadFeedback = useCallback(async () => {
    setFbLoading(true);
    setFbError(null);
    try {
      const res = await apiAdminFeedback({
        q: fbQuery.trim(), status: fbStatus, category: fbCategory,
        page: feedbackPage, pageSize: 25,
      });
      setFeedback(res.feedback ?? []);
      setFeedbackTotal(res.total);
    } catch (e) {
      setFbError(e instanceof Error ? e.message : String(e));
    } finally {
      setFbLoading(false);
    }
  }, [fbQuery, fbStatus, fbCategory, feedbackPage]);

  // Analytics
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [anLoading, setAnLoading] = useState(false);
  const [anError, setAnError] = useState<string | null>(null);
  const loadAnalytics = useCallback(async () => {
    setAnLoading(true);
    setAnError(null);
    try {
      const res = await apiAdminAnalytics();
      setAnalytics(res.analytics);
    } catch (e) {
      setAnError(e instanceof Error ? e.message : String(e));
    } finally {
      setAnLoading(false);
    }
  }, []);

  // Presence / reports / system (Phase 4)
  const [presenceUsers, setPresenceUsers] = useState<AdminPresenceUser[]>([]);
  const [reports, setReports] = useState<AdminUserReports | null>(null);
  const [rpLoading, setRpLoading] = useState(false);
  const [rpError, setRpError] = useState<string | null>(null);
  const loadReports = useCallback(async () => {
    setRpLoading(true);
    setRpError(null);
    try {
      const res = await apiAdminUserReports();
      setReports(res.reports);
    } catch (e) {
      setRpError(e instanceof Error ? e.message : String(e));
    } finally {
      setRpLoading(false);
    }
  }, []);
  const [system, setSystem] = useState<AdminSystemHealth | null>(null);
  const [sysLoading, setSysLoading] = useState(false);
  const [sysError, setSysError] = useState<string | null>(null);
  const loadSystem = useCallback(async () => {
    setSysLoading(true);
    setSysError(null);
    try {
      const res = await apiAdminSystem();
      setSystem(res.system);
    } catch (e) {
      setSysError(e instanceof Error ? e.message : String(e));
    } finally {
      setSysLoading(false);
    }
  }, []);
  const loadPresence = useCallback(async () => {
    try {
      const res = await apiAdminPresence();
      // [v7.7.75] A shape-less response (expired session) must
      // show an empty card, never crash the whole app on .length.
      setPresenceUsers(res.users ?? []);
      setStats((prev) => (prev ? { ...prev, onlineNow: res.onlineNow, awayNow: res.awayNow } : prev));
    } catch { /* live card stays on last values */ }
  }, []);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    if (activeTab === 'overview') void loadOverview();
    else if (activeTab === 'users') void loadUsers();
    else if (activeTab === 'audit') void loadAudit();
    else if (activeTab === 'broadcast') void loadBroadcasts();
    else if (activeTab === 'codes') void loadCodes();
    else if (activeTab === 'contact') void loadContact();
    else if (activeTab === 'feedback') void loadFeedback();
    else if (activeTab === 'analytics') void loadAnalytics();
    else if (activeTab === 'reports') void loadReports();
    else if (activeTab === 'system') void loadSystem();
  }, [isOpen, isAdmin, activeTab, loadOverview, loadUsers, loadAudit, loadBroadcasts, loadCodes, loadContact, loadFeedback, loadAnalytics, loadReports, loadSystem]);

  // Overview live presence: refresh every 30s while the tab is open.
  useEffect(() => {
    if (!isOpen || !isAdmin || activeTab !== 'overview') return;
    void loadPresence();
    const timer = window.setInterval(() => void loadPresence(), 30_000);
    return () => window.clearInterval(timer);
  }, [isOpen, isAdmin, activeTab, loadPresence]);

  if (!isOpen || !isAdmin) return null;

  const tabs: Array<{ id: AdminTab; icon: React.ReactNode; label: string; badge?: number }> = [
    { id: 'overview', icon: <Activity className="w-4 h-4" />, label: pick('အကျဉ်းချုပ်', 'Overview', lang) },
    { id: 'users', icon: <Users className="w-4 h-4" />, label: pick('အသုံးပြုသူများ', 'Users', lang), badge: stats?.totalUsers },
    { id: 'audit', icon: <FileText className="w-4 h-4" />, label: pick('လုပ်ဆောင်ချက် မှတ်တမ်း', 'Audit log', lang) },
    { id: 'broadcast', icon: <Megaphone className="w-4 h-4" />, label: pick('ကြေညာချက်', 'Broadcast', lang), badge: stats?.broadcastsActive },
    { id: 'codes', icon: <Key className="w-4 h-4" />, label: pick('Premium ကုဒ်များ', 'Premium codes', lang), badge: stats?.codesAvailable },
    { id: 'feedback', icon: <MessageSquare className="w-4 h-4" />, label: pick('အကြံပြုချက်', 'Feedback', lang), badge: stats?.feedbackPending },
    { id: 'contact', icon: <Phone className="w-4 h-4" />, label: pick('ဆက်သွယ်ရန်', 'Contact', lang) },
    { id: 'reports', icon: <BarChart3 className="w-4 h-4" />, label: pick('အစီရင်ခံစာ', 'Reports', lang) },
    { id: 'analytics', icon: <PieChart className="w-4 h-4" />, label: pick('ခွဲခြမ်းစိတ်ဖြာချက်', 'Analytics', lang) },
    { id: 'system', icon: <Server className="w-4 h-4" />, label: pick('စနစ်', 'System', lang) },
    // [v7.7.75] The duplicate public-shop merge tool existed since
    // v7.6.88 but the rewritten panel never mounted it.
    { id: 'shops', icon: <Store className="w-4 h-4" />, label: pick('ဆိုင်များ', 'Shops', lang) },
  ];

  const statCards: Array<{ label: string; value?: number; tab?: AdminTab }> = stats
    ? [
        { label: pick('Online ယခု', 'Online now', lang), value: stats.onlineNow, tab: 'users' },
        { label: pick('ခဏမရှိ', 'Away', lang), value: stats.awayNow, tab: 'users' },
        { label: pick('၃၀ ရက် မဝင်သူ', 'Dormant (30 days)', lang), value: stats.dormant30, tab: 'reports' },
        { label: pick('Premium ကုန်ခါနီး (၃၀ ရက်)', 'Premium expiring (30 days)', lang), value: stats.premiumExpiring30, tab: 'reports' },
        { label: pick('အသုံးပြုသူ စုစုပေါင်း', 'Total users', lang), value: stats.totalUsers, tab: 'users' },
        { label: pick('Premium အသုံးပြုသူ', 'Premium users', lang), value: stats.premiumUsers, tab: 'users' },
        { label: pick('အကောင့်သစ် (၇ ရက်)', 'Signups (7 days)', lang), value: stats.signups7d },
        { label: pick('အကောင့်သစ် (၃၀ ရက်)', 'Signups (30 days)', lang), value: stats.signups30d },
        { label: pick('ဝင်ထားဆဲ session များ', 'Active sessions', lang), value: stats.activeSessions },
        { label: pick('ဝင်ထားဆဲ အသုံးပြုသူ', 'Users with sessions', lang), value: stats.activeSessionUsers },
        { label: pick('ဝင်ကြည့်သူ စုစုပေါင်း', 'Total visitors', lang), value: stats.visitorsTotal },
        { label: pick('ဝင်ကြည့်သူ (၇ ရက်)', 'Visitors (7 days)', lang), value: stats.visitors7d },
        { label: pick('အကြံပြုချက် စုစုပေါင်း', 'Total feedback', lang), value: stats.feedbackTotal },
        { label: pick('စစ်ရန်ကျန် အကြံပြုချက်', 'Pending feedback', lang), value: stats.feedbackPending },
        { label: pick('ဖွင့်ထားဆဲ အမှား', 'Open bugs', lang), value: stats.bugsOpen },
        { label: pick('သုံးနိုင်သော ကုဒ်', 'Available codes', lang), value: stats.codesAvailable, tab: 'codes' },
        { label: pick('ပြသထားဆဲ ကြေညာချက်', 'Active broadcasts', lang), value: stats.broadcastsActive, tab: 'broadcast' },
      ]
    : [];

  const panel = (
    <div className={fullPage ? 'w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6' : 'w-full max-w-5xl mx-auto bg-[#F8FAFC] rounded-3xl shadow-2xl p-3 sm:p-5 max-h-[92dvh] flex flex-col'}>
      <div className="flex items-start justify-between gap-2 sm:gap-4 pb-2 sm:pb-4 border-b border-slate-100 shrink-0">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-600 shrink-0" />
            {pick('Admin စီမံခန့်ခွဲမှု', 'Admin Console', lang)}
          </h2>
          <p className="text-xs font-bold text-slate-500 truncate">{user?.email || ''}</p>
        </div>
        {!fullPage && (
          <button
            type="button"
            onClick={onClose}
            className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors shrink-0 cursor-pointer"
            aria-label={pick('ပိတ်မည်', 'Close', lang)}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {notice && (
        <div className="mt-3 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
          {notice}
        </div>
      )}

      <div className="mt-3 bg-violet-50/60 border border-violet-100 rounded-2xl p-1.5 flex flex-wrap gap-1 shrink-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            data-tab={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
              activeTab === t.id
                ? 'bg-violet-600 text-white shadow-sm shadow-violet-600/20'
                : 'text-slate-600 hover:bg-white'
            }`}
          >
            {t.icon}
            {t.label}
            {typeof t.badge === 'number' && (
              <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none shrink-0 ${activeTab === t.id ? 'bg-white/25 text-white' : 'bg-violet-100 text-violet-700'}`}>
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className={fullPage ? 'pt-3 space-y-4 pr-1' : 'flex-1 overflow-y-auto overflow-x-hidden pt-3 space-y-4 pr-1'}>
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button type="button" onClick={() => void loadOverview()} className={ghostBtnCls}>
                <RefreshCw className="w-4 h-4" />
                {pick('ပြန်ယူမည်', 'Refresh', lang)}
              </button>
            </div>
            <StateBlock lang={lang} loading={ovLoading && !stats} error={ovError} onRetry={() => void loadOverview()} />
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                {statCards.map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    disabled={!card.tab}
                    onClick={() => card.tab && setActiveTab(card.tab)}
                    className={`${cardCls} text-left ${card.tab ? 'hover:border-violet-300 cursor-pointer' : 'cursor-default'}`}
                  >
                    <div className="text-[11px] font-black text-slate-500">{card.label}</div>
                    <div className="text-2xl font-black text-slate-900 mt-1">{(card.value ?? 0).toLocaleString('en-US')}</div>
                  </button>
                ))}
              </div>
            )}
            {presenceUsers.length > 0 && (
              <div className={cardCls}>
                <h3 className="font-black text-slate-800 mb-2">{pick('Online / ခဏမရှိ ယခု', 'Online / away now', lang)}</h3>
                <div className="space-y-1.5">
                  {presenceUsers.map((u) => (
                    <button key={u.id} type="button" onClick={() => void openDetail(u.id)}
                      className="w-full flex items-center gap-2 text-left text-sm py-1 px-2 rounded-lg hover:bg-violet-50/60 cursor-pointer">
                      <PresenceDot presence={u.presence} />
                      <span className="font-black text-slate-800 break-all">{u.displayName || u.email || u.id}</span>
                      <span className="text-xs font-bold text-slate-500 break-all">{u.email}</span>
                      <span className="ml-auto text-xs font-bold text-slate-500 shrink-0">
                        {presenceLabel(u.presence, lang)} · {lastSeenText(u.secondsAgo, lang)}{u.deviceLabel ? ` · ${u.deviceLabel}` : ''}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-3">
            <div className={`${cardCls} grid grid-cols-1 sm:grid-cols-5 gap-3`}>
              <div className="sm:col-span-2">
                <label className={labelCls}>{pick('ရှာဖွေရန် (အီးမေးလ် အပြည့် သို့မဟုတ် account ID)', 'Search (full email or account ID)', lang)}</label>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { setUsersPage(1); void loadUsers(); } }}
                    placeholder="user@example.com"
                  />
                  <button type="button" className={primaryBtnCls} onClick={() => { setUsersPage(1); void loadUsers(); }}>
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>{pick('အဆင့်', 'Plan', lang)}</label>
                <select className={inputCls} value={userPlan} onChange={(e) => { setUserPlan(e.target.value); setUsersPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{pick('အခြေအနေ', 'Status', lang)}</label>
                <select className={inputCls} value={userStatus} onChange={(e) => { setUserStatus(e.target.value); setUsersPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  {['active', 'disabled', 'pending_deletion', 'archived', 'purged'].map((s) => (
                    <option key={s} value={s}>{accountStatusLabel(s, lang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>{pick('Online အခြေအနေ', 'Presence', lang)}</label>
                <select className={inputCls} value={userPresence} onChange={(e) => { setUserPresence(e.target.value); setUsersPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  <option value="online">Online</option>
                  <option value="away">{pick('ခဏမရှိ', 'Away', lang)}</option>
                  <option value="offline">Offline</option>
                  <option value="dormant30">{pick('၃၀ ရက် မဝင်', 'Dormant 30d', lang)}</option>
                </select>
              </div>
            </div>
            <div className={cardCls}>
              <StateBlock lang={lang} loading={usersLoading} error={usersError} empty={!usersLoading && !usersError && users.length === 0} onRetry={() => void loadUsers()} />
              {!usersLoading && !usersError && users.length > 0 && (
                <div className="overflow-hidden">
                  <table className="w-full table-fixed text-sm [overflow-wrap:anywhere]">
                    <thead>
                      <tr className="text-left text-[11px] font-black text-slate-500 border-b border-slate-100">
                        <th className="py-2 pr-3">{pick('အသုံးပြုသူ', 'User', lang)}</th>
                        <th className="py-2 pr-3">{pick('အဆင့်', 'Plan', lang)}</th>
                        <th className="py-2 pr-3">{pick('အခြေအနေ', 'Status', lang)}</th>
                        <th className="py-2 pr-3">{pick('စာရင်းသွင်းရက်', 'Joined', lang)}</th>
                        <th className="py-2 pr-3">{pick('နောက်ဆုံး သုံးစွဲမှု', 'Last active', lang)}</th>
                        <th className="py-2 pr-3">{pick('ဝင်ရောက်နည်း', 'Login methods', lang)}</th>
                        <th className="py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-slate-50 hover:bg-violet-50/40">
                          <td className="py-2 pr-3 max-w-[260px]">
                            <div className="font-black text-slate-800 break-all flex items-center gap-1.5"><PresenceDot presence={u.presence} />{u.displayName || '—'}</div>
                            <div className="text-xs font-bold text-slate-500">{presenceLabel(u.presence, lang)} · {lastSeenText(u.secondsAgo, lang)}</div>
                            <div className="text-xs font-bold text-slate-500 break-all">{u.email || '—'}</div>
                            <div className="font-mono text-[10px] text-slate-400 break-all">{u.id}</div>
                            {u.isAdmin && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-black">ADMIN</span>}
                          </td>
                          <td className="py-2 pr-3">
                            {u.plan === 'premium'
                              ? <span className="inline-flex items-center gap-1 font-bold text-amber-600"><Crown className="w-3.5 h-3.5" />Premium</span>
                              : <span className="font-bold text-slate-500">Free</span>}
                          </td>
                          <td className="py-2 pr-3 font-bold text-slate-600">{accountStatusLabel(u.status, lang)}</td>
                          <td className="py-2 pr-3 whitespace-nowrap">{fmtDay(u.createdAt, lang)}</td>
                          <td className="py-2 pr-3 whitespace-nowrap">{fmtDate(u.lastActiveAt, lang)}</td>
                          <td className="py-2 pr-3 text-xs font-bold text-slate-500">
                            {[...new Set([...u.loginMethods, ...(u.hasPassword ? ['password'] : []), ...(u.hasPasskey ? ['passkey'] : [])].map((m) => loginMethodLabel(m, lang)))].join(', ') || '—'}
                          </td>
                          <td className="py-2 text-right">
                            <button type="button" className={ghostBtnCls} onClick={() => void openDetail(u.id)}>
                              <Eye className="w-4 h-4" />
                              {pick('အသေးစိတ်', 'Detail', lang)}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager lang={lang} page={usersPage} pageSize={25} total={usersTotal} onPage={setUsersPage} />
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-3">
            <div className={`${cardCls} grid grid-cols-1 sm:grid-cols-4 gap-3`}>
              <div>
                <label className={labelCls}>{pick('လုပ်ဆောင်ချက်', 'Action', lang)}</label>
                <select className={inputCls} value={auditAction} onChange={(e) => { setAuditAction(e.target.value); setAuditPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  {auditActions.map((a) => <option key={a} value={a}>{getAuditActionLabel(a, lang)}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{pick('ရှာဖွေရန် (အီးမေးလ် သို့မဟုတ် account ID)', 'Search (email or account ID)', lang)}</label>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={auditAccount}
                    onChange={(e) => setAuditAccount(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { setAuditPage(1); void loadAudit(); } }}
                  />
                  <button type="button" className={primaryBtnCls} onClick={() => { setAuditPage(1); void loadAudit(); }}>
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>{pick('ရလဒ်', 'Result', lang)}</label>
                <select className={inputCls} value={auditResult} onChange={(e) => { setAuditResult(e.target.value); setAuditPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  {['success', 'failed', 'blocked'].map((r) => (
                    <option key={r} value={r}>{auditResultLabel(r, lang)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className={cardCls}>
              <StateBlock lang={lang} loading={auditLoading} error={auditError} empty={!auditLoading && !auditError && audit.length === 0} onRetry={() => void loadAudit()} />
              {!auditLoading && !auditError && audit.length > 0 && (
                <div className="overflow-hidden">
                  <table className="w-full table-fixed text-sm [overflow-wrap:anywhere]">
                    <thead>
                      <tr className="text-left text-[11px] font-black text-slate-500 border-b border-slate-100">
                        <th className="py-2 pr-3">{pick('အချိန်', 'Time', lang)}</th>
                        <th className="py-2 pr-3">{pick('လုပ်ဆောင်ချက်', 'Action', lang)}</th>
                        <th className="py-2 pr-3">{pick('ပြုလုပ်သူ', 'Actor', lang)}</th>
                        <th className="py-2 pr-3">{pick('ပစ်မှတ်', 'Target', lang)}</th>
                        <th className="py-2 pr-3">{pick('အသေးစိတ်', 'Detail', lang)}</th>
                        <th className="py-2">{pick('ရလဒ်', 'Result', lang)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {audit.map((a) => (
                        <tr key={a.id} className="border-b border-slate-50">
                          <td className="py-2 pr-3 whitespace-nowrap text-xs">{fmtDate(a.createdAt, lang)}</td>
                          <td className="py-2 pr-3 font-bold text-slate-700">{getAuditActionLabel(a.action, lang)}</td>
                          <td className="py-2 pr-3"><IdentityCell name={a.actorName} email={a.actorEmail} id={a.actorId} /></td>
                          <td className="py-2 pr-3"><IdentityCell name={a.targetName} email={a.targetEmail} id={a.targetId} /></td>
                          <td className="py-2 pr-3 text-xs text-slate-500 break-words max-w-[220px]">{a.detail || '—'}</td>
                          <td className="py-2">
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${a.result === 'success' ? 'bg-emerald-100 text-emerald-700' : a.result === 'blocked' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                              {auditResultLabel(a.result, lang)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager lang={lang} page={auditPage} pageSize={25} total={auditTotal} onPage={setAuditPage} />
            </div>
          </div>
        )}

        {activeTab === 'broadcast' && (
          <div className="space-y-3">
            <div className={`${cardCls} space-y-3`}>
              <h3 className="font-black text-slate-800">
                {bcForm.id ? pick('ကြေညာချက် ပြင်ရန်', 'Edit broadcast', lang) : pick('ကြေညာချက် အသစ်', 'New broadcast', lang)}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>{pick('ခေါင်းစဉ်', 'Title', lang)}</label>
                  <input className={inputCls} value={bcForm.title} onChange={(e) => setBcForm({ ...bcForm, title: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>{pick('အမျိုးအစား', 'Type', lang)}</label>
                  <select className={inputCls} value={bcForm.type} onChange={(e) => setBcForm({ ...bcForm, type: e.target.value })}>
                    {['announcement', 'notice', 'note'].map((ty) => (
                      <option key={ty} value={ty}>{broadcastTypeLabel(ty, lang)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>{pick('အကြောင်းအရာ', 'Content', lang)}</label>
                <textarea className={inputCls} rows={3} value={bcForm.content} onChange={(e) => setBcForm({ ...bcForm, content: e.target.value })} />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={bcForm.isActive} onChange={(e) => setBcForm({ ...bcForm, isActive: e.target.checked })} />
                  {pick('ပြသရန်', 'Show', lang)}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={bcForm.isMarquee} onChange={(e) => setBcForm({ ...bcForm, isMarquee: e.target.checked })} />
                  {pick('စာတန်းပြေး', 'Marquee', lang)}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={bcPush} onChange={(e) => setBcPush(e.target.checked)} />
                  {pick('Web Push ပို့မည်', 'Send Web Push', lang)}
                </label>
                <div className="ml-auto flex gap-2">
                  {bcForm.id && (
                    <button
                      type="button"
                      className={ghostBtnCls}
                      onClick={() => setBcForm({ id: '', title: '', content: '', type: 'announcement', isMarquee: false, isActive: true })}
                    >
                      {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
                    </button>
                  )}
                  <button type="button" className={primaryBtnCls} disabled={bcBusy || !bcForm.title.trim() || !bcForm.content.trim()} onClick={() => void saveBroadcast()}>
                    <Send className="w-4 h-4" />
                    {pick('သိမ်းမည်', 'Save', lang)}
                  </button>
                </div>
              </div>
            </div>
            <div className={cardCls}>
              <StateBlock lang={lang} loading={bcLoading} error={bcError} empty={!bcLoading && !bcError && messages.length === 0} onRetry={() => void loadBroadcasts()} />
              <div className="space-y-2">
                {messages.map((m) => (
                  <div key={m.id} className="flex items-start gap-3 border border-slate-100 rounded-xl p-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-black text-slate-800 break-words">
                        {m.title}
                        <span className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-black ${m.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {m.isActive ? pick('ပြသထားဆဲ', 'Active', lang) : pick('ဖျောက်ထား', 'Hidden', lang)}
                        </span>
                        {m.isMarquee && <span className="ml-1 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[11px] font-black">{pick('စာတန်းပြေး', 'Marquee', lang)}</span>}
                      </div>
                      <p className="text-sm text-slate-600 break-words mt-0.5">{m.content}</p>
                      <p className="text-xs font-bold text-slate-400 mt-1">{broadcastTypeLabel(m.type, lang)} · {fmtDate(m.createdAt, lang)}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        className={ghostBtnCls}
                        onClick={() => setBcForm({ id: m.id, title: m.title, content: m.content, type: m.type, isMarquee: m.isMarquee, isActive: m.isActive })}
                      >
                        {pick('ပြင်မည်', 'Edit', lang)}
                      </button>
                      <button
                        type="button"
                        className={ghostBtnCls}
                        aria-label={pick('ကြေညာချက် ဖျက်မည်', 'Delete broadcast', lang)}
                        onClick={() => {
                          if (!window.confirm(pick('ဒီကြေညာချက် ဖျက်မလား?', 'Delete this broadcast?', lang))) return;
                          void apiAdminDeleteBroadcast(m.id)
                            .then(() => loadBroadcasts())
                            .catch((e) => setBcError(e instanceof Error ? e.message : String(e)));
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'codes' && (
          <div className="space-y-3">
            <div className={`${cardCls} flex flex-wrap items-end gap-3`}>
              <div>
                <label className={labelCls}>{pick('အရေအတွက်', 'Count', lang)}</label>
                <input type="number" min={1} max={100} className={`${inputCls} w-24`} value={genCount} onChange={(e) => setGenCount(Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{pick('ကြာချိန် (လ)', 'Duration (months)', lang)}</label>
                <input type="number" min={1} max={120} className={`${inputCls} w-24`} value={genMonths} onChange={(e) => setGenMonths(Number(e.target.value))} />
              </div>
              <button type="button" className={primaryBtnCls} disabled={genBusy} onClick={() => void generateCodes()}>
                <Plus className="w-4 h-4" />
                {pick('ကုဒ် ထုတ်မည်', 'Generate codes', lang)}
              </button>
              <div className="ml-auto">
                <label className={labelCls}>{pick('အခြေအနေ', 'Status', lang)}</label>
                <select className={inputCls} value={codeStatus} onChange={(e) => { setCodeStatus(e.target.value); setCodesPage(1); }}>
                  <option value="all">{pick('အားလုံး', 'All', lang)}</option>
                  <option value="available">{pick('သုံးနိုင်', 'Available', lang)}</option>
                  <option value="used">{pick('သုံးပြီးသား', 'Used', lang)}</option>
                  <option value="expired">{pick('သက်တမ်းကုန်', 'Expired', lang)}</option>
                </select>
              </div>
            </div>
            <div className={cardCls}>
              <StateBlock lang={lang} loading={codesLoading} error={codesError} empty={!codesLoading && !codesError && codes.length === 0} onRetry={() => void loadCodes()} />
              {!codesLoading && !codesError && codes.length > 0 && (
                <div className="overflow-hidden">
                  <table className="w-full table-fixed text-sm [overflow-wrap:anywhere]">
                    <thead>
                      <tr className="text-left text-[11px] font-black text-slate-500 border-b border-slate-100">
                        <th className="py-2 pr-3">{pick('ကုဒ်', 'Code', lang)}</th>
                        <th className="py-2 pr-3">{pick('လ', 'Months', lang)}</th>
                        <th className="py-2 pr-3">{pick('အခြေအနေ', 'Status', lang)}</th>
                        <th className="py-2 pr-3">{pick('သုံးသူ', 'Used by', lang)}</th>
                        <th className="py-2 pr-3">{pick('သက်တမ်းကုန်ရက်', 'Expires', lang)}</th>
                        <th className="py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {codes.map((code) => {
                        const expired = !code.isUsed && !!code.expiresAt && Date.parse(code.expiresAt) < Date.now();
                        return (
                          <tr key={code.code} className="border-b border-slate-50">
                            <td className="py-2 pr-3 font-mono font-black text-slate-800 whitespace-nowrap">{code.code}</td>
                            <td className="py-2 pr-3">{code.months}</td>
                            <td className="py-2 pr-3">
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${code.isUsed ? 'bg-slate-100 text-slate-500' : expired ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {code.isUsed ? pick('သုံးပြီးသား', 'Used', lang) : expired ? pick('သက်တမ်းကုန်', 'Expired', lang) : pick('သုံးနိုင်', 'Available', lang)}
                              </span>
                            </td>
                            <td className="py-2 pr-3"><IdentityCell name={code.usedByName} email={code.usedByEmail} id={code.usedBy} /></td>
                            <td className="py-2 pr-3 whitespace-nowrap">{fmtDay(code.expiresAt, lang)}</td>
                            <td className="py-2">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  className={ghostBtnCls}
                                  aria-label={pick('ကုဒ် ကူးယူမည်', 'Copy code', lang)}
                                  onClick={() => {
                                    void navigator.clipboard?.writeText(code.code).catch(() => null);
                                    setCopiedCode(code.code);
                                    window.setTimeout(() => setCopiedCode(null), 1500);
                                  }}
                                >
                                  {copiedCode === code.code ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                </button>
                                {!code.isUsed && (
                                  <button
                                    type="button"
                                    className={ghostBtnCls}
                                    aria-label={pick('ကုဒ် ဖျက်မည်', 'Delete code', lang)}
                                    onClick={() => {
                                      if (!window.confirm(pick('ဒီကုဒ် ဖျက်မလား?', 'Delete this code?', lang))) return;
                                      void apiAdminDeleteCode(code.code)
                                        .then(() => loadCodes())
                                        .catch((e) => setCodesError(e instanceof Error ? e.message : String(e)));
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-500" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <Pager lang={lang} page={codesPage} pageSize={25} total={codesTotal} onPage={setCodesPage} />
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className={`${cardCls} space-y-3`}>
            <StateBlock lang={lang} loading={ctLoading && !contactLoaded} error={ctError} onRetry={() => void loadContact()} />
            {contactLoaded && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {([
                    ['telegramUsername', pick('Telegram အမည်', 'Telegram username', lang)],
                    ['phone', pick('ဖုန်း', 'Phone', lang)],
                    ['viberPhone', 'Viber'],
                    ['kpayPhone', pick('KPay ဖုန်း', 'KPay phone', lang)],
                    ['kpayName', pick('KPay အမည်', 'KPay name', lang)],
                    ['wavePhone', pick('Wave ဖုန်း', 'Wave phone', lang)],
                    ['waveName', pick('Wave အမည်', 'Wave name', lang)],
                  ] as Array<[keyof ContactInfo, string]>).map(([field, label]) => (
                    <div key={field}>
                      <label className={labelCls}>{label}</label>
                      <input
                        className={inputCls}
                        value={String(contact[field] || '')}
                        onChange={(e) => setContact({ ...contact, [field]: e.target.value })}
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className={labelCls}>{pick('မှတ်ချက် (မြန်မာ)', 'Note (Myanmar)', lang)}</label>
                  <textarea className={inputCls} rows={2} value={contact.contactNoteMy || ''} onChange={(e) => setContact({ ...contact, contactNoteMy: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>{pick('မှတ်ချက် (English)', 'Note (English)', lang)}</label>
                  <textarea className={inputCls} rows={2} value={contact.contactNoteEn || ''} onChange={(e) => setContact({ ...contact, contactNoteEn: e.target.value })} />
                </div>
                <div className="flex justify-end">
                  <button type="button" className={primaryBtnCls} disabled={ctBusy} onClick={() => void saveContact()}>
                    <Save className="w-4 h-4" />
                    {pick('သိမ်းမည်', 'Save', lang)}
                  </button>
                </div>
              </>
            )}
          </div>
        )}


        {activeTab === 'feedback' && (
          <div className="space-y-3">
            <div className={`${cardCls} grid grid-cols-1 sm:grid-cols-4 gap-3`}>
              <div className="sm:col-span-2">
                <label className={labelCls}>{pick('ရှာဖွေရန်', 'Search', lang)}</label>
                <div className="flex gap-2">
                  <input className={inputCls} value={fbQuery}
                    onChange={(e) => setFbQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { setFeedbackPage(1); void loadFeedback(); } }} />
                  <button type="button" className={primaryBtnCls} onClick={() => { setFeedbackPage(1); void loadFeedback(); }}>
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>{pick('အခြေအနေ', 'Status', lang)}</label>
                <select className={inputCls} value={fbStatus} onChange={(e) => { setFbStatus(e.target.value); setFeedbackPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  {['pending', 'reviewed', 'in_progress', 'fixed', 'resolved'].map((s) => (
                    <option key={s} value={s}>{feedbackStatusLabel(s, lang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>{pick('အမျိုးအစား', 'Category', lang)}</label>
                <select className={inputCls} value={fbCategory} onChange={(e) => { setFbCategory(e.target.value); setFeedbackPage(1); }}>
                  <option value="">{pick('အားလုံး', 'All', lang)}</option>
                  {['general', 'feature_request', 'bug_report', 'app_review'].map((s) => (
                    <option key={s} value={s}>{feedbackCategoryLabel(s, lang)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className={cardCls}>
              <StateBlock lang={lang} loading={fbLoading} error={fbError} empty={!fbLoading && !fbError && feedback.length === 0} onRetry={() => void loadFeedback()} />
              <div className="space-y-2">
                {feedback.map((f) => (
                  <div key={f.id} className="border border-slate-100 rounded-xl p-3">
                    <button type="button" className="w-full text-left cursor-pointer"
                      onClick={() => { setFbOpenId(fbOpenId === f.id ? null : f.id); setFbReply(f.adminReply || ''); }}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black text-slate-800">{f.userName || '—'}</span>
                        <span className="text-xs font-bold text-slate-500 break-all">{f.userEmail}</span>
                        <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[11px] font-black">{feedbackCategoryLabel(f.category, lang)}</span>
                        {f.severity && (
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${f.severity === 'critical' ? 'bg-rose-100 text-rose-700' : f.severity === 'major' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                            {f.severity}
                          </span>
                        )}
                        {(f.dupeCount || 0) > 1 && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-black">×{f.dupeCount}</span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${f.status === 'pending' ? 'bg-amber-100 text-amber-700' : f.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {feedbackStatusLabel(f.status, lang)}
                        </span>
                        <span className="text-xs font-bold text-amber-500">{'★'.repeat(Math.max(0, Math.min(5, f.rating)))}</span>
                        <span className="ml-auto text-xs text-slate-400">{fmtDate(f.createdAt, lang)}</span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1 break-words">{f.comment}</p>
                    </button>
                    {fbOpenId === f.id && (
                      <div className="mt-3 space-y-2">
                        {f.adminReply && (
                          <div className="bg-violet-50 border border-violet-100 rounded-xl p-3 text-sm">
                            <div className="text-[11px] font-black text-violet-600">{pick('ပြန်စာ', 'Reply', lang)} · {fmtDate(f.adminRepliedAt, lang)}</div>
                            <p className="break-words">{f.adminReply}</p>
                          </div>
                        )}
                        {f.context && (
                          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs space-y-1.5">
                            <div className="font-bold text-slate-700">
                              {String(f.context.version || '')} · {String(f.context.screen || '')} · {String(f.context.device || '')}/{String(f.context.os || '')}/{String(f.context.browser || '')} · {String(f.context.trigger || '')}
                            </div>
                            {Array.isArray(f.context.breadcrumbs) && f.context.breadcrumbs.length > 0 && (
                              <div className="text-slate-500 break-words">
                                {f.context.breadcrumbs.map((b: any) => `${b.type}:${b.label}`).join(' → ')}
                              </div>
                            )}
                            {Array.isArray(f.context.errors) && f.context.errors.map((e: any, i: number) => (
                              <pre key={i} className="whitespace-pre-wrap break-words text-rose-700 bg-rose-50 rounded-lg p-2 max-h-40 overflow-y-auto">{String(e.message || '')}{e.stack ? `\n${String(e.stack)}` : ''}</pre>
                            ))}
                            {f.hasScreenshot && (
                              <button type="button" className={ghostBtnCls}
                                onClick={async () => {
                                  const { apiAdminFeedbackScreenshot } = await import('../lib/postgresApiClient');
                                  const url = await apiAdminFeedbackScreenshot(f.id);
                                  window.open(url, '_blank');
                                }}>
                                {pick('Screenshot ကြည့်မည်', 'View screenshot', lang)}
                              </button>
                            )}
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {['critical', 'major', 'minor'].map((sev) => (
                                <button key={sev} type="button"
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-black cursor-pointer ${f.severity === sev ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}
                                  onClick={() => setPendingAction({
                                    title: `severity: ${sev}`,
                                    run: async (token) => {
                                      await apiAdminSetFeedbackStatus(f.id, token, f.status, sev);
                                      await loadFeedback();
                                    },
                                  })}>
                                  {sev}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <textarea className={inputCls} rows={3} value={fbReply}
                          placeholder={pick('ပြန်စာ ရေးရန်', 'Write a reply', lang)}
                          onChange={(e) => setFbReply(e.target.value)} />
                        <div className="flex flex-wrap gap-2">
                          <button type="button" className={primaryBtnCls} disabled={!fbReply.trim()}
                            onClick={() => setPendingAction({
                              title: pick('ပြန်စာ ပို့မည်', 'Send reply', lang),
                              run: async (token) => {
                                await apiAdminReplyFeedback(f.id, token, fbReply.trim());
                                flash(pick('ပြန်စာ ပို့ပြီးပါပြီ', 'Reply sent', lang));
                                await loadFeedback();
                              },
                            })}>
                            <Send className="w-4 h-4" />{pick('ပြန်စာ ပို့မည်', 'Send reply', lang)}
                          </button>
                          {['pending', 'reviewed', 'in_progress', 'fixed', 'resolved'].filter((s) => s !== f.status).map((s) => (
                            <button key={s} type="button" className={ghostBtnCls}
                              onClick={() => setPendingAction({
                                title: feedbackStatusLabel(s, lang),
                                run: async (token) => {
                                  await apiAdminSetFeedbackStatus(f.id, token, s);
                                  flash(pick('အခြေအနေ ပြောင်းပြီးပါပြီ', 'Status updated', lang));
                                  await loadFeedback();
                                },
                              })}>
                              {feedbackStatusLabel(s, lang)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Pager lang={lang} page={feedbackPage} pageSize={25} total={feedbackTotal} onPage={setFeedbackPage} />
            </div>
          </div>
        )}


        {activeTab === 'reports' && (
          <div className="space-y-3">
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={primaryBtnCls}
                onClick={() => setPendingAction({
                  title: pick('အသုံးပြုသူ စာရင်း CSV ထုတ်မည်', 'Export users CSV', lang),
                  run: async (token) => {
                    const blob = await apiAdminExportUsersCsv(token);
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'ngwesaryin-users.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                    flash(pick('CSV ထုတ်ပြီးပါပြီ', 'CSV exported', lang));
                  },
                })}>
                <Download className="w-4 h-4" />{pick('CSV ထုတ်မည်', 'Export CSV', lang)}
              </button>
              <button type="button" onClick={() => void loadReports()} className={ghostBtnCls}>
                <RefreshCw className="w-4 h-4" />{pick('ပြန်ယူမည်', 'Refresh', lang)}
              </button>
            </div>
            <StateBlock lang={lang} loading={rpLoading && !reports} error={rpError} onRetry={() => void loadReports()} />
            {reports && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: pick('၃၀ ရက် မဝင်သူ', 'Dormant (30 days)', lang), value: reports.dormantCount },
                    { label: pick('Premium ကုန်ခါနီး (၇ ရက်)', 'Premium expiring (7 days)', lang), value: reports.expiring7.length },
                    { label: pick('စွန့်ခွာနိုင်ခြေ', 'Churn risk', lang), value: reports.churnRisk.length },
                    { label: pick('ဝင်ရောက်မှု မအောင်မြင် (၇ ရက်)', 'Login failures (7 days)', lang), value: reports.loginFailures7d },
                  ].map((card) => (
                    <div key={card.label} className={cardCls}>
                      <div className="text-[11px] font-black text-slate-500">{card.label}</div>
                      <div className="text-2xl font-black text-slate-900 mt-1">{card.value.toLocaleString('en-US')}</div>
                    </div>
                  ))}
                </div>
                <div className={cardCls}>
                  <h3 className="font-black text-slate-800 mb-2">{pick('ဧည့်သည် → အကောင့် ပြောင်းနှုန်း', 'Guest to account conversion', lang)}</h3>
                  <p className="text-sm font-bold text-slate-600">
                    {pickTpl('ဧည့်သည် {0} · အကောင့် {1} · ပြောင်းနှုန်း {2}%', 'Guests {0} · Accounts {1} · Conversion {2}%', lang, reports.guestConversion.guests, reports.guestConversion.members, reports.guestConversion.pct)}
                  </p>
                </div>
                {[
                  { title: pick('၃၀ ရက် မဝင်သူများ', 'Dormant users', lang), rows: reports.dormant, extra: (u: AdminReportUser) => lastSeenText(u.secondsAgo, lang) },
                  { title: pick('Premium ကုန်ခါနီး (၃၀ ရက်)', 'Premium expiring (30 days)', lang), rows: reports.expiring30, extra: (u: AdminReportUser) => fmtDay(u.premiumExpiresAt, lang) },
                  { title: pick('စွန့်ခွာနိုင်ခြေ ရှိသူများ', 'Churn risk', lang), rows: reports.churnRisk, extra: (u: AdminReportUser) => `${fmtDay(u.premiumExpiresAt, lang)} · ${lastSeenText(u.secondsAgo, lang)}` },
                  { title: pick('အသုံးအများဆုံး', 'Most active', lang), rows: reports.mostActive, extra: (u: AdminReportUser) => pickTpl('မှတ်တမ်း {0}', '{0} transactions', lang, (u.txCount ?? 0).toLocaleString('en-US')) },
                ].map((group) => (
                  <div key={group.title} className={cardCls}>
                    <h3 className="font-black text-slate-800 mb-2">{group.title}</h3>
                    {group.rows.length === 0 && <p className="text-sm font-bold text-slate-400">{pick('မှတ်တမ်း မရှိ', 'No records', lang)}</p>}
                    <div className="space-y-1">
                      {group.rows.map((u) => (
                        <button key={u.id} type="button" onClick={() => void openDetail(u.id)}
                          className="w-full flex items-center gap-2 text-left text-sm py-1 px-2 rounded-lg hover:bg-violet-50/60 cursor-pointer">
                          <PresenceDot presence={u.presence} />
                          <span className="font-black text-slate-800 break-all">{u.displayName || u.email || u.id}</span>
                          <span className="text-xs font-bold text-slate-500 break-all">{u.email}</span>
                          <span className="text-xs font-bold text-slate-400">{planLabel(u.plan, lang)}</span>
                          <span className="ml-auto text-xs font-bold text-slate-500 shrink-0">{group.extra(u)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <div className={cardCls}>
                  <h3 className="font-black text-slate-800 mb-2">{pick('ဝင်ရောက်မှု မအောင်မြင် (၇ ရက်)', 'Login failures (7 days)', lang)}</h3>
                  {reports.loginFailureRecent.length === 0 && <p className="text-sm font-bold text-slate-400">{pick('မှတ်တမ်း မရှိ', 'No records', lang)}</p>}
                  <div className="space-y-1.5">
                    {reports.loginFailureRecent.map((f) => (
                      <div key={f.id} className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-black text-slate-800 break-all">{f.actorName || f.actorEmail || f.actorId || '—'}</span>
                        <span className="text-xs font-bold text-slate-500 break-all">{f.actorEmail}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${f.result === 'blocked' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>{auditResultLabel(f.result, lang)}</span>
                        <span className="ml-auto text-xs text-slate-400">{fmtDate(f.createdAt, lang)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button type="button" onClick={() => void loadSystem()} className={ghostBtnCls}>
                <RefreshCw className="w-4 h-4" />{pick('ပြန်ယူမည်', 'Refresh', lang)}
              </button>
            </div>
            <StateBlock lang={lang} loading={sysLoading && !system} error={sysError} onRetry={() => void loadSystem()} />
            {system && (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                {[
                  { label: pick('Database အရွယ်', 'Database size', lang), value: `${(system.dbSizeBytes / 1048576).toFixed(1)} MB` },
                  { label: 'Redis', value: system.redisOk ? pick('ကောင်း', 'OK', lang) : pick('မရ', 'Down', lang) },
                  { label: pick('API လည်ပတ်ချိန်', 'API uptime', lang), value: pickTpl('{0} နာရီ', '{0} hr', lang, Math.floor(system.apiUptimeSeconds / 3600)) },
                  { label: pick('အမှား မှတ်တမ်း (၂၄ နာရီ)', 'Audit failures (24 hr)', lang), value: system.auditFailures24h },
                  { label: pick('အသုံးပြုသူ', 'Accounts', lang), value: system.accounts },
                  { label: pick('မှတ်တမ်း', 'Journal entries', lang), value: system.txEntries },
                  { label: pick('ပိုက်ဆံအိတ်', 'Wallets', lang), value: system.wallets },
                  { label: pick('အကြံပြုချက်', 'Feedback', lang), value: system.feedbacks },
                  { label: pick('ဝင်ကြည့်သူ', 'Visitors', lang), value: system.visitors },
                  { label: pick('လုပ်ဆောင်ချက် မှတ်တမ်း', 'Audit logs', lang), value: system.auditLogs },
                  { label: pick('ကုဒ် သုံးပြီး / စုစုပေါင်း', 'Codes used / total', lang), value: `${system.codesUsed} / ${system.codesTotal}` },
                  { label: 'Push subscription', value: system.pushSubscriptions },
                  { label: pick('ပြသထားဆဲ ကြေညာချက်', 'Active broadcasts', lang), value: system.broadcastsActive },
                ].map((card) => (
                  <div key={card.label} className={cardCls}>
                    <div className="text-[11px] font-black text-slate-500">{card.label}</div>
                    <div className="text-2xl font-black text-slate-900 mt-1">{typeof card.value === 'number' ? card.value.toLocaleString('en-US') : card.value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'shops' && (
          <div className="space-y-3" data-admin-shops-tab>
            <ShopDuplicateMerge lang={lang} />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button type="button" onClick={() => void loadAnalytics()} className={ghostBtnCls}>
                <RefreshCw className="w-4 h-4" />{pick('ပြန်ယူမည်', 'Refresh', lang)}
              </button>
            </div>
            <StateBlock lang={lang} loading={anLoading && !analytics} error={anError} onRetry={() => void loadAnalytics()} />
            {analytics && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: pick('နေ့စဉ် သုံးသူ (DAU)', 'Daily active (DAU)', lang), value: analytics.dau },
                    { label: pick('အပတ်စဉ် သုံးသူ (WAU)', 'Weekly active (WAU)', lang), value: analytics.wau },
                    { label: pick('လစဉ် သုံးသူ (MAU)', 'Monthly active (MAU)', lang), value: analytics.mau },
                    { label: pick('Premium ပြောင်းနှုန်း', 'Premium conversion', lang), value: `${analytics.premiumConversionPct}%` },
                  ].map((card) => (
                    <div key={card.label} className={cardCls}>
                      <div className="text-[11px] font-black text-slate-500">{card.label}</div>
                      <div className="text-2xl font-black text-slate-900 mt-1">{typeof card.value === 'number' ? card.value.toLocaleString('en-US') : card.value}</div>
                    </div>
                  ))}
                </div>
                <div className={cardCls}>
                  <h3 className="font-black text-slate-800 mb-3">{pick('အကောင့်သစ် (၃၀ ရက်)', 'Signups (30 days)', lang)}</h3>
                  <div className="flex items-end gap-1 h-28">
                    {analytics.signups30d.map((d) => {
                      const max = Math.max(1, ...analytics.signups30d.map((x) => x.count));
                      return (
                        <div key={d.day} className="flex-1 flex flex-col items-center gap-1" title={`${d.day}: ${d.count}`}>
                          <span className="text-[10px] font-bold text-slate-500">{d.count || ''}</span>
                          <div className="w-full rounded-t bg-violet-500" style={{ height: `${Math.max(3, (d.count / max) * 80)}px` }} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                    <span>{analytics.signups30d[0]?.day}</span>
                    <span>{analytics.signups30d[analytics.signups30d.length - 1]?.day}</span>
                  </div>
                </div>
                <div className={cardCls}>
                  <h3 className="font-black text-slate-800 mb-3">{pick('နေ့စဉ် သုံးသူ (၃၀ ရက်)', 'Daily active trend (30 days)', lang)}</h3>
                  <div className="flex items-end gap-1 h-28">
                    {analytics.dauTrend30.map((d) => {
                      const max = Math.max(1, ...analytics.dauTrend30.map((x) => x.count));
                      return (
                        <div key={d.day} className="flex-1 flex flex-col items-center gap-1" title={`${d.day}: ${d.count}`}>
                          <span className="text-[10px] font-bold text-slate-500">{d.count || ''}</span>
                          <div className="w-full rounded-t bg-emerald-500" style={{ height: `${Math.max(3, (d.count / max) * 80)}px` }} />
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className={cardCls}>
                    <h3 className="font-black text-slate-800 mb-3">{pick('အသုံးအများဆုံး နာရီ (မြန်မာချိန်)', 'Peak hours (Yangon)', lang)}</h3>
                    <div className="flex items-end gap-0.5 h-24">
                      {Array.from({ length: 24 }, (_, h) => {
                        const row = analytics.peakHour.find((r) => r.hour === h);
                        const max = Math.max(1, ...analytics.peakHour.map((r) => r.count));
                        return (
                          <div key={h} className="flex-1 flex flex-col items-center gap-1" title={`${h}:00 — ${row?.count || 0}`}>
                            <div className="w-full rounded-t bg-violet-400" style={{ height: `${Math.max(2, ((row?.count || 0) / max) * 72)}px` }} />
                            <span className="text-[9px] font-bold text-slate-400">{h % 6 === 0 ? h : ''}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className={cardCls}>
                    <h3 className="font-black text-slate-800 mb-3">{pick('အကြံပြုချက် အမှတ်', 'Feedback rating', lang)}</h3>
                    <div className="text-2xl font-black text-slate-900">{analytics.feedbackAvgRating} ★</div>
                    <div className="space-y-1.5 mt-2">
                      {analytics.feedbackMonthly.map((m) => (
                        <div key={m.month} className="flex items-center gap-2 text-sm">
                          <span className="w-20 font-bold text-slate-600">{m.month}</span>
                          <span className="font-black text-amber-500">{m.avgRating} ★</span>
                          <span className="text-xs font-bold text-slate-400">{pickTpl('{0} ခု', '{0} items', lang, m.count)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={cardCls}>
                  <h3 className="font-black text-slate-800 mb-3">{pick('ပြန်ဝင်နှုန်း (အပတ်စဉ်)', 'Retention (weekly cohorts)', lang)}</h3>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] font-black text-slate-500 border-b border-slate-100">
                        <th className="py-2 pr-3">{pick('အပတ်', 'Week', lang)}</th>
                        <th className="py-2 pr-3">{pick('အကောင့်သစ်', 'Cohort', lang)}</th>
                        <th className="py-2 pr-3">{pick('ပြန်ဝင်သူ', 'Retained', lang)}</th>
                        <th className="py-2">{pick('နှုန်း', 'Rate', lang)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.retention.map((r) => (
                        <tr key={r.weekStart} className="border-b border-slate-50">
                          <td className="py-2 pr-3 font-bold">{r.weekStart}</td>
                          <td className="py-2 pr-3">{r.cohort}</td>
                          <td className="py-2 pr-3">{r.retained}</td>
                          <td className="py-2 font-black">{r.pct}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { title: pick('အဆင့် ခွဲခြမ်း', 'Plan split', lang), rows: analytics.planSplit.map((r) => ({ label: planLabel(r.plan, lang), count: r.count })) },
                    { title: pick('ဝင်ရောက်နည်း', 'Login methods', lang), rows: analytics.loginMethods.map((r) => ({ label: loginMethodLabel(r.provider, lang), count: r.count })) },
                    { title: pick('စက်ပစ္စည်း', 'Devices', lang), rows: analytics.devices },
                    { title: pick('Browser', 'Browsers', lang), rows: analytics.browsers },
                    { title: pick('မှတ်တမ်း အရေအတွက် ခွဲခြမ်း', 'Transactions per user', lang), rows: ['0', '1-10', '11-50', '51-200', '200+'].map((b) => ({ label: b, count: analytics.txDistribution.find((r) => r.bucket === b)?.count || 0 })) },
                    { title: pick('ဝင်ကြည့်သူ နိုင်ငံ', 'Visitor countries', lang), rows: analytics.visitorCountries },
                    { title: pick('ဝင်ကြည့်သူ စက်ပစ္စည်း', 'Visitor devices', lang), rows: analytics.visitorDevices },
                    { title: pick('အကြံပြုချက် အမျိုးအစား', 'Feedback by category', lang), rows: ['general', 'feature_request', 'bug_report', 'app_review'].map((cat) => ({ label: feedbackCategoryLabel(cat, lang), count: analytics.feedbackSplit.filter((r) => r.category === cat).reduce((s, r) => s + r.count, 0) })) },
                  ].map((group) => {
                    const max = Math.max(1, ...group.rows.map((r) => r.count));
                    return (
                      <div key={group.title} className={cardCls}>
                        <h3 className="font-black text-slate-800 mb-3">{group.title}</h3>
                        <div className="space-y-2">
                          {group.rows.map((r) => (
                            <div key={r.label} className="flex items-center gap-2 text-sm">
                              <span className="w-32 shrink-0 font-bold text-slate-600 break-words">{r.label}</span>
                              <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                                <div className="h-full rounded-full bg-violet-500" style={{ width: `${(r.count / max) * 100}%` }} />
                              </div>
                              <span className="w-12 text-right font-black text-slate-800">{r.count.toLocaleString('en-US')}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {(detail || detailLoading || detailError) && (
        <div className="fixed inset-0 z-[70] bg-slate-900/50 flex justify-end" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto p-4 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-black text-slate-900">{pick('အသုံးပြုသူ အသေးစိတ်', 'User detail', lang)}</h3>
              <button
                type="button"
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full cursor-pointer"
                aria-label={pick('ပိတ်မည်', 'Close detail', lang)}
                onClick={() => { setDetail(null); setDetailError(null); }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <StateBlock lang={lang} loading={detailLoading} error={detailError} onRetry={() => detail && void openDetail(detail.user.id)} />
            {detail && (
              <>
                <div className="space-y-1.5 text-sm">
                  <div className="font-black text-slate-900 break-all">{detail.user.displayName || '—'}</div>
                  <div className="text-sm font-bold text-slate-600 break-all">{detail.user.email || '—'}</div>
                  <div className="font-mono text-[10px] break-all text-slate-400">{detail.user.id}</div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[11px] font-black">{planLabel(detail.user.plan, lang)}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-black">{accountStatusLabel(detail.user.status, lang)}</span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-black"><PresenceDot presence={detail.user.presence} />{presenceLabel(detail.user.presence, lang)} · {lastSeenText(detail.user.secondsAgo, lang)}</span>
                    {detail.user.isAdmin && <span className="px-2 py-0.5 rounded-full bg-violet-600 text-white text-[11px] font-black">ADMIN</span>}
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-black">
                      {detail.user.emailVerified ? pick('အီးမေးလ် အတည်ပြုပြီး', 'Email verified', lang) : pick('အီးမေးလ် အတည်မပြုရသေး', 'Email unverified', lang)}
                    </span>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-2">
                    <div><dt className={labelCls}>{pick('စာရင်းသွင်းရက်', 'Joined', lang)}</dt><dd className="font-bold">{fmtDate(detail.user.createdAt, lang)}</dd></div>
                    <div><dt className={labelCls}>{pick('နောက်ဆုံး သုံးစွဲမှု', 'Last active', lang)}</dt><dd className="font-bold">{fmtDate(detail.user.lastActiveAt, lang)}</dd></div>
                    <div><dt className={labelCls}>{pick('Premium ကုန်ဆုံးရက်', 'Premium expiry', lang)}</dt><dd className="font-bold">{detail.user.premiumExpiresAt ? fmtDay(detail.user.premiumExpiresAt, lang) : '—'}</dd></div>
                    <div><dt className={labelCls}>{pick('ဘာသာစကား', 'Language', lang)}</dt><dd className="font-bold">{langLabel(detail.user.preferredLang)}</dd></div>
                    <div><dt className={labelCls}>{pick('မှတ်တမ်း အရေအတွက်', 'Transactions', lang)}</dt><dd className="font-bold">{detail.counts.txCount.toLocaleString('en-US')}</dd></div>
                    <div><dt className={labelCls}>{pick('ပိုက်ဆံအိတ် အရေအတွက်', 'Wallets', lang)}</dt><dd className="font-bold">{detail.counts.walletCount.toLocaleString('en-US')}</dd></div>
                    <div><dt className={labelCls}>{pick('အကြံပြုချက် အရေအတွက်', 'Feedback', lang)}</dt><dd className="font-bold">{detail.counts.feedbackCount.toLocaleString('en-US')}</dd></div>
                    <div><dt className={labelCls}>{pick('Passkey အရေအတွက်', 'Passkeys', lang)}</dt><dd className="font-bold">{detail.counts.passkeyCount.toLocaleString('en-US')}</dd></div>
                  </dl>
                  <div className="pt-1 text-xs font-bold text-slate-500">
                    {pick('ဝင်ရောက်နည်း', 'Login methods', lang)}:{' '}
                    {[...new Set([...detail.identities.map((i) => loginMethodLabel(i.provider, lang)), ...(detail.user.hasPassword ? [loginMethodLabel('password', lang)] : [])])].join(', ') || '—'}
                  </div>
                </div>

                <div className="border border-slate-100 rounded-xl p-3 space-y-2">
                  <h4 className="font-black text-slate-800">{pick('စီမံရန်', 'Manage', lang)}</h4>
                  {detail.user.id === user?.uid && (
                    <p className="text-xs font-bold text-slate-400">{pick('ကိုယ့်အကောင့်', 'Your account', lang)}</p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {detail.user.status === 'disabled' ? (
                      <button type="button" className={ghostBtnCls}
                        onClick={() => setPendingAction({
                          title: pick('အကောင့် ပြန်ဖွင့်မည်', 'Enable account', lang),
                          run: async (token) => {
                            await apiAdminEnableUser(detail.user.id, token);
                            flash(pick('အကောင့် ပြန်ဖွင့်ပြီးပါပြီ', 'Account enabled', lang));
                            await openDetail(detail.user.id); await loadUsers();
                          },
                        })}>
                        <CheckCircle2 className="w-4 h-4" />{pick('ပြန်ဖွင့်မည်', 'Enable', lang)}
                      </button>
                    ) : (
                      <button type="button" className={ghostBtnCls} disabled={detail.user.id === user?.uid}
                        onClick={() => setPendingAction({
                          title: pick('အကောင့် ပိတ်မည်', 'Disable account', lang),
                          run: async (token) => {
                            await apiAdminDisableUser(detail.user.id, token);
                            flash(pick('အကောင့် ပိတ်ပြီးပါပြီ', 'Account disabled', lang));
                            await openDetail(detail.user.id); await loadUsers();
                          },
                        })}>
                        <Ban className="w-4 h-4" />{pick('ပိတ်မည်', 'Disable', lang)}
                      </button>
                    )}
                    <button type="button" className={ghostBtnCls}
                      onClick={() => setPendingAction({
                        title: pick('Session အားလုံး ထုတ်မည်', 'Revoke all sessions', lang),
                        run: async (token) => {
                          const res = await apiAdminRevokeSessions(detail.user.id, token);
                          flash(pickTpl('Session {0} ခု ထုတ်ပြီးပါပြီ', 'Revoked {0} sessions', lang, res.revoked));
                          await openDetail(detail.user.id);
                        },
                      })}>
                      <LogOut className="w-4 h-4" />{pick('Session ထုတ်မည်', 'Revoke sessions', lang)}
                    </button>
                    <button type="button" className={ghostBtnCls} disabled={detail.user.id === user?.uid && detail.user.isAdmin}
                      onClick={() => setPendingAction({
                        title: detail.user.isAdmin ? pick('Admin ရုပ်သိမ်းမည်', 'Revoke admin', lang) : pick('Admin ပေးမည်', 'Grant admin', lang),
                        run: async (token) => {
                          await apiAdminSetAdmin(detail.user.id, token, !detail.user.isAdmin);
                          flash(pick('Admin အခြေအနေ ပြောင်းပြီးပါပြီ', 'Admin status updated', lang));
                          await openDetail(detail.user.id); await loadUsers();
                        },
                      })}>
                      <Shield className="w-4 h-4" />{detail.user.isAdmin ? pick('Admin ရုပ်သိမ်းမည်', 'Revoke admin', lang) : pick('Admin ပေးမည်', 'Grant admin', lang)}
                    </button>
                    <button type="button" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-white text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                      disabled={detail.user.id === user?.uid || detail.user.status === 'pending_deletion'}
                      onClick={() => setPendingAction({
                        title: pick('အကောင့် ဖျက်ရန် စတင်မည် (၉၀ ရက်)', 'Start account deletion (90 days)', lang),
                        run: async (token) => {
                          await apiAdminDeleteUser(detail.user.id, token);
                          flash(pick('ဖျက်ရန် စတင်ပြီးပါပြီ', 'Deletion started', lang));
                          await openDetail(detail.user.id); await loadUsers();
                        },
                      })}>
                      <Trash2 className="w-4 h-4" />{pick('ဖျက်ရန် စတင်မည်', 'Start deletion', lang)}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-end gap-2 pt-1">
                    <div>
                      <label className={labelCls}>{pick('Premium ကြာချိန် (လ)', 'Premium months', lang)}</label>
                      <input type="number" min={1} max={120} className={`${inputCls} w-24`} value={grantMonths}
                        onChange={(e) => setGrantMonths(Number(e.target.value))} />
                    </div>
                    <button type="button" className={primaryBtnCls}
                      onClick={() => setPendingAction({
                        title: pickTpl('Premium {0} လ ပေးမည်', 'Grant {0} months Premium', lang, grantMonths),
                        run: async (token) => {
                          await apiAdminGrantPremium(detail.user.id, token, grantMonths);
                          flash(pick('Premium ပေးပြီးပါပြီ', 'Premium granted', lang));
                          await openDetail(detail.user.id); await loadUsers();
                        },
                      })}>
                      <Crown className="w-4 h-4" />{pick('Premium ပေးမည်', 'Grant Premium', lang)}
                    </button>
                    {detail.user.plan === 'premium' && (
                      <button type="button" className={ghostBtnCls}
                        onClick={() => setPendingAction({
                          title: pick('Premium ရုပ်သိမ်းမည်', 'Revoke Premium', lang),
                          run: async (token) => {
                            await apiAdminRevokePremium(detail.user.id, token);
                            flash(pick('Premium ရုပ်သိမ်းပြီးပါပြီ', 'Premium revoked', lang));
                            await openDetail(detail.user.id); await loadUsers();
                          },
                        })}>
                        {pick('Premium ရုပ်သိမ်းမည်', 'Revoke Premium', lang)}
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-black text-slate-800 flex items-center gap-2 mb-2">
                    <Smartphone className="w-4 h-4 text-violet-600" />
                    {pick('ဝင်ထားသော စက်များ', 'Signed-in devices', lang)}
                  </h4>
                  {detail.sessions.length === 0 && (
                    <p className="text-sm font-bold text-slate-400">{pick('မှတ်တမ်း မရှိ', 'No records', lang)}</p>
                  )}
                  <div className="space-y-2">
                    {detail.sessions.map((s) => (
                      <div key={s.id} className="border border-slate-100 rounded-xl p-3 text-sm">
                        <div className="font-black text-slate-800">
                          {s.deviceLabel || pick('စက်', 'Device', lang)}
                          <span className={`ml-2 px-2 py-0.5 rounded-full text-[11px] font-black ${s.revokedAt ? 'bg-slate-100 text-slate-500' : 'bg-emerald-100 text-emerald-700'}`}>
                            {s.revokedAt ? pick('ထုတ်ပြီး', 'Signed out', lang) : pick('ဝင်ထားဆဲ', 'Active', lang)}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-slate-500 mt-0.5">
                          {[s.browser, s.os, s.loginMethod ? loginMethodLabel(s.loginMethod, lang) : null, s.ipTruncated].filter(Boolean).join(' · ') || '—'}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <PresenceDot presence={s.presence} />
                          {presenceLabel(s.presence, lang)} · {lastSeenText(s.secondsAgo, lang)} · {fmtDate(s.createdAt, lang)} → {fmtDate(s.lastSeenAt || s.lastActiveAt, lang)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );


  const stepUpModal = pendingAction ? (
        <div className="fixed inset-0 z-[80] bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm bg-white rounded-2xl p-4 space-y-3 shadow-2xl">
            <h3 className="font-black text-slate-900">{pendingAction.title}</h3>
            <p className="text-sm font-bold text-slate-500">
              {pick('အတည်ပြုရန် စကားဝှက် ထည့်ပါ။', 'Enter your password to confirm.', lang)}
            </p>
            <input type="password" className={inputCls} value={stepUpPassword} autoFocus
              placeholder={pick('စကားဝှက်', 'Password', lang)}
              onChange={(e) => setStepUpPassword(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') void confirmStepUp(); }} />
            {stepUpError && <p className="text-sm font-bold text-rose-600 break-words">{stepUpError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className={ghostBtnCls} disabled={stepUpBusy}
                onClick={() => { setPendingAction(null); setStepUpPassword(''); setStepUpError(null); }}>
                {pick('မလုပ်တော့ပါ', 'Cancel', lang)}
              </button>
              <button type="button" className={primaryBtnCls} disabled={stepUpBusy || !stepUpPassword}
                onClick={() => void confirmStepUp()}>
                {pick('အတည်ပြုမည်', 'Confirm', lang)}
              </button>
            </div>
          </div>
        </div>
  ) : null;
  if (fullPage) return (<>{panel}{stepUpModal}</>);
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex justify-center p-0 sm:p-4">
      <div className="m-auto w-full flex justify-center">{panel}</div>
      {stepUpModal}
    </div>
  );
};

function IdentityCell({ name, email, id }: { name?: string; email?: string; id?: string | null }) {
  if (!id && !email && !name) return <>—</>;
  return (
    <div className="max-w-[220px]">
      <div className="font-black text-slate-800 break-all">{name || '—'}</div>
      <div className="text-xs font-bold text-slate-500 break-all">{email || '—'}</div>
      {id && <div className="font-mono text-[10px] text-slate-400 break-all">{id}</div>}
    </div>
  );
}

function StateBlock({
  lang, loading, error, empty, onRetry,
}: {
  lang: Lang;
  loading: boolean;
  error: string | null;
  empty?: boolean;
  onRetry: () => void;
}) {
  if (loading) {
    return (
      <div className="py-10 text-center text-sm font-bold text-slate-500">
        {pick('ယူနေသည်…', 'Loading…', lang)}
      </div>
    );
  }
  if (error) {
    return (
      <div className="py-8 text-center space-y-3">
        <AlertTriangle className="w-6 h-6 mx-auto text-rose-500" />
        <div className="text-sm font-bold text-rose-600 break-words px-4">{error}</div>
        <button type="button" onClick={onRetry} className={primaryBtnCls}>
          <RefreshCw className="w-4 h-4" />
          {pick('ပြန်ကြိုးစားမည်', 'Retry', lang)}
        </button>
      </div>
    );
  }
  if (empty) {
    return (
      <div className="py-10 text-center text-sm font-bold text-slate-400">
        {pick('မှတ်တမ်း မရှိ', 'No records', lang)}
      </div>
    );
  }
  return null;
}

function Pager({
  lang, page, pageSize, total, onPage,
}: {
  lang: Lang; page: number; pageSize: number; total: number; onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-3">
      <span className="text-xs font-bold text-slate-500">
        {pickTpl('စာမျက်နှာ {0} / {1} (စုစုပေါင်း {2})', 'Page {0} / {1} ({2} total)', lang, page, pages, total)}
      </span>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className={ghostBtnCls} aria-label={pick('ရှေ့စာမျက်နှာ', 'Previous page', lang)}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className={ghostBtnCls} aria-label={pick('နောက်စာမျက်နှာ', 'Next page', lang)}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

