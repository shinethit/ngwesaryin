import React from 'react';
import { Bell, BookOpen, History, Lock, MonitorSmartphone, ShieldCheck, Smartphone, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { CURRENT_APP_VERSION } from '../../data/versionMeta';
import { PinLockSettings } from '../../types';
import { t, type Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { DevicesCard } from './DevicesCard';
import { NotificationSettingsCard } from './NotificationSettingsCard';
import { SettingsActionRow, SettingsCardGroup } from './SettingsPrimitives';

/** Notifications tab: daily reminders + push + per-type prefs (in card). */
export const NotificationsSettingsSection: React.FC<{ lang: Lang }> = ({ lang }) => (
  <SettingsCardGroup
    icon={<Bell className="w-4 h-4" />}
    title={t('settings.general.notificationsTitle', lang)}
    subtitle={t('settings.general.notificationsDesc', lang)}
  >
    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/90">
      <NotificationSettingsCard lang={lang} isActive />
    </div>
  </SettingsCardGroup>
);

/** Security tab: PIN/passkeys/account + delete account. */
export const SecuritySettingsSection: React.FC<{
  lang: Lang;
  pinSettings?: PinLockSettings;
  onOpenAccountModal: () => void;
}> = ({ lang, pinSettings, onOpenAccountModal }) => {
  const { isGuest } = useAuth();
  const pinEnabled = Boolean(pinSettings?.isEnabled && pinSettings?.pin);
  return (
    <div className="space-y-4">
      <SettingsCardGroup
        icon={<Lock className="w-4 h-4" />}
        title={t('settings.general.securityTitle', lang)}
        badge={
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${pinEnabled ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
            {pinEnabled ? t('settings.general.pinActive', lang) : t('settings.general.pinInactive', lang)}
          </span>
        }
      >
        <SettingsActionRow
          id="settings-security-account-btn"
          icon={<ShieldCheck className="w-4 h-4 text-violet-600" />}
          title={t('settings.general.manageAccountSecurity', lang)}
          subtitle={pick('PIN၊ Passkey နှင့် အကောင့် စီမံရန်', 'Manage PIN, passkeys and account', lang)}
          onClick={onOpenAccountModal}
        />
      </SettingsCardGroup>
      {!isGuest && (
        <SettingsCardGroup
          icon={<MonitorSmartphone className="w-4 h-4" />}
          title={pick('ဝင်ထားသော device များ', 'Signed-in devices', lang)}
        >
          <DevicesCard lang={lang} />
        </SettingsCardGroup>
      )}
      {!isGuest && (
        <SettingsCardGroup
          icon={<Trash2 className="w-4 h-4" />}
          title={pick('အန္တရာယ်ဇုန်', 'Danger Zone', lang)}
          danger
        >
          <SettingsActionRow
            id="settings-account-delete-link"
            icon={<ShieldCheck className="w-4 h-4 text-rose-600" />}
            title={pick('အကောင့် အပြီးတိုင် ဖျက်မည်', 'Delete Account', lang)}
            subtitle={pick('အကောင့်နှင့် Cloud ဒေတာများ ဖျက်ရန်', 'Delete account and cloud data permanently', lang)}
            onClick={onOpenAccountModal}
            danger
          />
        </SettingsCardGroup>
      )}
    </div>
  );
};

/** Plain help link list (bottom of General) — not settings cards. */
export const HelpLinksSection: React.FC<{
  lang: Lang;
  onOpenUserGuide: () => void;
  onOpenPrivacy: () => void;
  onOpenVersionHistory: () => void;
}> = ({ lang, onOpenUserGuide, onOpenPrivacy, onOpenVersionHistory }) => {
  const { openTutorial, resetOnboardingTips } = usePreferences();
  const links = [
    {
      id: 'settings-replay-tour-tips',
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
      title: pick('လမ်းညွှန် ပြန်ကြည့်မည်', 'Replay tutorial', lang),
      onClick: () => { resetOnboardingTips(); openTutorial(); },
    },
    {
      id: 'settings-open-user-guide',
      icon: <BookOpen className="w-4 h-4 text-violet-600" />,
      title: pick('အသုံးပြုပုံ လမ်းညွှန်', 'User Guide & Features', lang),
      onClick: onOpenUserGuide,
    },
    {
      id: 'settings-open-pwa-install',
      icon: <Smartphone className="w-4 h-4 text-violet-600" />,
      title: pick('အက်ပ်အဖြစ် ထည့်သွင်းမည် (PWA)', 'Install App (PWA)', lang),
      onClick: () => window.dispatchEvent(new CustomEvent('open-pwa-install')),
    },
    {
      id: 'settings-open-privacy',
      icon: <ShieldCheck className="w-4 h-4 text-slate-700" />,
      title: pick('ဒေတာ လုံခြုံရေးနှင့် သီးသန့်မူဝါဒ', 'Privacy Policy & Disclaimer', lang),
      onClick: onOpenPrivacy,
    },
    {
      id: 'settings-open-changelog',
      icon: <History className="w-4 h-4 text-violet-700" />,
      title: `${pick('ဗားရှင်းမှတ်တမ်း', 'Version History', lang)} ${CURRENT_APP_VERSION}`,
      onClick: onOpenVersionHistory,
    },
  ];
  return (
    <section aria-label={pick('အကူအညီ', 'Help', lang)} className="space-y-1">
      <h3 className="text-xs font-bold text-slate-500 px-1">{pick('အကူအညီ', 'Help', lang)}</h3>
      <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {links.map((l) => (
          <button
            key={l.id}
            id={l.id}
            type="button"
            onClick={l.onClick}
            className="w-full min-h-11 px-4 py-2.5 flex items-center gap-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            {l.icon}
            <span>{l.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
