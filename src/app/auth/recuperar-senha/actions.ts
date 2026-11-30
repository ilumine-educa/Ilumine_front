"use server";

import { getRecoveryService } from "@/src/lib/auth/recoveryService";
import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { passwordProblem } from "@/src/lib/auth/passwordPolicy";
import { normalizeEmail } from "@/src/lib/auth/validation";
import {
  clientIp,
  consume,
  hashKey,
  rateLimitMessage,
  rateLimitPolicies,
} from "@/src/lib/auth/rateLimit";

export async function requestLink(email: string) {
  if (!await isSameOriginAction()) return "error";

  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return "invalid";

  const ip = await clientIp();
  const ipLimit = consume(`recovery:ip:${hashKey(ip)}`, rateLimitPolicies.recoveryIp);
  const emailLimit = consume(`recovery:email:${hashKey(normalizedEmail)}`, rateLimitPolicies.recoveryEmail);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return rateLimitMessage(ipLimit.allowed ? emailLimit : ipLimit);
  }

  const service = getRecoveryService();
  if (!service) return "unavailable";

  try {
    // A resposta é idêntica para e-mails cadastrados e desconhecidos.
    await service.requestLink(normalizedEmail);
    return "accepted";
  } catch {
    return "error";
  }
}

export async function resetPassword(token: string, password: string, confirmation: string) {
  if (!await isSameOriginAction()) return "Origem da solicitação inválida.";

  const passwordError = passwordProblem(password);
  if (passwordError) return passwordError;
  if (typeof confirmation !== "string" || password !== confirmation) {
    return "As senhas precisam ser iguais.";
  }
  if (typeof token !== "string" || !token || token.length > 2_048) return "Link inválido.";

  const ip = await clientIp();
  const ipLimit = consume(`reset:ip:${hashKey(ip)}`, rateLimitPolicies.recoveryIp);
  const tokenLimit = consume(`reset:token:${hashKey(token)}`, rateLimitPolicies.resetToken);
  if (!ipLimit.allowed || !tokenLimit.allowed) {
    return rateLimitMessage(ipLimit.allowed ? tokenLimit : ipLimit);
  }

  const service = getRecoveryService();
  if (!service) return "A redefinição de senha ainda está indisponível.";

  try {
    if (await service.resetPassword(token, password)) return null;
    return "Este link é inválido ou expirou. Solicite outro link.";
  } catch {
    return "Não foi possível confirmar a alteração. Tente novamente.";
  }
}
