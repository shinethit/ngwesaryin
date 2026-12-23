// Bug report context capture: breadcrumbs, error log, API log.
// Beta data policy: docs/beta-data-policy.md (2026-12-18).
// Beta period: tap label text allowed (admin-only visibility).
// NEVER, any period: input values, password/PIN/token, request/response
// bodies. Mixed sensitive data must be filtered on-device by a system
// model before capture; no model available = do not collect it.
import { CURRENT_APP_VERSION, CURRENT_BUILD_NUMBER } from '../data/versionMeta';

export interface Breadcrumb { t: number; type: 'route' | 'tap' | 'modal' | 'api' | 'error'; label: string }
export interface ErrorEntry { t: number; message: string; stack?: string }
export interface ApiEntry { t: number; method: string; path: string; status: number; durationMs: number }

export class RingBuffer<T> {
  private items: T[] = [];
  constructor(private cap: number) {}
  push(item: T) { this.items.push(item); if (this.items.length > this.cap) this.items.splice(0, this.items.length - this.cap); }
  all(): T[] { return [...this.items]; }
  clear() { this.items = []; }
}

export const breadcrumbs = new RingBuffer<Breadcrumb>(30);
export const errorLog = new RingBuffer<ErrorEntry>(20);
export const apiLog = new RingBuffer<ApiEntry>(20);

let currentScreen = '';
let sessionStart = Date.now();
let planHint = '';

export function setBugReportScreen(screen: string) {
  if (screen && screen !== currentScreen) {
    currentScreen = screen;
    breadcrumbs.push({ t: Date.now(), type: 'route', label: screen.slice(0, 40) });
  }
}
export function setBugReportPlan(plan: string) { planHint = plan || ''; }

export function recordApi(method: string, path: string, status: number, durationMs: number) {
  const cleanPath = String(path || '').split('?')[0].slice(0, 120);
  apiLog.push({ t: Date.now(), method, path: cleanPath, status, durationMs: Math.round(durationMs) });
}

export function redactText(s: string): string {
  return String(s || '')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/\b(?:ghp|sk|Bearer)[-_A-Za-z0-9.]{8,}\b/g, '[token]')
    .replace(/\+?\d[\d\s-]{7,}\d/g, '[number]')
    .replace(/\b\d{5,}\b/g, '[number]');
}

export function recordError(message: string, stack?: string) {
  errorLog.push({ t: Date.now(), message: redactText(message).slice(0, 500), stack: stack ? redactText(stack).slice(0, 2000) : undefined });
  breadcrumbs.push({ t: Date.now(), type: 'error', label: 'error' });
}

// --- Shake detection (pure, unit-testable) ---
export interface ShakeSample { x: number; y: number; z: number; t: number }
export class ShakeDetector {
  private last: ShakeSample | null = null;
  private hits: number[] = [];
  constructor(private threshold = 15, private windowMs = 1200, private needed = 2) {}
  /** Returns true when a shake gesture completes. */
  feed(s: ShakeSample): boolean {
    if (!this.last) { this.last = s; return false; }
    // iOS fires devicemotion ~60Hz; comparing consecutive samples
    // (dt ~16ms) never accumulates delta. Compare against a baseline
    // at least 80ms old, then advance the baseline.
    if (s.t - this.last.t < 80) return false;
    const dx = s.x - this.last.x, dy = s.y - this.last.y, dz = s.z - this.last.z;
    const delta = Math.sqrt(dx * dx + dy * dy + dz * dz);
    this.last = s;
    if (delta < this.threshold) return false;
    this.hits = this.hits.filter((h) => s.t - h <= this.windowMs);
    // Debounce: one physical shake produces many samples; count at
    // most one hit per 250ms so two distinct shakes are required.
    if (this.hits.length && s.t - this.hits[this.hits.length - 1] < 250) return false;
    this.hits.push(s.t);
    if (this.hits.length >= this.needed) { this.hits = []; return true; }
    return false;
  }
}

export const SHAKE_TOGGLE_KEY = 'ngwe_shake_report';
export function shakeEnabled(): boolean {
  try { return localStorage.getItem(SHAKE_TOGGLE_KEY) !== 'off'; } catch { return true; }
}
export function setShakeEnabled(on: boolean) {
  try { localStorage.setItem(SHAKE_TOGGLE_KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
}

// [v7.8.1] iOS motion permission. DeviceMotionEvent.requestPermission
// exists only where a grant is required (iOS Safari/PWA); without
// it, devicemotion simply never fires, so "shake on" silently did
// nothing on iPhone. The result MUST be checked: only 'granted'
// enables shake, 'denied' turns it off with a message.
export type MotionPermissionResult = 'granted' | 'denied' | 'not-required' | 'error';
export function motionPermissionNeeded(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (typeof (window as any).DeviceMotionEvent?.requestPermission !== 'function') return false;
    // iOS only: desktop Chrome also exposes requestPermission,
    // and a motion banner there would be nonsense.
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua)
      || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  } catch { return false; }
}
const MOTION_GRANTED_KEY = 'ngwe_motion_permission_granted';
export function motionPermissionGranted(): boolean {
  if (!motionPermissionNeeded()) return true;
  try { return localStorage.getItem(MOTION_GRANTED_KEY) === 'yes'; } catch { return false; }
}
export async function requestMotionPermission(): Promise<MotionPermissionResult> {
  if (!motionPermissionNeeded()) return 'not-required';
  try {
    const res = await (window as any).DeviceMotionEvent.requestPermission();
    if (res === 'granted') {
      try { localStorage.setItem(MOTION_GRANTED_KEY, 'yes'); } catch { /* ignore */ }
      return 'granted';
    }
    try { localStorage.removeItem(MOTION_GRANTED_KEY); } catch { /* ignore */ }
    return 'denied';
  } catch {
    return 'error';
  }
}
// One-time banner dismissal (persisted): shown once when shake is
// enabled but the iOS grant is still missing.
export const SHAKE_BANNER_DISMISSED_KEY = 'ngwe_shake_banner_dismissed';
export function shakeBannerDismissed(): boolean {
  try { return localStorage.getItem(SHAKE_BANNER_DISMISSED_KEY) === 'yes'; } catch { return false; }
}
export function dismissShakeBanner() {
  try { localStorage.setItem(SHAKE_BANNER_DISMISSED_KEY, 'yes'); } catch { /* ignore */ }
}
export function shouldShowShakeBanner(): boolean {
  return shakeEnabled() && motionPermissionNeeded() && !motionPermissionGranted() && !shakeBannerDismissed();
}

