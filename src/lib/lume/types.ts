export const LUME_MESSAGE_LIMIT = 1000;

export type LumeResult =
  | { ok: true; answer: string }
  | { ok: false; error: string; retryAfterMs?: number };
