"use server";

import { isSameOriginAction } from "@/src/lib/auth/sameOrigin";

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
  const nome = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  if (!nome || nome.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Confira o nome e o e-mail.";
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

export async function saveChild(id: string, childId: string | null, _: string, form: FormData) {
  try {
    if (!await canWrite(id)) return "Acesso indisponível.";
    if (childId !== null) {
      if (!/^\d+$/.test(childId)) return "Perfil inválido.";
      const children = await authorized<{ id: number }[]>("/api/crianca");
      if (!children.some(child => String(child.id) === childId)) return "Perfil indisponível.";
      const theme = form.get("theme");
      if (!["cold", "dark", "warm"].includes(String(theme))) return "Escolha um tema.";
      await authorized(`/api/crianca/${childId}/acessibilidade`, "PUT", {
        fonteAmpliada: form.has("largeText"), audio: form.has("sound"), darkMode: theme === "dark", coresQuentes: theme === "warm",
      });
    } else {
      const nomeCompleto = String(form.get("name") ?? "").trim();
      const dataNascimento = String(form.get("birthDate") ?? "");
      const gosto = String(form.get("interests") ?? "").trim();
      const tempoIntervalo = String(form.get("interval") ?? "");
      const birth = new Date(dataNascimento + "T00:00:00Z");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dataNascimento) || !Number.isFinite(birth.getTime()) ||
          birth.toISOString().slice(0,10) !== dataNascimento) return "Informe uma data de nascimento válida.";
      const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
      const age = Number(today.slice(0,4)) - Number(dataNascimento.slice(0,4)) - Number(today.slice(5) < dataNascimento.slice(5));
      if (age < 4 || age > 14) return "A criança deve ter entre 4 e 14 anos.";
      if (!nomeCompleto || nomeCompleto.length > 100 || gosto.length > 100 || !/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(tempoIntervalo)) return "Confira os dados da criança.";
      await authorized("/api/crianca", "POST", { nomeCompleto, dataNascimento, gosto, tempoIntervalo });
    }
    revalidatePath(`/dashboard/${id}`, "layout");
    revalidatePath(`/escolha-perfil/${id}`);
  } catch (error) { return failure(error); }
  if (!childId) redirect(`/dashboard/${id}/filhos?cadastrada=1`);
  return "Configurações de acessibilidade salvas.";
}

