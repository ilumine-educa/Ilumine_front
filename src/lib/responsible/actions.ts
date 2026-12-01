"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";
import { cleanText, isNumericId, normalizeEmail } from "@/src/lib/auth/validation";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { authorized, ApiError } from "./api";
import { currentId } from "./family";
import { isLocalDemo } from "../demo/local";

async function canWrite(id: string) {
  return await isSameOriginAction() && !await isLocalDemo() && await currentId() === id;
}

function failure(error: unknown) {
  unstable_rethrow(error);
  if (error instanceof ApiError) {
    if (error.status === 409) return "Este e-mail já está em uso.";
    if (error.status === 404) return "Perfil indisponível.";
    if (error.status === 400) return "Confira os campos informados.";
  }
  return "Não foi possível confirmar a alteração. Atualize a página antes de tentar novamente.";
}

export async function updateProfile(id: string, _: string, form: FormData) {
  const nome = cleanText(form.get("name"), 100);
  const email = normalizeEmail(form.get("email"));
  if (!nome || !email) return "Confira o nome e o e-mail.";
  try {
    if (!await canWrite(id)) return "Acesso indisponível.";
    await authorized("/api/responsavel/perfil", "PUT", { nome, email });
    revalidatePath(`/dashboard/${id}`, "layout");
    return "Perfil atualizado.";
  } catch (error) {
    if (error instanceof ApiError && error.status === 405) {
      return "A edição do perfil está indisponível no momento. Seus dados foram preservados.";
    }
    return failure(error);
  }
}

export async function saveChild(id: string, _: string, form: FormData) {
  const rawChildId = form.get("childId");
  const childId = typeof rawChildId === "string" && rawChildId.length > 0 ? rawChildId : null;
  if (childId !== null && !isNumericId(childId)) return "Perfil inválido.";

  try {
    if (!await canWrite(id)) return "Acesso indisponível.";
    if (childId !== null) {
      const children = await authorized<{ id: number }[]>("/api/crianca");
      if (!children.some(child => String(child.id) === childId)) return "Perfil indisponível.";
      const theme = form.get("theme");
      if (!["cold", "dark", "warm"].includes(String(theme))) return "Escolha um tema.";
      const preferences = {
        fonteAmpliada: form.has("largeText"),
        audio: form.has("sound"),
        darkMode: theme === "dark",
        coresQuentes: theme === "warm",
      };
      const saved = await authorized<typeof preferences & { criancaId: number | string }>(
        `/api/crianca/${childId}/acessibilidade`, "PUT", preferences,
      );
      revalidatePath(`/escolher-jogo/${id}/${childId}`, "layout");
      if (String(saved?.criancaId) !== childId ||
          saved.fonteAmpliada !== preferences.fonteAmpliada || saved.audio !== preferences.audio ||
          saved.darkMode !== preferences.darkMode || saved.coresQuentes !== preferences.coresQuentes) {
        revalidatePath(`/dashboard/${id}`, "layout");
        return "A API não confirmou todas as preferências. Reabra o perfil para conferir o que foi salvo.";
      }
    } else {
      const nomeCompleto = cleanText(form.get("name"), 100);
      const dataNascimento = String(form.get("birthDate") ?? "");
      const gosto = cleanText(form.get("interests") ?? "", 100);
      const tempoIntervalo = String(form.get("interval") ?? "");
      const birth = new Date(dataNascimento + "T00:00:00Z");
      if (!nomeCompleto || !nomeCompleto.trim()) return "Informe o nome da criança.";
      if (gosto === null) return "Os interesses devem ter até 100 caracteres.";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento) || !Number.isFinite(birth.getTime()) ||
          birth.toISOString().slice(0,10) !== dataNascimento) return "Informe uma data de nascimento válida.";
      const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
      if (dataNascimento > today) return "A data de nascimento não pode estar no futuro.";
      const age = Number(today.slice(0,4)) - Number(dataNascimento.slice(0,4)) - Number(today.slice(5) < dataNascimento.slice(5));
      if (age < 4 || age > 14) return "A criança deve ter entre 4 e 14 anos.";
      if (!/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(tempoIntervalo)) return "Confira os dados da criança.";
      await authorized("/api/crianca", "POST", { nomeCompleto, dataNascimento, gosto, tempoIntervalo });
    }
    revalidatePath(`/dashboard/${id}`, "layout");
    revalidatePath(`/escolha-perfil/${id}`);
  } catch (error) { return failure(error); }
  if (!childId) redirect(`/dashboard/${id}/filhos?cadastrada=1`);
  return "Configurações de acessibilidade salvas.";
}