export function parseUa(ua: string): { device: string; browser: string; os: string } {
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iPod/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac OS/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Unknown';
  const browser = /Edg\//i.test(ua) ? 'Edge' : /CriOS|Chrome\//i.test(ua) ? 'Chrome' : /FxiOS|Firefox\//i.test(ua) ? 'Firefox' : /Safari\//i.test(ua) ? 'Safari' : 'Unknown';
  const device = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'phone' : 'desktop';
  return { device, browser, os };
}

export interface BugContext {
  version: string; build: number; screen: string; path: string;
  device: string; browser: string; os: string; viewport: string;
  language: string; plan: string; online: boolean; sessionAgeSec: number;
  storageUsageMb?: number; crash?: boolean; trigger: string;
  breadcrumbs: Breadcrumb[]; errors: ErrorEntry[]; api: ApiEntry[];
}

export async function buildBugContext(trigger: string, crash = false): Promise<BugContext> {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const { device, browser, os } = parseUa(ua);
  let storageUsageMb: number | undefined;
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.usage != null) storageUsageMb = Math.round((est.usage / 1048576) * 10) / 10;
  } catch { /* optional */ }
  return {
    version: CURRENT_APP_VERSION, build: CURRENT_BUILD_NUMBER,
    screen: currentScreen || (typeof location !== 'undefined' ? location.pathname : ''),
    path: typeof location !== 'undefined' ? location.pathname.replace(/\/[A-Za-z0-9_-]{12,}/g, '/:id') : '',
    device, browser, os,
    viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '',
    language: typeof navigator !== 'undefined' ? navigator.language : '',
    plan: planHint, online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    sessionAgeSec: Math.round((Date.now() - sessionStart) / 1000),
    storageUsageMb, crash: crash || undefined, trigger,
    breadcrumbs: breadcrumbs.all(), errors: errorLog.all(), api: apiLog.all(),
  };
}

let installed = false;
let errorToastShownFor = new Set<string>();

export function installBugReportCapture(onGlobalError?: (message: string) => void) {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  sessionStart = Date.now();

  const origError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    try {
      const first = args.find((a) => a instanceof Error) as Error | undefined;
      recordError(first?.message || args.map((a) => (typeof a === 'string' ? a : '')).join(' ').trim() || 'console.error', first?.stack);
    } catch { /* never break logging */ }
    origError(...args);
  };
  window.addEventListener('error', (e) => {
    recordError(e.message || 'window error', (e.error as Error | undefined)?.stack);
    const key = (e.message || '').slice(0, 80);
    if (onGlobalError && !errorToastShownFor.has(key)) { errorToastShownFor.add(key); onGlobalError(e.message || ''); }
  });
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as Error | undefined;
    recordError(r?.message || String(e.reason || 'unhandled rejection'), r?.stack);
  });
  document.addEventListener('click', (e) => {
    try {
      const el = (e.target as HTMLElement | null)?.closest?.('button, a, [role="button"]') as HTMLElement | null;
      if (!el) return;
      // Beta policy: label text allowed; secret-pattern labels dropped.
      const testId = el.getAttribute('data-testid');
      const text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const safeText = text && !/password|pin|token|secret|otp/i.test(text) ? redactText(text) : '';
      const label = safeText ? `tap:${safeText}` : testId ? `tap:${testId.slice(0, 40)}` : `tap:${el.tagName.toLowerCase()}`;
      breadcrumbs.push({ t: Date.now(), type: 'tap', label });
    } catch { /* ignore */ }
  }, true);
}

export function openBugReport(trigger: string, crash = false) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ngwe:bug-report', { detail: { trigger, crash } }));
  }
}

// [v7.8.1] Bug-report submit recovery plan (pure): a stale/expired
// session 401 must not lose the report — retry once as guest
// (skipAuth, the endpoint accepts guests). A 413 with a screenshot
// retries once without the screenshot. Anything else surfaces
// its status/code to the user instead of a bare "could not send".
export type BugSubmitRetry = 'guest' | 'drop-screenshot' | null;
export function bugSubmitRetryPlan(
  status: number | undefined,
  opts: { hasScreenshot: boolean; guestRetried: boolean; screenshotDropped: boolean },
): BugSubmitRetry {
  if (status === 401 && !opts.guestRetried) return 'guest';
  if (status === 413 && opts.hasScreenshot && !opts.screenshotDropped) return 'drop-screenshot';
  return null;
}
export function bugSubmitErrorLabel(status?: number, code?: string): string {
  const parts = [status ? String(status) : '', code && code !== `HTTP_${status}` ? code : ''].filter(Boolean);
  return parts.length ? ` (${parts.join(' ')})` : '';
}
