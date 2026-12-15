import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Database,
  Flame,
  HardDrive,
  History,
  Layers,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER } from '../../data/versionMeta';
import { t, type Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { readActiveScope } from '../../utils/storage';
import { SettingsActionRow, SettingsCardGroup } from './SettingsPrimitives';

interface AdvancedSettingsSectionProps {
  lang: Lang;
  onNavigateTab: (tab: string) => void;
  onOpenSyncHealth: () => void;
  onOpenSyncTracker: () => void;
  onOpenQuotaDashboard?: () => void;
  onOpenAdminPanel?: () => void;
  onClearAllData: () => void;
}

export const AdvancedSettingsSection: React.FC<AdvancedSettingsSectionProps> = ({
  lang,
  onNavigateTab,
  onOpenSyncHealth,
  onOpenSyncTracker,
  onOpenQuotaDashboard,
  onOpenAdminPanel,
  onClearAllData,
}) => {
  const { isAdmin, isGuest } = useAuth();
  const { resetUiPreferences, openTutorial, resetOnboardingTips } = usePreferences();
  const [prefResetMsg, setPrefResetMsg] = useState<string | null>(null);

  const storageCount =
    typeof window !== 'undefined' && window.localStorage ? window.localStorage.length : 0;
  const activeScope = readActiveScope() || 'guest';

  const handleRefreshUiCache = async () => {
    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg?.update();
      }
      if (typeof window !== 'undefined' && 'caches' in window) {
        const names = await caches.keys();
        await Promise.all(names.map((name) => caches.delete(name)));
      }
    } catch {
      // ignore SW/Cache cleanup failures
    }
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Cloud Sync & Technical Diagnostics */}
      <SettingsCardGroup
        icon={<Activity className="w-4 h-4" />}
        title={t('settings.advanced.diagnosticsTitle', lang)}
        subtitle={t('settings.advanced.diagnosticsDesc', lang)}
      >
        <div className="space-y-2">
          <SettingsActionRow
            id="settings-open-sync-health"
            icon={<Activity className="w-4 h-4 text-violet-600" />}
            title={t('settings.advanced.syncHealth', lang)}
            subtitle={t('settings.advanced.syncHealthDesc', lang)}
            onClick={onOpenSyncHealth}
          />
          <SettingsActionRow
            id="settings-open-sync-tracker"
            icon={<Layers className="w-4 h-4 text-amber-600" />}
            title={t('settings.advanced.syncQueue', lang)}
            subtitle={t('settings.advanced.syncQueueDesc', lang)}
            onClick={onOpenSyncTracker}
          />
          {isAdmin && onOpenQuotaDashboard && (
            <SettingsActionRow
              id="settings-open-quota"
              icon={<Flame className="w-4 h-4 text-amber-600" />}
              title={t('settings.advanced.quotaDashboard', lang)}
              subtitle={t('settings.advanced.quotaDashboardDesc', lang)}
              onClick={onOpenQuotaDashboard}
            />
          )}
        </div>
      </SettingsCardGroup>

      {/* 2. Data Portability & Backup */}
      <SettingsCardGroup
        icon={<Database className="w-4 h-4" />}
        title={t('settings.advanced.dataBackupTitle', lang)}
        subtitle={t('settings.advanced.dataBackupDesc', lang)}
      >
        <SettingsActionRow
          id="settings-goto-data-mgmt"
          icon={<Database className="w-4 h-4 text-violet-600" />}
          title={t('settings.advanced.openBackupView', lang)}
          subtitle={pick('Backup ထုတ်/သွင်း စီမံရန်', 'Export and import backups', lang)}
          onClick={() => onNavigateTab('data_management')}
        />
      </SettingsCardGroup>

      {/* 3. Device Storage, UI Cache & Non-Destructive Prefs Reset */}
      <SettingsCardGroup
        icon={<HardDrive className="w-4 h-4" />}
        title={t('settings.advanced.cacheTitle', lang)}
        subtitle={t('settings.advanced.cacheDesc', lang)}
        badge={
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {CURRENT_APP_VERSION} (#{CURRENT_BUILD_NUMBER})
          </span>
        }
      >
        <div className="space-y-2.5">
          <SettingsActionRow
            id="settings-refresh-cache"
            icon={<RefreshCw className="w-4 h-4 text-sky-600" />}
            title={t('settings.advanced.refreshUiCache', lang)}
            subtitle={pick('Cache ရှင်းပြီး ပြန်ဖွင့်မည်', 'Clear cache and reload', lang)}
            onClick={handleRefreshUiCache}
          />

          <SettingsActionRow
            id="settings-reset-ui-prefs"
            icon={<RotateCcw className="w-4 h-4 text-amber-600" />}
            title={t('settings.advanced.resetPreferences', lang)}
            subtitle={t('settings.advanced.resetPreferencesDesc', lang)}
            onClick={() => {
              resetUiPreferences();
              setPrefResetMsg(t('settings.advanced.resetPreferencesDone', lang));
            }}
          />

          {prefResetMsg && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
              {prefResetMsg}
            </p>
          )}
        </div>
      </SettingsCardGroup>

      {isAdmin && onOpenAdminPanel && (
        <SettingsCardGroup icon={<ShieldCheck className="w-4 h-4" />} title={t('account.adminCenter', lang)}>
          <SettingsActionRow
            id="settings-open-admin"
            icon={<ShieldCheck className="w-4 h-4 text-purple-700" />}
            title={t('account.adminCenter', lang)}
            subtitle={pick('Quota metrics, activation codes နှင့် Broadcast', 'Quota metrics, activation codes & broadcast', lang)}
            onClick={onOpenAdminPanel}
          />
        </SettingsCardGroup>
      )}

      {/* 5. Danger Zone */}
      <SettingsCardGroup
        icon={<Trash2 className="w-4 h-4" />}
        title={pick('အန္တရာယ်ဇုန် (Danger Zone)', 'Danger Zone', lang)}
        subtitle={pick('ဒေတာအားလုံး ရှင်းလင်းခြင်းနှင့် အကောင့်ဖျက်ခြင်း', 'Reset local/cloud records or delete account', lang)}
        danger
      >
        <div className="space-y-2">
          <SettingsActionRow
            id="settings-clear-all-data"
            icon={<Trash2 className="w-4 h-4 text-rose-600" />}
            title={pick('ဒေတာအားလုံး ဖျက်မည်', 'Clear All Data', lang)}
            subtitle={pick('စာရင်းများ၊ အကြွေးနှင့် ကဏ္ဍအားလုံးကို Reset လုပ်မည်', 'Reset all transactions, debts, and custom categories', lang)}
            onClick={onClearAllData}
            danger
          />
        </div>
      </SettingsCardGroup>
    </div>
  );
};
