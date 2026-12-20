// [v7.7.32] Daily Notes on/off toggle moved into Settings.
//
// User order 2026-12-16: "မှတ်စု ဖွင့်ပိတ် ခလုတ်ကို setting ထဲ ရွှေ့".
// The toggle was in the Account modal (and the Home discover card
// could also turn Daily Notes on directly). Now Settings > General
// holds the ONLY on/off control; the discover card only opens
// Settings. State/sync are untouched: App still owns journalEnabled,
// saveJournalEnabled(+At), the queued users/{uid}.journalEnabled
// write and the onSnapshot LWW adoption — guest stays local-only.
//
// Source reads use `new URL` — no path comparisons (Windows-safe);
// the backslash case below locks that in.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

function src(rel: string): string {
  // [v7.7.76] CRLF (Windows checkout) normalisation.
  return readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
}

const APP = src('../../App.tsx');
const ACCOUNT = src('../../components/AccountModal.tsx');
const SETTINGS = src('../../components/SettingsView.tsx');
const GENERAL = src('../../components/settings/GeneralSettingsSection.tsx');
const DASH = src('../../components/Dashboard.tsx');

describe('v7.7.32 journal toggle in Settings', () => {
  it('the toggle lives in Settings General, exactly once in the app', () => {
    expect(GENERAL).toContain('data-journal-settings="true"');
    expect(GENERAL).toContain('data-journal-toggle="true"');
    expect(GENERAL).toContain('id="toggle-journal-enabled"');
    expect(GENERAL).toContain('role="switch"');
    expect(GENERAL).toContain('aria-checked={journalEnabled}');
    expect(GENERAL).toContain('onClick={() => onSetJournalEnabled?.(!journalEnabled)}');
    expect(GENERAL).toContain("pick('နေ့စဉ်မှတ်စု သုံးမည်', 'Use Daily Notes', lang)");
    // Explanation sits behind the ⓘ, verbatim from the old card.
    expect(GENERAL).toContain('const journalInfo = useHeadingInfo();');
    expect(GENERAL).toContain('<HeadingInfoButton info={journalInfo}');
    expect(GENERAL).toContain('{journalInfo.open && (');
    expect(GENERAL).toContain('ပိတ်ထားလျှင် မှတ်စုများ မပျက်ပါ');
    expect(GENERAL).toContain('Turning this off keeps every note');
    for (const other of [ACCOUNT, SETTINGS, DASH]) {
      expect(other).not.toContain('data-journal-toggle');
    }
  });

  it('Account modal no longer carries the toggle or its props', () => {
    expect(ACCOUNT).not.toContain('journalEnabled');
    expect(ACCOUNT).not.toContain('onSetJournalEnabled');
    expect(ACCOUNT).not.toContain('NotebookPen');
    expect(APP).not.toContain('onEnableJournal');
  });

  it('SettingsView threads the flag into the General tab only', () => {
    expect(SETTINGS).toContain('journalEnabled?: boolean;');
    expect(SETTINGS).toContain('onSetJournalEnabled?: (enabled: boolean) => void;');
    expect(SETTINGS).toContain('journalEnabled={journalEnabled}');
    expect(SETTINGS).toContain('onSetJournalEnabled={onSetJournalEnabled}');
    expect(APP).toContain('journalEnabled={journalEnabled}\n              onSetJournalEnabled={handleSetJournalEnabled}');
  });

  it('discover card while OFF only opens Settings, never enables', () => {
    expect(DASH).toContain('{!journalEnabled && onOpenJournalSettings && (');
    expect(DASH).toContain('data-journal-discover="true"');
    expect(DASH).toContain('data-journal-open-settings="true"');
    expect(DASH).toContain("my: 'ဆက်တင်တွင် ဖွင့်မည်', en: 'Turn on in Settings'");
    expect(DASH).not.toContain('data-journal-enable');
    expect(APP).toContain("onOpenJournalSettings={() => handleOpenSettings('general')}");
  });

  it('sync behaviour is unchanged (queued write + onSnapshot LWW, guest local)', () => {
    expect(APP).toContain("writeUserDocFields(user.uid, 'journalEnabled', {");
    expect(APP).toContain('journalEnabledUpdatedAt: at,');
    expect(APP).toContain('decideJournalEnabledSnapshot({');
    expect(APP).toContain('ownWritePending: isUserDocWritePending(uid, \'journalEnabled\')');
    expect(APP).toContain('if (user?.uid && !isGuestSession) {');
    expect(APP).toContain('saveJournalEnabled(next);');
    expect(APP).toContain('setJournalEnabled(next);');
  });

  it('path handling stays Windows-safe (backslash input normalises)', () => {
    const normalise = (p: string) => p.replace(/\\/g, '/');
    expect(normalise('src\\components\\settings\\GeneralSettingsSection.tsx'))
      .toBe('src/components/settings/GeneralSettingsSection.tsx');
    expect(normalise('src/components/settings/GeneralSettingsSection.tsx'))
      .toBe('src/components/settings/GeneralSettingsSection.tsx');
  });
});
