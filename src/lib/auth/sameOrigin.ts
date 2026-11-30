import "server-only";
import { headers } from "next/headers";
import { appOrigin, isProduction } from "@/src/lib/env";

function firstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() || undefined;
}

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * Defesa em profundidade para Server Actions. O Next.js já compara Origin e
 * Host, mas aqui também cobrimos requisições sem Origin (proxy, clientes
 * antigos) e permitimos uma origem pública configurada via APP_ORIGIN.
 */
export async function isSameOriginAction() {
  const request = await headers();
  const origin = request.get("origin");
  const host = request.get("host");
  const forwardedHost = firstHeaderValue(request.get("x-forwarded-host"));

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host);
  if (forwardedHost) allowedHosts.add(forwardedHost);
  if (appOrigin) {
    try {
      allowedHosts.add(new URL(appOrigin).host);
    } catch {
      // appOrigin já é validado em env.ts; ignora defensivamente.
    }
  }

  const isAllowedUrl = (value: string) => {
    try {
      const url = new URL(value);
      if (!allowedHosts.has(url.host)) return false;
      const httpAllowed = !isProduction || isLoopbackHost(url.hostname);
      return url.protocol === "https:" || (httpAllowed && url.protocol === "http:");
    } catch {
      return false;
    }
  };

  if (origin) return isAllowedUrl(origin);

  // Navegadores modernos enviam Sec-Fetch-Site em POSTs. "none" cobre
  // navegações iniciadas diretamente pelo usuário.
  const fetchSite = request.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin" || fetchSite === "none";

  // Fallback conservador para clientes que não enviam Origin/Sec-Fetch-Site.
  const referer = request.get("referer");
  return referer ? isAllowedUrl(referer) : false;
}
