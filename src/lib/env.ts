import "server-only";

// Centraliza a leitura e validação de variáveis de ambiente do servidor.
// Nenhum valor daqui pode ser importado por componentes client.

export const isProduction = process.env.NODE_ENV === "production";

function readInt(name: string, fallback: number, min: number, max: number) {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

function readOrigin(name: string, fallback?: string, options: { allowLoopbackHttp?: boolean } = {}) {
  const raw = process.env[name]?.trim() || fallback;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.username || url.password) throw new Error("Credenciais não são permitidas na URL.");
    // HTTP só é aceito em desenvolvimento ou, para a origem pública do app,
    // em loopback (build/teste local). A API sempre exige HTTPS em produção.
    const httpAllowed = !isProduction || (options.allowLoopbackHttp === true && isLoopbackHost(url.hostname));
    if (url.protocol !== "https:" && !(httpAllowed && url.protocol === "http:")) {
      throw new Error("Use HTTPS.");
    }
    return url.origin;
  } catch {
    throw new Error(`Variável de ambiente ${name} inválida.`);
  }
}

const DEFAULT_API_ORIGIN = "https://ilumine-educa-api-f9cyewdcaaedhjfz.spaincentral-01.azurewebsites.net";

// Em produção recomenda-se definir ILUMINE_API_URL explicitamente.
export const apiOrigin = readOrigin("ILUMINE_API_URL", DEFAULT_API_ORIGIN)!;
export const appOrigin = readOrigin("APP_ORIGIN", undefined, { allowLoopbackHttp: true });

export const apiTimeoutMs = readInt("API_TIMEOUT_MS", 10_000, 1_000, 30_000);

// 30 dias por padrão; limitado a 90 dias para reduzir o impacto de um cookie roubado.
export const sessionRememberSeconds = readInt("SESSION_REMEMBER_SECONDS", 60 * 60 * 24 * 30, 60 * 60, 60 * 60 * 24 * 90);

export const authRateLimit = {
  max: readInt("AUTH_RATE_LIMIT_MAX", 10, 3, 100),
  windowMs: readInt("AUTH_RATE_LIMIT_WINDOW_SECONDS", 300, 30, 3_600) * 1_000,
  blockMs: readInt("AUTH_RATE_LIMIT_BLOCK_SECONDS", 900, 60, 86_400) * 1_000,
};

function readSessionCookieName() {
  // Aceita "ilumine-session", "__Host-ilumine" ou "__Secure-ilumine" e normaliza.
  const base = (process.env.SESSION_COOKIE_NAME?.trim() || "ilumine-session")
    .replace(/^__Host-/, "")
    .replace(/^__Secure-/, "");
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(base)) {
    throw new Error("Variável de ambiente SESSION_COOKIE_NAME inválida.");
  }
  // O prefixo __Host- exige Secure + Path=/ e impede Domain, o cenário mais seguro.
  return isProduction ? `__Host-${base}` : base;
}

export const sessionCookieName = readSessionCookieName();
