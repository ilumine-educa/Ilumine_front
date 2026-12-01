"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { passwordProblem } from "@/src/lib/auth/passwordPolicy";
import { cleanText, normalizeEmail } from "@/src/lib/auth/validation";
import {
  clientIp,
  consume,
  hashKey,
  rateLimitMessage,
  rateLimitPolicies,
} from "@/src/lib/auth/rateLimit";

import { ApiError, requestApi } from "@/src/lib/responsible/api";
import { isLocalDemo } from "@/src/lib/demo/local";

export async function registerAccount(
  _previous: { success: boolean; message: string },
  form: FormData,
) {
  const failure = (message: string) => ({ success: false, message });
  if (!(await isSameOriginAction()))
    return failure("Origem da solicitação inválida.");
  if (await isLocalDemo())
    return failure("Na demonstração, nenhuma conta é cadastrada.");

  const nome = cleanText(form.get("name"), 100);
  const email = normalizeEmail(form.get("email"));
  const senha = form.get("password");
  if (!nome || !nome.trim())
    return failure("Informe um nome de até 100 caracteres.");
  if (!email) return failure("Informe um e-mail válido de até 254 caracteres.");

  const passwordError = passwordProblem(senha, { email, name: nome });
  if (passwordError) return failure(passwordError);
  if (senha !== form.get("confirmPassword"))
    return failure("As senhas precisam ser iguais.");
  if (form.get("terms") !== "on")
    return failure("É necessário aceitar os termos.");

  const ip = await clientIp();
  const limit = consume(
    `register:ip:${hashKey(ip)}`,
    rateLimitPolicies.registerIp,
  );
  if (!limit.allowed) return failure(rateLimitMessage(limit));

  try {
    await requestApi("/api/responsavel/cadastro", "POST", {
      nome,
      email,
      senha,
    });
    return {
      success: true,
      message: "Cadastro realizado. Agora você já pode entrar.",
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 409)
      return failure("Não foi possível cadastrar este e-mail.");
    if (error instanceof ApiError && error.status === 400)
      return failure("Confira os dados informados.");
    return failure(
      "Não foi possível confirmar o cadastro. Verifique sua conta antes de tentar novamente.",
    );
  }
}
