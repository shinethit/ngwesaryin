/**
 * [v7.7.70] Client wiring for the server SSE change notification
 * (GET /ledger/events, deployed 2026-12-19). Until now no client
 * subscribed: the only pull leg was the 15s full-state poll, so
 * another device's record took up to a poll cycle (and, when the
 * poll leg was missing entirely, minutes / manual sync).
 *
 * EventSource cannot set an Authorization header and the refresh
 * cookie is path-scoped, so this is fetch streaming with the RAM
 * Bearer token. The token is proactively refreshed before every
 * (re)connect; a 401 mid-stream just reconnects through the same
 * path. Heartbeat comments arrive every 25s — 70s of silence means
 * a dead connection (proxy buffering / dropped socket) and forces
 * a reconnect. Reconnect backoff 1s -> 30s cap; the 15s poll stays
 * as fallback, so SSE failure degrades to the old behaviour, never
 * worse.
 */
import { ensureFreshAccessToken, getInMemoryAccessToken } from './postgresApiClient';

export interface SseEvent {
  event: string;
  data: string;
}

/** Split a growing SSE buffer into complete events + remainder. Pure. */
export function parseSseBuffer(buffer: string): { events: SseEvent[]; rest: string } {
  const events: SseEvent[] = [];
  let rest = buffer.replace(/\r\n/g, '\n');
  let idx: number;
  while ((idx = rest.indexOf('\n\n')) >= 0) {
    const block = rest.slice(0, idx);
    rest = rest.slice(idx + 2);
    let event = 'message';
    const dataLines: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith(':')) continue; // heartbeat comment
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
    }
    if (dataLines.length > 0) events.push({ event, data: dataLines.join('\n') });
  }
  return { events, rest };
}

export function sseReconnectDelayMs(attempt: number): number {
  return Math.min(1_000 * Math.pow(2, Math.max(0, attempt)), 30_000);
}

const SILENCE_TIMEOUT_MS = 70_000;

export function connectLedgerEvents(opts: {
  onChanged: () => void;
  onReady?: (stamp: string | null) => void;
  fetchImpl?: typeof fetch;
}): () => void {
  const fetchImpl = opts.fetchImpl ?? fetch;
  let stopped = false;
  let attempt = 0;
  let controller: AbortController | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

  const scheduleReconnect = () => {
    if (stopped) return;
    const delay = sseReconnectDelayMs(attempt++);
    reconnectTimer = setTimeout(() => void run(), delay);
  };

  const run = async () => {
    if (stopped) return;
    try {
      await ensureFreshAccessToken();
      const token = getInMemoryAccessToken();
      if (!token) {
        scheduleReconnect();
        return;
      }
      controller = new AbortController();
      const res = await fetchImpl('/api/v2/ledger/events', {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        credentials: 'include',
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        scheduleReconnect();
        return;
      }
      attempt = 0;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let lastDataAt = Date.now();
      const watchdog = setInterval(() => {
        if (Date.now() - lastDataAt > SILENCE_TIMEOUT_MS) {
          controller?.abort();
        }
      }, 10_000);
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done || stopped) break;
          lastDataAt = Date.now();
          buffer += decoder.decode(value, { stream: true });
          const parsed = parseSseBuffer(buffer);
          buffer = parsed.rest;
          for (const ev of parsed.events) {
            if (ev.event === 'ready') {
              let stamp: string | null = null;
              try { stamp = JSON.parse(ev.data)?.stamp ?? null; } catch { /* stamp optional */ }
              opts.onReady?.(stamp);
            } else if (ev.event === 'ledger-changed') {
              opts.onChanged();
            }
          }
        }
      } finally {
        clearInterval(watchdog);
        try { reader.releaseLock(); } catch { /* already released */ }
      }
    } catch {
      // Abort / network drop / proxy cut — reconnect below.
    }
    scheduleReconnect();
  };

  void run();
  return () => {
    stopped = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    controller?.abort();
  };
}
