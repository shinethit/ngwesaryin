// [2026-12-19] Postgres error classification for the global onError handler
// (Nay Lin seq 26): RLS/permission failures (42501) surfaced as 500, which
// the client sync queue treats as retryable-forever instead of terminal
// forbidden. Serialization failures that exhaust txRetry are genuinely
// retryable -> 503. Pure/zero imports for unit tests.
export function classifyPgError(err: unknown): { status: number; error: string } | null {
  const code = (err as { code?: unknown } | null)?.code;
  if (typeof code !== 'string') return null;
  switch (code) {
    case '42501': // insufficient_privilege (RLS deny)
      return { status: 403, error: 'FORBIDDEN' };
    case '40001': // serialization_failure (retry budget exhausted)
    case '40P01': // deadlock_detected
      return { status: 503, error: 'TX_CONFLICT_RETRY' };
    case '23505': // unique_violation
      return { status: 409, error: 'CONFLICT' };
    case '23503': // foreign_key_violation
    case '23514': // check_violation
    case '22P02': // invalid_text_representation
      return { status: 400, error: 'INVALID_INPUT' };
    default:
      return null;
  }
}
