import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";

import { demoAccount, isLocalDemo } from "../demo/local";
import { isNumericId } from "../auth/validation";
import { ApiError, requestApi, sessionCookie } from "./api";

export type SessionAccount = {
  id: string;
  name: string;
};

/**
 * Lê a conta da sessão sem exigir autenticação.
 *
 * A navbar da landing page precisa exibir a saudação apenas quando houver uma
 * sessão válida; visitantes anônimos (ou com sessão expirada) recebem `null`.
 * Diferente de `currentId`, esta função não redireciona para o login.
 */
export const getSessionAccount = cache(async (): Promise<SessionAccount | null> => {
  if (await isLocalDemo()) {
    return { id: String(demoAccount.id), name: demoAccount.name };
  }

  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token) return null;

  try {
    const profile = await requestApi<{ id: number | string; nome: string }>(
      "/api/responsavel/perfil",
      "GET",
      undefined,
      token,
    );
    const id = String(profile.id);
    const name = typeof profile.nome === "string" ? profile.nome.trim() : "";

    if (!isNumericId(id) || !name) return null;

    return { id, name };
  } catch (error) {
    // A landing page continua pública mesmo se a API estiver indisponível.
    if (error instanceof ApiError) return null;
    throw error;
  }
});
