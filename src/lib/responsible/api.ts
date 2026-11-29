import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const origin = "https://ilumine-educa-api-f9cyewdcaaedhjfz.spaincentral-01.azurewebsites.net";
export const sessionCookie = process.env.NODE_ENV === "production" ? "__Host-ilumine" : "ilumine-session";

export class ApiError extends Error {
  constructor(public status: number) {
    super("Falha na comunicação com a API.");
  }
}

export async function requestApi<T>(path: string, method: "GET" | "POST" | "PUT", body?: object, token?: string): Promise<T> {
  if (!path.startsWith("/api/")) throw new Error("Caminho de API inválido.");
  let response: Response;
  try {
    response = await fetch(origin + path, {
      method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(503);
  }
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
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

