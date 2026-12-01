import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getDemoFamily, isLocalDemo } from "../demo/local";
import { isNumericId } from "../auth/validation";
import { authorized, ApiError } from "./api";
import type { ChildProfile } from "./types";

type Profile = { id: number; nome: string; email: string };
type Child = { id: number; nomeCompleto: string; idade: number; dataNascimento: string; gosto: string | null; tempoIntervalo: string };
type Accessibility = { criancaId: number; fonteAmpliada: boolean; audio: boolean; darkMode: boolean; coresQuentes: boolean };

export const currentId = cache(async () => {
  const me = await authorized<{ responsavelId: string }>("/api/auth/me");
  if (!isNumericId(me.responsavelId)) throw Error("Conta inválida.");
  return me.responsavelId;
});

async function childProfile(child: Child, responsibleId: string): Promise<ChildProfile> {
  let preferences: Accessibility | undefined;
  const childId = Number(child.id);
  if (!Number.isSafeInteger(childId) || childId <= 0) throw Error("Perfil infantil inválido.");
  try {
    preferences = await authorized<Accessibility>(`/api/crianca/${childId}/acessibilidade`);
    // A API pode serializar IDs como número ou string; compara de forma estável.
    if (String(preferences.criancaId) !== String(childId)) throw Error("Configurações inválidas.");
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }
  return {
    id: String(childId), responsibleId, name: child.nomeCompleto, age: child.idade,
    birthDate: child.dataNascimento, interval: child.tempoIntervalo,
    interests: child.gosto ? [child.gosto] : [],
    preferences: { sound: preferences?.audio ?? false, pace: "livre" },
    accessibility: { largeText: preferences?.fonteAmpliada ?? false, highContrast: false, reducedMotion: false,
      darkMode: preferences ? preferences.darkMode === true : undefined, warm: preferences ? preferences.coresQuentes === true : undefined },
  };
}

export const getFamily = cache(async (id: string) => {
  if (await isLocalDemo()) return { ...await getDemoFamily(id), demo: true };
  if (await currentId() !== id) notFound();
  const [profile, children] = await Promise.all([
    authorized<Profile>("/api/responsavel/perfil"), authorized<Child[]>("/api/crianca"),
  ]);
  if (String(profile.id) !== id) notFound();
  return {
    demo: false, account: { id: profile.id, name: profile.nome, email: profile.email },
    settings: { name: profile.nome, notifications: { platform: false, reminders: false },
      accessibility: { largeText: false, highContrast: false, reducedMotion: false } },
    children: await Promise.all(children.map(child => childProfile(child, id))),
  };
});

