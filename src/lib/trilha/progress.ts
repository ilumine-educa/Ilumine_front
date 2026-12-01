import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getFamily } from "@/src/lib/responsible/family";
import { ApiError, authorized } from "@/src/lib/responsible/api";
import { disciplines, isSubject, type Subject } from "./lessons";

type ApiId = number | string;
type CatalogDiscipline = { id: ApiId; nome: string };
type CatalogPhase = { id: ApiId; disciplinaId: ApiId; nome: string };
type CatalogActivity = { id: ApiId; faseId: ApiId; disciplinaId: ApiId; criancaId: ApiId | null; nome: string };
type Progress = { criancaId: ApiId; atividadesConcluidas: { atividadeId: ApiId; faseId: ApiId; disciplinaId: ApiId }[] };

class CatalogUnavailable extends Error {}

function catalogId(value: ApiId) {
  const id = String(value);
  if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2_147_483_647) throw new Error("Identificador inválido no catálogo.");
  return id;
}

function unique<T>(items: T[], matches: (item: T) => boolean): T {
  const result = items.filter(matches);
  if (result.length !== 1) throw new CatalogUnavailable("Catálogo da trilha indisponível ou ambíguo.");
  return result[0];
}

const loadCatalog = cache(async (subject: Subject) => {
  const course = disciplines[subject];
  const [courses, activities] = await Promise.all([
    authorized<CatalogDiscipline[]>("/api/disciplina"),
    authorized<CatalogActivity[]>("/api/atividade"),
  ]);
  const disciplineId = catalogId(unique(courses, item => item.nome === course.name).id);
  const phases = await authorized<CatalogPhase[]>(`/api/disciplina/${disciplineId}/fases`);

  return course.phases.map(({ label }) => {
    const phase = unique(phases, item => String(item.disciplinaId) === disciplineId && item.nome === label);
    const phaseId = catalogId(phase.id);
    const activity = unique(activities, item => item.criancaId === null && String(item.faseId) === phaseId &&
      String(item.disciplinaId) === disciplineId && item.nome === course.game);
    return { disciplineId, phaseId, activityId: catalogId(activity.id) };
  });
});

export const loadTrail = cache(async (idResp: string, idKid: string, slug: string) => {
  const family = await getFamily(idResp);
  const child = family.children.find(item => item.responsibleId === idResp && item.id === idKid);
  if (!child || !isSubject(slug)) notFound();
  if (family.demo) return { child, subject: slug, completed: 0, catalog: null };

  const data = await Promise.all([
    loadCatalog(slug),
    authorized<Progress>(`/api/crianca/${catalogId(idKid)}/progresso`),
  ]).catch((error: unknown) => {
    if (error instanceof CatalogUnavailable || (error instanceof ApiError && error.status === 404)) return null;
    throw error;
  });
  if (!data) return { child, subject: slug, completed: null, catalog: null };
  const [catalog, progress] = data;
  if (String(progress.criancaId) !== idKid || !Array.isArray(progress.atividadesConcluidas)) {
    throw new Error("Progresso da criança inválido.");
  }
  const completedActivities = new Set(progress.atividadesConcluidas.map(item =>
    `${item.disciplinaId}/${item.faseId}/${item.atividadeId}`,
  ));
  const firstIncomplete = catalog.findIndex(({ disciplineId, phaseId, activityId }) =>
    !completedActivities.has(`${disciplineId}/${phaseId}/${activityId}`),
  );
  return { child, subject: slug, completed: firstIncomplete === -1 ? catalog.length : firstIncomplete, catalog };
});
