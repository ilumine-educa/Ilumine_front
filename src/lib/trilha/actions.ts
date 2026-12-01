"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { isLocalDemo } from "@/src/lib/demo/local";
import { ApiError, authorized } from "@/src/lib/responsible/api";
import { disciplines, isSubject, solution } from "./lessons";
import { loadTrail } from "./progress";

export async function recordPhase(
  idResp: string, idKid: string, subject: string, phase: number, initiallyCompleted: number,
  answers: string[], startedAt: number, finishedAt: number,
): Promise<string | null> {
  if (!await isSameOriginAction() || await isLocalDemo()) return "Envio indisponível.";
  if (!isSubject(subject) || !Number.isInteger(phase)) return "Fase inválida.";
  const course = disciplines[subject];
  const challenges = course.phases[phase]?.challenges;
  if (!challenges || !Array.isArray(answers) || answers.length !== challenges.length ||
      !challenges.every((challenge, index) => answers[index] === solution(challenge))) {
    return "Confira as respostas antes de concluir a fase.";
  }
  if (!Number.isSafeInteger(startedAt) || !Number.isSafeInteger(finishedAt) ||
      startedAt <= 0 || finishedAt <= startedAt || finishedAt > Date.now()) {
    return "O horário da tentativa é inválido. Confira o relógio do dispositivo e reinicie a fase.";
  }

  try {
    const { catalog, completed } = await loadTrail(idResp, idKid, subject);
    const activity = catalog?.[phase];
    if (!activity || completed === null || phase > completed || !Number.isInteger(initiallyCompleted) ||
        initiallyCompleted < phase || initiallyCompleted > completed) {
      return "Esta fase está indisponível. Volte ao mapa para atualizar a trilha.";
    }

    const record = await authorized<{ criancaId: number | string; atividadeId: number | string; faseId: number | string; disciplinaId: number | string }>(
      `/api/crianca/${idKid}/dados-uso`, "POST", {
        atividadeId: Number(activity.activityId),
        nivelJogado: String(phase + 1),
        quantidadeFasesDesbloqueadas: Math.min(course.phases.length, Math.max(initiallyCompleted, phase + 1) + 1),
        inicioAtividade: new Date(startedAt).toISOString(),
        fimAtividade: new Date(finishedAt).toISOString(),
        pausas: "00:00:00",
      },
    );
    if (String(record?.criancaId) !== idKid || String(record?.atividadeId) !== activity.activityId ||
        String(record?.faseId) !== activity.phaseId || String(record?.disciplinaId) !== activity.disciplineId) {
      return "A API não confirmou o registro desta fase. Tente novamente.";
    }
    revalidatePath(`/escolher-jogo/${idResp}/${idKid}/trilha/${subject}`);
    revalidatePath(`/dashboard/${idResp}`);
    return null;
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError && error.status === 409) {
      return "Esta tentativa entrou em conflito com um registro existente. Confira o progresso no mapa.";
    }
    return "Não foi possível confirmar o progresso. Tente salvar novamente.";
  }
}
