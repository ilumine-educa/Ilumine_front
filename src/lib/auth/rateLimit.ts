import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";

import { authRateLimit } from "@/src/lib/env";

/**
 * Rate limiting em memória, por instância do servidor.
 *
 * Para uma implantação com múltiplas réplicas, troque o Map por Redis/Upstash
 * mantendo a mesma interface. Ainda assim, esta camada já contém ataques
 * triviais de força bruta e enumeração em cada instância.
 */

type Bucket = {
  count: number;
  resetAt: number;
  blockedUntil: number;
};

const MAX_BUCKETS = 5_000;
const buckets = new Map<string, Bucket>();

export type RateLimitPolicy = {
  limit: number;
  windowMs: number;
  blockMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

const minute = 60_000;

export const rateLimitPolicies = {
  loginIp: {
    limit: authRateLimit.max,
    windowMs: authRateLimit.windowMs,
    blockMs: authRateLimit.blockMs,
  },
  loginEmail: {
    limit: Math.max(5, Math.floor(authRateLimit.max / 2)),
    windowMs: authRateLimit.windowMs,
    blockMs: authRateLimit.blockMs,
  },
  registerIp: {
    limit: Math.max(3, Math.floor(authRateLimit.max / 2)),
    windowMs: 60 * minute,
    blockMs: authRateLimit.blockMs,
  },
  recoveryIp: {
    limit: authRateLimit.max,
    windowMs: 15 * minute,
    blockMs: authRateLimit.blockMs,
  },
  recoveryEmail: {
    limit: Math.max(3, Math.floor(authRateLimit.max / 2)),
    windowMs: 15 * minute,
    blockMs: authRateLimit.blockMs,
  },
  resetToken: {
    limit: 10,
    windowMs: 15 * minute,
    blockMs: authRateLimit.blockMs,
  },
} satisfies Record<string, RateLimitPolicy>;

function sweep(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now && bucket.blockedUntil <= now) buckets.delete(key);
  }
  // Se ainda estiver acima do limite, descarta as entradas mais antigas.
  while (buckets.size > MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

/**
 * Consome uma tentativa do bucket informado.
 */
export function consume(key: string, policy: RateLimitPolicy): RateLimitResult {
  const now = Date.now();
  sweep(now);

  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { count: 0, resetAt: now + policy.windowMs, blockedUntil: 0 };
    buckets.set(key, bucket);
  }

  if (bucket.blockedUntil > now) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.blockedUntil - now) / 1_000) };
  }

  if (bucket.resetAt <= now) {
    bucket.count = 0;
    bucket.resetAt = now + policy.windowMs;
    bucket.blockedUntil = 0;
  }

  if (bucket.count >= policy.limit) {
    bucket.blockedUntil = now + policy.blockMs;
    return { allowed: false, retryAfterSeconds: Math.ceil(policy.blockMs / 1_000) };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Limpa o bucket (por exemplo, após login bem-sucedido). */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** Identificador opaco para não manter e-mails/tokens em texto puro na memória. */
export function hashKey(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

/**
 * IP do cliente. X-Forwarded-For é confiável apenas quando a aplicação está
 * atrás de um proxy que o sobrescreve (Vercel, Azure, Nginx etc.).
 */
export async function clientIp() {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate =
    forwarded ||
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("cf-connecting-ip") ||
    "unknown";
  const sanitized = candidate.replace(/[^0-9a-fA-F:.]/g, "").slice(0, 45);
  return sanitized || "unknown";
}

export function rateLimitMessage(result: RateLimitResult) {
  if (result.allowed) return "";
  const minutes = Math.max(1, Math.ceil(result.retryAfterSeconds / 60));
  return `Muitas tentativas. Aguarde cerca de ${minutes} minuto${minutes === 1 ? "" : "s"} e tente novamente.`;
}
