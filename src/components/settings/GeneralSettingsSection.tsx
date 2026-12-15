import React from 'react';
import { Globe, RefreshCw } from 'lucide-react';
import { getLocaleMeta, t, type Lang } from '../../utils/i18n';
import { SettingsCardGroup } from './SettingsPrimitives';

interface GeneralSettingsSectionProps {
  lang: Lang;
  langMode: 'auto' | 'manual';
  onToggleLang: () => void;
  onResetLangToAuto: () => void;
}

export const GeneralSettingsSection: React.FC<GeneralSettingsSectionProps> = ({
  lang,
  langMode,
  onToggleLang,
  onResetLangToAuto,
}) => {
  const localeMeta = getLocaleMeta(lang);

  return (
    <div className="space-y-4">
      {/* 1. Language & Auto-Detection */}
      <SettingsCardGroup
        icon={<Globe className="w-4 h-4" />}
        title={t('settings.general.languageTitle', lang)}
        subtitle={
          langMode === 'auto'
            ? t('settings.general.languageDescAuto', lang)
            : t('settings.general.languageDescManual', lang)
        }
        badge={
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
              langMode === 'auto'
                ? 'bg-violet-50 text-violet-700 border-violet-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {langMode === 'auto'
              ? t('settings.detectedAutoBadge', lang)
              : t('settings.manualOverrideBadge', lang)}
          </span>
        }
      >
        <div className="space-y-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                {localeMeta.flag}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {localeMeta.nativeLabel}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {localeMeta.labelEn} ({localeMeta.htmlLang})
                </div>
              </div>
            </div>
            <button
              type="button"
              id="settings-lang-btn"
              onClick={onToggleLang}
              className="min-h-10 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95 shrink-0"
            >
              {t('settings.firstVisitSwitch', lang)}
            </button>
          </div>

          {langMode === 'manual' && (
            <button
              type="button"
              id="settings-lang-auto-btn"
              onClick={onResetLangToAuto}
              className="w-full min-h-10 px-3 py-2 rounded-xl bg-slate-50 hover:bg-violet-50 text-violet-800 border border-slate-200 hover:border-violet-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t('settings.general.useDeviceLanguage', lang)}</span>
            </button>
          )}
        </div>
      </SettingsCardGroup>

    </div>
  );
};
