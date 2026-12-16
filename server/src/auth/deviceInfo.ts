/**
 * Coarse device metadata from User-Agent / IP for the device-session list.
 * Privacy: label/browser/OS only — raw UA is never stored. IP is truncated
 * (IPv4 last octet dropped, IPv6 kept to first 3 groups).
 */

export interface DeviceInfo {
  deviceLabel: string;
  browser: string;
  os: string;
}

export function parseUserAgent(userAgent?: string | null): DeviceInfo {
  const ua = userAgent || '';

  let os = 'Unknown';
  let deviceLabel = 'Device';
  if (/iPhone/i.test(ua)) {
    os = 'iOS';
    deviceLabel = 'iPhone';
  } else if (/iPad/i.test(ua)) {
    os = 'iPadOS';
    deviceLabel = 'iPad';
  } else if (/Android/i.test(ua)) {
    os = 'Android';
    deviceLabel = 'Android';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    os = 'macOS';
    deviceLabel = 'Mac';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
    deviceLabel = 'Windows';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
    deviceLabel = 'Linux';
  }

  let browser = 'Browser';
  if (/EdgA?\/|EdgiOS\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/SamsungBrowser\//i.test(ua)) browser = 'Samsung Internet';
  else if (/CriOS\/|Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/FxiOS\/|Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Safari';

  return { deviceLabel, browser, os };
}

export function truncateIp(ip?: string | null): string | null {
  const value = (ip || '').trim();
  if (!value) return null;
  if (value.includes(':')) {
    // IPv6: keep first 3 groups, drop the rest.
    const groups = value.split(':').filter(Boolean).slice(0, 3);
    return groups.length ? `${groups.join(':')}::` : null;
  }
  const parts = value.split('.');
  if (parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p))) {
    return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
  }
  return null;
}
