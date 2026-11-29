"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";

import { ApiError, requestApi } from "@/src/lib/responsible/api";
import { isLocalDemo } from "@/src/lib/demo/local";

export async function registerAccount(
  _previous: { success: boolean; message: string },
  form: FormData,
) {
  const failure = (message: string) => ({ success: false, message });
  if (!await isSameOriginAction()) return failure("Origem da solicitação inválida.");
  if (await isLocalDemo()) return failure("Na demonstração, nenhuma conta é cadastrada.");
  const nome = form.get("name");
  const email = form.get("email");
  const senha = form.get("password");
  if (typeof nome !== "string" || !nome.trim() || nome.trim().length > 100)
    return failure("Informe um nome de até 100 caracteres.");
  if (typeof email !== "string" || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return failure("Informe um e-mail válido de até 254 caracteres.");
  if (typeof senha !== "string" || senha.length < 12 || senha.length > 128 || senha !== form.get("confirmPassword"))
    return failure("Use de 12 a 128 caracteres e confirme a mesma senha.");
  if (form.get("terms") !== "on") return failure("É necessário aceitar os termos.");
  try {
    await requestApi("/api/responsavel/cadastro", "POST", { nome: nome.trim(), email: email.trim(), senha });
    return { success: true, message: "Cadastro realizado." };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return failure("Não foi possível cadastrar este e-mail.");
    if (error instanceof ApiError && error.status === 400) return failure("Confira os dados informados.");
    return failure("Não foi possível confirmar o cadastro. Verifique sua conta antes de tentar novamente.");
  }
}
