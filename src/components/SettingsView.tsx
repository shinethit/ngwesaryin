import React from 'react';
import { m, useReducedMotion } from 'motion/react';
import { Bell, Lock, Settings, Wallet, Wrench } from 'lucide-react';
import { PinLockSettings } from '../types';
import type {
  AmountDisplayMode,
  SmartNumeralStyle,
  SmartUnitMode,
} from '../utils/formatters';
import { t, type Lang } from '../utils/i18n';
import { pick } from '../utils/i18nText';
import type { LogoStyle } from './FortuneLogo';
import { GeneralSettingsSection } from './settings/GeneralSettingsSection';
import { CustomizationSection } from './settings/CustomizationSection';
import { ConfigurationSection } from './settings/ConfigurationSection';
import { AdvancedSettingsSection } from './settings/AdvancedSettingsSection';
import { HelpLinksSection, NotificationsSettingsSection, SecuritySettingsSection } from './settings/HelpSecuritySections';
import { DOCK_SPRING, REDUCED_TWEEN } from './motion/motionPresets';
import { SlidingPillBackdrop, useSegmentedPillRect } from './motion/SegmentedPill';

export type SettingsTabId = 'general' | 'notifications' | 'money' | 'security' | 'advanced';

interface SettingsViewProps {
  lang: Lang;
  langMode: 'auto' | 'manual';
  activeSubTab: SettingsTabId;
  onChangeSubTab: (tab: SettingsTabId) => void;
  onToggleLang: () => void;
  onResetLangToAuto: () => void;
  logoStyle: LogoStyle;
  onSelectLogoStyle: (style: LogoStyle) => void;
  amountDisplayMode: AmountDisplayMode;
  onSetAmountDisplayMode: (mode: AmountDisplayMode) => void;
  smartUnitMode?: SmartUnitMode;
  onSetSmartUnitMode?: (mode: SmartUnitMode) => void;
  smartNumeralStyle?: SmartNumeralStyle;
  onSetSmartNumeralStyle?: (style: SmartNumeralStyle) => void;
  pinSettings?: PinLockSettings;
  onNavigateTab: (tab: string) => void;
  onOpenAccountModal: () => void;
  onOpenSyncHealth: () => void;
  onOpenSyncTracker: () => void;
  onOpenQuotaDashboard?: () => void;
  onOpenUserGuide: () => void;
  onOpenPrivacy: () => void;
  onOpenVersionHistory: () => void;
  onOpenAdminPanel?: () => void;
  onClearAllData: () => void;
  // [v7.7.32] Daily Notes on/off lives in Settings (General tab) —
  // the single toggle; App owns state + sync, unchanged.
  journalEnabled?: boolean;
  onSetJournalEnabled?: (enabled: boolean) => void;
}

/**
 * Dedicated 4-pillar Settings Hub:
 * 1. General Settings (Language, Reminders, Push, Security link)
 * 2. Customization (Theme, Privacy, Lucky Emblem, Power Modules, Startup Defaults)
 * 3. Configuration (Amount Format, Daily Spending Limit, Wallets/Categories/Budget)
 * 4. Advanced & Diagnostics (Sync Health, Queue Tracker, Cache Reset, Legal, Danger Zone)
 */
