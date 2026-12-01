"use server";

import { unstable_rethrow } from "next/navigation";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { cleanText } from "@/src/lib/auth/validation";
import { isLocalDemo } from "@/src/lib/demo/local";
import { ApiError, authorized } from "@/src/lib/responsible/api";
import { LUME_MESSAGE_LIMIT, type LumeResult } from "./types";

export async function askLume(question: string): Promise<LumeResult> {
  if (!await isSameOriginAction()) {
    return { ok: false, error: "Não foi possível confirmar a origem do envio." };
  }
  if (await isLocalDemo()) {
    return { ok: false, error: "O envio está indisponível na demonstração." };
  }

  const mensagem = typeof question === "string" && question.length <= LUME_MESSAGE_LIMIT
    ? cleanText(question, LUME_MESSAGE_LIMIT)
    : null;
  if (!mensagem) {
    return { ok: false, error: `Escreva uma pergunta de até ${LUME_MESSAGE_LIMIT} caracteres.` };
  }

  try {
    const result = await authorized<{ resposta?: unknown } | null>("/api/ia/perguntar", "POST", { mensagem });
    const answer = result?.resposta;
    if (typeof answer !== "string" || !answer.trim()) {
      return { ok: false, error: "O Lume não retornou uma resposta válida. Tente novamente mais tarde." };
    }
    return { ok: true, answer: answer.trim() };
  } catch (error) {
    unstable_rethrow(error);

    if (error instanceof ApiError) {
      if (error.status === 400) {
        return { ok: false, error: "Não foi possível aceitar a pergunta. Revise o texto e tente novamente." };
      }
      if (error.status === 404) {
        return { ok: false, error: "O Lume está indisponível neste ambiente." };
      }
      if (error.status === 429) {
        return { ok: false, error: "O limite de perguntas foi atingido. Aguarde antes de tentar novamente." };
      }
      if (error.status === 504) {
        return { ok: false, error: "O Lume demorou para responder. Tente novamente mais tarde." };
      }
    }
    return { ok: false, error: "Não foi possível obter uma resposta agora. Tente novamente mais tarde." };
  }
}
