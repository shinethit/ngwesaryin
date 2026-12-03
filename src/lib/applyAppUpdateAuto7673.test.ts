// [v7.6.73] deferFallbackWhileEditing: the automatic path must
// never run the bounded fallback while a form is being edited — it
// resolves 'failed' instead, so the caller retries on the next
// trigger. The tap path (no callback) is byte-identical. Harness
// mirrors applyAppUpdate.test.ts: vi.stubGlobal window/navigator/
// caches, fakeReg, per-test sessionStorage map.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { applyAppUpdate } from './applyAppUpdate';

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
  vi.stubGlobal('window', {
    sessionStorage,
    location: { reload },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  });
  vi.stubGlobal('navigator', { serviceWorker: sw });
  vi.stubGlobal('caches', cachesMock);
  return { store, sessionStorage, reload, sw, cachesMock };
}

function fakeReg(over: Record<string, unknown> = {}) {
  return {
    update: vi.fn().mockResolvedValue(undefined),
    waiting: null as WorkerMock | null,
    installing: null as WorkerMock | null,
    ...over,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('deferFallbackWhileEditing at the timeout fallback (v7.6.73)', () => {
  it('callback true: failed, no unregister/cache-delete/reload, listener removed', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    h.cachesMock.keys.mockResolvedValue(['a']);
    const reg = fakeReg({ waiting: null, installing: null });
    h.sw.getRegistration.mockResolvedValue(reg);
    const onFallback = vi.fn();
    const defer = vi.fn(() => true);
    const result = await applyAppUpdate({
      version: 'v7.6.73-defer',
      timeoutMs: 60,
      onFallback,
      deferFallbackWhileEditing: defer,
    });
    expect(result).toBe('failed');
    expect(defer).toHaveBeenCalled();
    expect(onFallback).not.toHaveBeenCalled();
    expect(unregister).not.toHaveBeenCalled();
    expect(h.cachesMock.delete).not.toHaveBeenCalled();
    expect(h.reload).not.toHaveBeenCalled();
    expect(h.sw.removeEventListener).toHaveBeenCalledWith('controllerchange', expect.any(Function));
  });

  it('callback false: the existing fallback runs and reports reloading', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    h.cachesMock.keys.mockResolvedValue(['a']);
    const reg = fakeReg({ waiting: null, installing: null });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({
      version: 'v7.6.73-ndefer',
      timeoutMs: 60,
      deferFallbackWhileEditing: () => false,
    });
    expect(result).toBe('reloading');
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('no callback: tap-path behaviour is unchanged', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    const reg = fakeReg({ waiting: null, installing: null });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({ version: 'v7.6.73-tap', timeoutMs: 60 });
    expect(result).toBe('reloading');
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });

  it('a throwing callback is treated as not editing', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    const reg = fakeReg({ waiting: null, installing: null });
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({
      version: 'v7.6.73-throw',
      timeoutMs: 60,
      deferFallbackWhileEditing: () => {
        throw new Error('bad probe');
      },
    });
    expect(result).toBe('reloading');
    expect(unregister).toHaveBeenCalledTimes(1);
  });
});

describe('deferFallbackWhileEditing at the already-attempted retry branch (v7.6.73)', () => {
  it('callback true: failed, no fallback, no second poll', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    h.store.set('ngwe_update_tried:v7.6.73-retry', '1');
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    const reg = fakeReg({});
    h.sw.getRegistration.mockResolvedValue(reg);
    const defer = vi.fn(() => true);
    const result = await applyAppUpdate({
      version: 'v7.6.73-retry',
      timeoutMs: 60,
      deferFallbackWhileEditing: defer,
    });
    expect(result).toBe('failed');
    expect(defer).toHaveBeenCalled();
    expect(reg.update).not.toHaveBeenCalled();
    expect(unregister).not.toHaveBeenCalled();
    expect(h.reload).not.toHaveBeenCalled();
  });

  it('callback false: the retry branch runs the same fallback', async () => {
    const h = makeHarness();
    h.sw.controller = {};
    h.store.set('ngwe_update_tried:v7.6.73-retry2', '1');
    const unregister = vi.fn().mockResolvedValue(true);
    h.sw.getRegistrations.mockResolvedValue([{ unregister }]);
    const reg = fakeReg({});
    h.sw.getRegistration.mockResolvedValue(reg);
    const result = await applyAppUpdate({
      version: 'v7.6.73-retry2',
      timeoutMs: 60,
      deferFallbackWhileEditing: () => false,
    });
    expect(result).toBe('reloading');
    expect(unregister).toHaveBeenCalledTimes(1);
    expect(h.reload).toHaveBeenCalledTimes(1);
  });
});