export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  langMode,
  activeSubTab,
  onChangeSubTab,
  onToggleLang,
  onResetLangToAuto,
  logoStyle,
  onSelectLogoStyle,
  amountDisplayMode,
  onSetAmountDisplayMode,
  smartUnitMode,
  onSetSmartUnitMode,
  smartNumeralStyle,
  onSetSmartNumeralStyle,
  pinSettings,
  onNavigateTab,
  onOpenAccountModal,
  onOpenSyncHealth,
  onOpenSyncTracker,
  onOpenQuotaDashboard,
  onOpenUserGuide,
  onOpenPrivacy,
  onOpenVersionHistory,
  onOpenAdminPanel,
  onClearAllData,
  journalEnabled = false,
  onSetJournalEnabled,
}) => {
  const tabs: Array<{ id: SettingsTabId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'general', label: pick('အထွေထွေ', 'General', lang), icon: Settings },
    { id: 'notifications', label: pick('အသိပေးချက်', 'Notifications', lang), icon: Bell },
    { id: 'money', label: pick('ငွေကြေး', 'Money', lang), icon: Wallet },
    { id: 'security', label: pick('လုံခြုံရေး', 'Security', lang), icon: Lock },
    { id: 'advanced', label: pick('အဆင့်မြင့်', 'Advanced', lang), icon: Wrench },
  ];

  const prefersReduced = useReducedMotion();
  const { containerRef, buttonRefs, rect } = useSegmentedPillRect(activeSubTab, tabs.map((x) => x.id).join('|'));

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-8">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs flex items-start gap-3">
        <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-700 border border-violet-200 flex items-center justify-center shrink-0">
          <Settings className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
            {t('settings.pageTitle', lang)}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
            {t('settings.pageSubtitle', lang)}
          </p>
        </div>
      </div>

      {/* 4-Tab Pill Switcher */}
      <div
        ref={containerRef}
        role="tablist"
        aria-label={t('settings.pageTitle', lang)}
        className="relative grid grid-cols-3 sm:grid-cols-5 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-2xs"
      >
        <SlidingPillBackdrop
          rect={rect}
          className="rounded-xl bg-violet-600 shadow-xs"
        />
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <m.button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`settings-tab-${tab.id}`}
              aria-selected={active}
              whileTap={!prefersReduced ? { scale: 0.97 } : undefined}
              transition={prefersReduced ? REDUCED_TWEEN : DOCK_SPRING}
              onClick={() => onChangeSubTab(tab.id)}
              className={`relative z-10 min-h-11 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? `text-white ${!rect.ready ? 'bg-violet-600 shadow-xs' : ''}`
                  : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
              }`.trim()}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </m.button>
          );
        })}
      </div>

      {/* Active Section */}
      {activeSubTab === 'general' && (
        <div className="space-y-4">
          <GeneralSettingsSection
            lang={lang}
            langMode={langMode}
            onToggleLang={onToggleLang}
            onResetLangToAuto={onResetLangToAuto}
            journalEnabled={journalEnabled}
            onSetJournalEnabled={onSetJournalEnabled}
          />
          <CustomizationSection
            lang={lang}
            logoStyle={logoStyle}
            onSelectLogoStyle={onSelectLogoStyle}
          />
          <HelpLinksSection
            lang={lang}
            onOpenUserGuide={onOpenUserGuide}
            onOpenPrivacy={onOpenPrivacy}
            onOpenVersionHistory={onOpenVersionHistory}
          />
        </div>
      )}

      {activeSubTab === 'notifications' && (
        <NotificationsSettingsSection lang={lang} />
      )}

      {activeSubTab === 'money' && (
        <ConfigurationSection
          lang={lang}
          amountDisplayMode={amountDisplayMode}
          onSetAmountDisplayMode={onSetAmountDisplayMode}
          smartUnitMode={smartUnitMode}
          onSetSmartUnitMode={onSetSmartUnitMode}
          smartNumeralStyle={smartNumeralStyle}
          onSetSmartNumeralStyle={onSetSmartNumeralStyle}
          onNavigateTab={onNavigateTab}
        />
      )}

      {activeSubTab === 'security' && (
        <SecuritySettingsSection
          lang={lang}
          pinSettings={pinSettings}
          onOpenAccountModal={onOpenAccountModal}
        />
      )}

      {activeSubTab === 'advanced' && (
        <AdvancedSettingsSection
          lang={lang}
          onNavigateTab={onNavigateTab}
          onOpenSyncHealth={onOpenSyncHealth}
          onOpenSyncTracker={onOpenSyncTracker}
          onOpenQuotaDashboard={onOpenQuotaDashboard}
          onOpenAdminPanel={onOpenAdminPanel}
          onClearAllData={onClearAllData}
        />
      )}
    </div>
  );
};
