"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { normalizeEmail, isNumericId } from "@/src/lib/auth/validation";
import { clientIp, consume, hashKey, rateLimitMessage, rateLimitPolicies, resetRateLimit } from "@/src/lib/auth/rateLimit";
import { isProduction, sessionRememberSeconds } from "@/src/lib/env";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, requestApi, sessionCookie } from "@/src/lib/responsible/api";
import { isLocalDemo } from "@/src/lib/demo/local";

const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
  priority: "high",
} as const;

export async function signIn(_: string, form: FormData) {
  if (!await isSameOriginAction()) return "Origem da solicitação inválida.";
  if (await isLocalDemo()) return "Use a entrada de demonstração.";

  const email = normalizeEmail(form.get("email"));
  const senha = form.get("password");
  if (!email || typeof senha !== "string" || !senha || senha.length > 128) {
    return "Confira o e-mail e a senha.";
  }

  const ip = await clientIp();
  const ipKey = `login:ip:${hashKey(ip)}`;
  const emailKey = `login:email:${hashKey(email)}`;
  const ipLimit = consume(ipKey, rateLimitPolicies.loginIp);
  const emailLimit = consume(emailKey, rateLimitPolicies.loginEmail);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return rateLimitMessage(ipLimit.allowed ? emailLimit : ipLimit);
  }

  let id: string;
  try {
    const { token } = await requestApi<{ token: string }>("/api/auth/login", "POST", { email, senha });
    if (typeof token !== "string" || !token || token.length > 4_096) return "Resposta de autenticação inválida.";

    const me = await requestApi<{ responsavelId: string }>("/api/auth/me", "GET", undefined, token);
    if (!isNumericId(me.responsavelId)) return "Conta inválida.";
    id = me.responsavelId;

    (await cookies()).set(sessionCookie, token, {
      ...sessionCookieOptions,
      ...(form.get("remember") === "on" && { maxAge: sessionRememberSeconds }),
    });

    // Login concluído: zera o contador para não punir o usuário legítimo.
    resetRateLimit(ipKey);
    resetRateLimit(emailKey);
  } catch (error) {
    return error instanceof ApiError && error.status === 401 ? "E-mail ou senha inválidos." : "Não foi possível entrar agora.";
  }
  redirect(`/escolha-perfil/${id}`);
}

export async function signOut() {
  if (!await isSameOriginAction()) throw new Error("Origem da solicitação inválida.");
  (await cookies()).set(sessionCookie, "", {
    ...sessionCookieOptions,
    maxAge: 0,
    expires: new Date(0),
  });
  redirect("/auth/login");
}
