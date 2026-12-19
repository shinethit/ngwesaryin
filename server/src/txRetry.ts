// [v7.7.64] Whole-transaction retry for Postgres serialization
// failures (40001) and deadlocks (40P01). The client sync queue
// sends up to 20 records in parallel; same-wallet SERIALIZABLE
// upserts therefore fail with "could not serialize access due to
// concurrent update" by design, and Postgres' own guidance is to
// retry the whole transaction. Pure/no imports so it is unit
// testable from the client suite.
export const TX_RETRY_CODES = new Set(['40001', '40P01']);
export const TX_RETRY_MAX_ATTEMPTS = 5;

export function isRetryableTxError(err: unknown): boolean {
  const code = (err as { code?: unknown } | null)?.code;
  return typeof code === 'string' && TX_RETRY_CODES.has(code);
}

export async function runWithTxRetry<T>(
  attempt: () => Promise<T>,
  opts: {
    maxAttempts?: number;
    sleep?: (ms: number) => Promise<void>;
    random?: () => number;
  } = {},
): Promise<T> {
  const max = opts.maxAttempts ?? TX_RETRY_MAX_ATTEMPTS;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const random = opts.random ?? Math.random;
  let lastErr: unknown;
  for (let i = 1; i <= max; i++) {
    try {
      return await attempt();
    } catch (err) {
      lastErr = err;
      if (!isRetryableTxError(err) || i === max) throw err;
      // Full-jitter backoff (AWS Architecture Blog): sleep uniform in
      // [0, min(cap, base * 2^attempt)] so parallel queue writers stop
      // colliding in lockstep. base 50ms, cap 1000ms.
      const ceiling = Math.min(1000, 50 * 2 ** (i - 1));
      await sleep(Math.floor(random() * ceiling));
    }
  }
  throw lastErr;
}
