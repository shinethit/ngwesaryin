import React from 'react';
import { Bug, Globe, NotebookPen, RefreshCw } from 'lucide-react';
import { openBugReport, setShakeEnabled, shakeEnabled, motionPermissionNeeded, motionPermissionGranted, requestMotionPermission } from '../../lib/bugReport';
import { HOTKEY_KEY } from '../BugReportSheet';
import { getLocaleMeta, t, type Lang } from '../../utils/i18n';
import { pick } from '../../utils/i18nText';
import { HeadingInfoButton, useHeadingInfo } from '../HeadingInfo';
import { SettingsCardGroup } from './SettingsPrimitives';

interface GeneralSettingsSectionProps {
  lang: Lang;
  langMode: 'auto' | 'manual';
  onToggleLang: () => void;
  onResetLangToAuto: () => void;
  // [v7.7.32] Daily Notes opt-in (default OFF), moved here from the
  // Account modal — this toggle is the ONLY on/off control. Turning
  // it off hides the feature and preserves every entry; App owns
  // the state and its cloud sync, unchanged.
  journalEnabled?: boolean;
  onSetJournalEnabled?: (enabled: boolean) => void;
}

export const GeneralSettingsSection: React.FC<GeneralSettingsSectionProps> = ({
  lang,
  langMode,
  onToggleLang,
  onResetLangToAuto,
  journalEnabled = false,
  onSetJournalEnabled,
}) => {
  const localeMeta = getLocaleMeta(lang);
  const [shakeOn, setShakeOn] = React.useState(() => shakeEnabled());
  const [shakeMsg, setShakeMsg] = React.useState('');
  const [hotkey, setHotkey] = React.useState(() => { try { return localStorage.getItem(HOTKEY_KEY) || 'F9'; } catch { return 'F9'; } });
  const journalInfo = useHeadingInfo();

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

      {/* 2. Daily Notes on/off — the single toggle (v7.7.32). */}
      <div data-journal-settings="true">
        <SettingsCardGroup
          icon={<NotebookPen className="w-4 h-4" />}
          title={pick('နေ့စဉ်မှတ်စု', 'Daily Notes', lang)}
          subtitle={pick('ကိုယ်ပိုင် ဒိုင်ယာရီ — ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပါသည်။', 'Your private journal — only you can see it.', lang)}
        >
          <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/90">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  {pick('နေ့စဉ်မှတ်စု သုံးမည်', 'Use Daily Notes', lang)}
                </div>
                <HeadingInfoButton info={journalInfo} lang={lang} />
              </div>
              <button
                id="toggle-journal-enabled"
                type="button"
                role="switch"
                aria-checked={journalEnabled}
                aria-label={pick('နေ့စဉ်မှတ်စု သုံးမည်', 'Use Daily Notes', lang)}
                data-journal-toggle="true"
                onClick={() => onSetJournalEnabled?.(!journalEnabled)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  journalEnabled ? 'bg-violet-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                    journalEnabled ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
            {journalInfo.open && (
              <p className="text-[11px] text-slate-500 leading-snug">
                {pick('#အမှတ်အသား၊ အရောင်၊ စိတ်အခြေအနေ၊ နေရာ၊ ပုံစံ၊ ပြက္ခဒိန်ပုံစံ၊ ဆက်တိုက်ရက်၊ ရှာဖွေမှု၊ ထုတ်ယူမှုနှင့် PIN လော့ခ် အပြည့်ပါသော ကိုယ်ပိုင်ဒိုင်ယာရီ။ ကိုယ်တစ်ယောက်တည်းသာ မြင်ရပြီး မျှဝေထားသော ပိုက်ဆံအိတ် အဖွဲ့ဝင်များ မမြင်ရပါ။ ပိတ်ထားလျှင် မှတ်စုများ မပျက်ပါ။', 'A full private journal: #tags, colours, mood, place, templates, calendar view, streaks, search, export and a PIN lock. Only you can see it; shared-wallet members cannot. Turning this off keeps every note.', lang)}
              </p>
            )}
          </div>
        </SettingsCardGroup>
      </div>
      <SettingsCardGroup
        icon={<Bug className="w-4 h-4" />}
        title={pick('အမှား တင်ပြရန်', 'Report a bug', lang)}
        subtitle={pick('ဖုန်းလှုပ်ခါ၊ F9, Alt+B ဖြင့် ဘယ်နေရာကမဆို တင်ပြနိုင်', 'Shake, F9, or Alt+B from anywhere', lang)}
      >
        <div className="space-y-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-900">{pick('လှုပ်ခါပြီး အမှား တင်ပြရန်', 'Shake to report', lang)}</span>
            <button type="button" role="switch" aria-checked={shakeOn} data-shake-toggle="true"
              className="relative flex min-h-11 w-11 shrink-0 items-center cursor-pointer"
              onClick={async () => {
                // [v7.8.1] ON but no iOS grant yet: tapping must
                // REQUEST the grant, not turn shake off (the old
                // toggle flipped off and shake never worked).
                // Only a granted result enables; denied turns
                // off with a message. Manual report stays below.
                if (shakeOn && motionPermissionNeeded() && !motionPermissionGranted()) {
                  const res = await requestMotionPermission();
                  if (res === 'granted' || res === 'not-required') {
                    setShakeOn(true); setShakeEnabled(true); setShakeMsg('');
                  } else {
                    setShakeOn(false); setShakeEnabled(false);
                    setShakeMsg(pick('လှုပ်ရှားမှု ခွင့်ပြုချက် မရပါ — လှုပ်ခါတင်ပြမှု ပိတ်ထားပါသည်။ အောက်က ခလုတ်ဖြင့် လက်ဖြင့် တင်ပြနိုင်ပါသည်။', 'Motion permission denied — shake is off. You can still report with the button below.', lang));
                  }
                  return;
                }
                const next = !shakeOn;
                if (next) {
                  const res = await requestMotionPermission();
                  if (res === 'denied' || res === 'error') {
                    setShakeOn(false); setShakeEnabled(false);
                    setShakeMsg(pick('လှုပ်ရှားမှု ခွင့်ပြုချက် မရပါ — လှုပ်ခါတင်ပြမှု ပိတ်ထားပါသည်။ အောက်က ခလုတ်ဖြင့် လက်ဖြင့် တင်ပြနိုင်ပါသည်။', 'Motion permission denied — shake is off. You can still report with the button below.', lang));
                    return;
                  }
                }
                setShakeMsg('');
                setShakeOn(next); setShakeEnabled(next);
              }}>
              <span className={`relative block h-6 w-11 rounded-full transition-colors ${shakeOn ? 'bg-violet-600' : 'bg-slate-300'}`}>
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${shakeOn ? 'left-[22px]' : 'left-0.5'}`} />
              </span>
            </button>
          </div>
          {shakeMsg && <p data-shake-denied-msg="true" className="text-xs font-bold text-rose-600 leading-snug">{shakeMsg}</p>}
          {shakeOn && motionPermissionNeeded() && !motionPermissionGranted() && !shakeMsg && (
            <p className="text-xs font-semibold text-amber-700 leading-snug">
              {pick('ခွင့်ပြုချက် လိုအပ်နေပါသည် — ခလုတ်ကို နှိပ်ပြီး ခွင့်ပြုပါ။', 'Permission needed — tap the switch to allow motion.', lang)}
            </p>
          )}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-900">{pick('Desktop hotkey', 'Desktop hotkey', lang)}</span>
            <select className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-bold" value={hotkey}
              onChange={(e) => { setHotkey(e.target.value); try { localStorage.setItem(HOTKEY_KEY, e.target.value); } catch { /* ignore */ } }}>
              {['F8', 'F9', 'F10'].map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => openBugReport('settings')}
            className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-black py-3 cursor-pointer">
            {pick('အမှား တင်ပြမည်', 'Report a bug now', lang)}
          </button>
        </div>
      </SettingsCardGroup>
    </div>
  );
};
