import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiOrigin, apiTimeoutMs, sessionCookieName } from "@/src/lib/env";

export const sessionCookie = sessionCookieName;

const MAX_RESPONSE_BYTES = 1_000_000;
const MAX_TOKEN_LENGTH = 4_096;

export class ApiError extends Error {
  constructor(public status: number, public retryAfter?: string) {
    super("Falha na comunicação com a API.");
  }
}

function resolveApiUrl(path: string) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/api/") ||
    path.includes("\\") ||
    path.includes("..") ||
    /[\r\n]/.test(path)
  ) {
    throw new Error("Caminho de API inválido.");
  }

  const url = new URL(path, apiOrigin);
  // Normalizações como /api/../admin seriam rejeitadas aqui.
  if (url.origin !== apiOrigin || !url.pathname.startsWith("/api/")) {
    throw new Error("Caminho de API inválido.");
  }
  return url;
}

async function readLimitedText(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let received = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new ApiError(502);
      }
      text += decoder.decode(value, { stream: true });
    }
    return text + decoder.decode();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502);
  }
}

export async function requestApi<T>(
  path: string,
  method: "GET" | "POST" | "PUT",
  body?: object,
  token?: string,
): Promise<T> {
  if (token && (token.length > MAX_TOKEN_LENGTH || /[\r\n]/.test(token))) {
    throw new ApiError(401);
  }

  const url = resolveApiUrl(path);
  const requestHeaders = new Headers({ Accept: "application/json" });
  if (body) requestHeaders.set("Content-Type", "application/json");
  if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(apiTimeoutMs),
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(503);
  }

  if (!response.ok) {
    // Não propaga corpo de erro da API para o navegador.
    await response.body?.cancel().catch(() => undefined);
    throw new ApiError(response.status, response.headers.get("Retry-After") ?? undefined);
  }

  if (response.status === 204 || response.status === 205) return undefined as T;

  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json") && !contentType.includes("+json")) {
    await response.body?.cancel().catch(() => undefined);
    throw new ApiError(502);
  }

  const text = await readLimitedText(response);
  if (!text) return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError(502);
  }
}

export async function authorized<T>(path: string, method: "GET" | "PUT" | "POST" = "GET", body?: object) {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) redirect("/auth/login");
  try {
    return await requestApi<T>(path, method, body, token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/auth/login?expirada=1");
    throw error;
  }
}
