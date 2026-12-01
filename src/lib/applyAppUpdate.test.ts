// [v7.6.66] Mock-based tests for the shared update path
// (vitest node env — service worker, caches, sessionStorage and
// location are stubbed with vi.stubGlobal; no browser needed).
// The decision logic under test: activation → single reload (or
// none when main.tsx owns it); no worker → bounded fallback
// (unregister + clear caches + exactly one reload); retry in the
// same tab session → the SAME fallback, never a second poll;
// no registration / thrown update → 'failed' with no reload.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  applyAppUpdate,
  applyUpdateFallback,
  updateAlreadyAttempted,
} from './applyAppUpdate';

type WorkerMock = {
  state: string;
  postMessage: ReturnType<typeof vi.fn>;
};

function makeHarness() {
  const store = new Map<string, string>();
  const sessionStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
  const reload = vi.fn();
  const listeners = new Map<string, Set<(...args: never[]) => void>>();
  const sw = {
    controller: null as unknown,
    getRegistration: vi.fn(),
    getRegistrations: vi.fn(),
    addEventListener: vi.fn((ev: string, fn: (...args: never[]) => void) => {
      const set = listeners.get(ev) ?? new Set();
      set.add(fn);
      listeners.set(ev, set);
    }),
    removeEventListener: vi.fn((ev: string, fn: (...args: never[]) => void) => {
      listeners.get(ev)?.delete(fn);
    }),
  };
  const cachesMock = {
    keys: vi.fn().mockResolvedValue([] as string[]),
    delete: vi.fn().mockResolvedValue(true),
  };
  const fire = (ev: string) => {
    for (const fn of [...(listeners.get(ev) ?? [])]) fn();
  };
  vi.stubGlobal('window', {
    sessionStorage,
    location: { reload },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
  vi.stubGlobal('navigator', { serviceWorker: sw });
  vi.stubGlobal('caches', cachesMock);
  return { store, sessionStorage, reload, sw, cachesMock, fire };
}

function fakeReg(over: Record<string, unknown> = {}) {
  return {
    update: vi.fn().mockResolvedValue(undefined),
    waiting: null as WorkerMock | null,
    installing: null as WorkerMock | null,
    ...over,
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('applyAppUpdate (v7.6.66)', () => {
  it('an already-activated waiting worker reports reloading and does not reload directly when a controller exists', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const worker: WorkerMock = { state: 'activated', postMessage: vi.fn() };
    const reg = fakeReg({ waiting: worker });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 2000 });
    expect(result).toBe('reloading');
    expect(reg.update).toHaveBeenCalledTimes(1);
    expect(h.reload).not.toHaveBeenCalled();
  });

  it('owns the single reload when the page loaded with no controller', async () => {
    const h = makeHarness();
    h.sw.controller = null;
    const worker: WorkerMock = { state: 'activated', postMessage: vi.fn() };
    const reg = fakeReg({ waiting: worker });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 2000 });
    expect(result).toBe('reloading');
    await sleep(20);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('posts SKIP_WAITING to an installing worker and settles on controllerchange', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const worker: WorkerMock = {
      state: 'installed',
      postMessage: vi.fn(() => {
        worker.state = 'activated';
        h.fire('controllerchange');
      }),
    };
    const reg = fakeReg({ installing: worker });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 2000 });
    expect(result).toBe('reloading');
    expect(worker.postMessage).toHaveBeenCalledWith('SKIP_WAITING');
    expect(h.reload).not.toHaveBeenCalled();
  });

  it('no worker appears: runs the bounded fallback exactly once and reports reloading', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    h.cachesMock.keys.mockResolvedValue(['ngwesaryin-live-v14', 'other']);
    const reg = fakeReg({ waiting: null, installing: null });
    h.sw.getRegistration.mockResolvedValue(reg);
    const onFallback = vi.fn();
    const result = await applyAppUpdate({
      version: 'v7.6.66',
      timeoutMs: 60,
      onFallback,
    });
    expect(result).toBe('reloading');
    expect(onFallback).toHaveBeenCalledTimes(1);
    expect(h.sw.getRegistrations).toHaveBeenCalledTimes(1);
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(h.cachesMock.delete).toHaveBeenCalledTimes(2);
    expect(h.cachesMock.delete).toHaveBeenCalledWith('ngwesaryin-live-v14');
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('a retry in the same tab session runs the same fallback without polling again', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    h.store.set('ngwe_update_tried:v7.6.66', '1');
    expect(updateAlreadyAttempted('v7.6.66')).toBe(true);
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    const reg = fakeReg({});
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 60 });
    expect(result).toBe('reloading');
    expect(reg.update).not.toHaveBeenCalled();
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('no registration: failed, no reload, no fallback', async () => {
    const h = makeHarness();
    h.sw.getRegistration.mockResolvedValue(null);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 60 });
    expect(result).toBe('failed');
    expect(h.sw.getRegistrations).not.toHaveBeenCalled();
    expect(h.reload).not.toHaveBeenCalled();
  });

  it('reg.update throwing: failed, no reload', async () => {
    const h = makeHarness();
    const reg = fakeReg({});
    reg.update.mockRejectedValue(new Error('network down'));
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 60 });
    expect(result).toBe('failed');
    expect(h.reload).not.toHaveBeenCalled();
  });

  it('no service worker support: failed', async () => {
    const h = makeHarness();
    vi.stubGlobal('navigator', {});
    void h;
    const result = await applyAppUpdate({ version: 'v7.6.66', timeoutMs: 60 });
    expect(result).toBe('failed');
  });
});

describe('applyUpdateFallback (v7.6.66)', () => {
  it('unregisters, clears every cache and reloads exactly once', async () => {
    const h = makeHarness();
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }, { unregister }]);
    h.cachesMock.keys.mockResolvedValue(['a', 'b']);
    await applyUpdateFallback();
    expect(unregister).toHaveBeenCalledTimes(2);
    expect(h.cachesMock.delete).toHaveBeenCalledTimes(2);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('still reloads when the cleanup hangs (bounded)', async () => {
    const h = makeHarness();
    h.sw.getRegistrations.mockImplementation(
      () => new Promise(() => {}),
    );
    await applyUpdateFallback({ timeoutMs: 50 });
    expect(h.reload).toHaveBeenCalledTimes(1);
  });
});
