"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, requestApi, sessionCookie } from "@/src/lib/responsible/api";
import { isLocalDemo } from "@/src/lib/demo/local";

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

export async function signIn(_: string, form: FormData) {
  if (!await isSameOriginAction()) return "Origem da solicitação inválida.";
  if (await isLocalDemo()) return "Use a entrada de demonstração.";
  const email = form.get("email");
  const senha = form.get("password");
  if (typeof email !== "string" || !email.trim() || email.trim().length > 254 ||
      typeof senha !== "string" || !senha || senha.length > 128) return "Confira o e-mail e a senha.";
  let id: string;
  try {
    const { token } = await requestApi<{ token: string }>("/api/auth/login", "POST", { email: email.trim(), senha });
    if (typeof token !== "string" || !token) return "Resposta de autenticação inválida.";
    const me = await requestApi<{ responsavelId: string }>("/api/auth/me", "GET", undefined, token);
    if (typeof me.responsavelId !== "string" || !/^\d+$/.test(me.responsavelId)) return "Conta inválida.";
    id = me.responsavelId;
    (await cookies()).set(sessionCookie, token, {
      ...sessionCookieOptions,
      ...(form.has("remember") && { maxAge: 3600 }),
    });
  } catch (error) {
    return error instanceof ApiError && error.status === 401 ? "E-mail ou senha inválidos." : "Não foi possível entrar agora.";
  }
  redirect(`/escolha-perfil/${id}`);
}

export async function signOut() {
  if (!await isSameOriginAction()) throw new Error("Origem da solicitação inválida.");
  (await cookies()).set(sessionCookie, "", { ...sessionCookieOptions, maxAge: 0 });
  redirect("/auth/login");
}

