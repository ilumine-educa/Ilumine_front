import "server-only";

import { ApiError, authorized } from "./api";
import type { MonitoringData, MonitoringDay, MonitoringPeriod } from "./monitoringTypes";

const TIME_ZONE = "America/Sao_Paulo";
const API_PAGE_SIZE = 100;
const MAX_API_PAGES = 10;
const HISTORY_PAGE_SIZE = 5;

type UsageRecord = {
  id: string | number;
  criancaId: string | number;
  atividade: string;
  fimAtividade: string;
  tempoUso: string;
};

type UsagePage = { itens: UsageRecord[]; pagina: string | number; temMais: boolean };

const calendarDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
});
const shortDay = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "2-digit", month: "2-digit" });
const weekday = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "short" });
const localDateTime = new Intl.DateTimeFormat("pt-BR", { timeZone: TIME_ZONE, dateStyle: "short", timeStyle: "short" });

function dateBefore(today: string, days: number) {
  const date = new Date(`${today}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

export function getMonitoringWeek(now: Date): MonitoringDay[] {
  const today = calendarDate.format(now);
  return Array.from({ length: 7 }, (_, index) => {
    const date = dateBefore(today, 6 - index);
    return { key: date.toISOString().slice(0, 10), label: weekday.format(date), date: shortDay.format(date) };
  });
}

function usageSeconds(value: unknown) {
  if (typeof value !== "string") return null;
  const match = /^(\d{2}):([0-5]\d):([0-5]\d)(?:\.(\d{1,7}))?$/.exec(value);
  if (!match) return null;
  const [, hours, minutes, seconds, fraction] = match;
  return 3600 * Number(hours) + 60 * Number(minutes) + Number(seconds) + (fraction ? Number(`0.${fraction}`) : 0);
}

export async function readMonitoring(
  childId: string,
  period: MonitoringPeriod,
  requestedPage: number,
  now: Date,
): Promise<MonitoringData> {
  if (!/^[1-9]\d{0,9}$/.test(childId) || Number(childId) > 2_147_483_647) return { status: "unavailable" };

  const firstDay = dateBefore(calendarDate.format(now), Number(period) - 1).toISOString().slice(0, 10);
  const records = new Map<string, { id: string; name: string; finishedAt: string; timestamp: number; day: string; seconds: number | null }>();
  let hasMore = true;
  try {
    // O contrato pagina por quantidade e não garante ordem nem filtro por data.
    // Não publicar totais de um histórico que só foi lido parcialmente.
    for (let page = 1; page <= MAX_API_PAGES && hasMore; page++) {
      const result = await authorized<UsagePage>(`/api/crianca/${childId}/dados-uso?pagina=${page}&tamanhoPagina=${API_PAGE_SIZE}`);
      if (!result || !Array.isArray(result.itens) || String(result.pagina) !== String(page) ||
          typeof result.temMais !== "boolean" || (result.temMais && result.itens.length === 0)) {
        return { status: "unavailable" };
      }

      for (const item of result.itens) {
        if (!item || String(item.criancaId) !== childId || !/^[1-9]\d{0,9}$/.test(String(item.id)) ||
            typeof item.fimAtividade !== "string" || !/(?:Z|[+-]\d{2}:\d{2})$/i.test(item.fimAtividade)) {
          return { status: "unavailable" };
        }
        const timestamp = Date.parse(item.fimAtividade);
        if (!Number.isFinite(timestamp)) return { status: "unavailable" };
        if (timestamp > now.getTime()) continue;
        const day = calendarDate.format(timestamp);
        if (day < firstDay) continue;

        const id = String(item.id);
        records.set(id, {
          id,
          name: typeof item.atividade === "string" && item.atividade.trim() ? item.atividade : "Nome indisponível",
          timestamp,
          finishedAt: new Date(timestamp).toISOString(),
          day,
          seconds: usageSeconds(item.tempoUso),
        });
      }
      hasMore = result.temMais;
    }
  } catch (error) {
    if (error instanceof ApiError) return { status: "unavailable" };
    throw error;
  }
  if (hasMore) return { status: "history-limit" };

  const history = [...records.values()].sort((a, b) => b.timestamp - a.timestamp || Number(b.id) - Number(a.id));
  const countsByDay: Record<string, number> = {};
  let totalSeconds: number | null = 0;
  for (const { day, seconds } of history) {
    countsByDay[day] = (countsByDay[day] ?? 0) + 1;
    totalSeconds = totalSeconds === null || seconds === null ? null : totalSeconds + seconds;
  }
  const historyPages = Math.max(1, Math.ceil(history.length / HISTORY_PAGE_SIZE));
  const historyPage = Math.min(historyPages, requestedPage);
  const pageStart = (historyPage - 1) * HISTORY_PAGE_SIZE;

  return {
    status: "ready",
    activityCount: history.length,
    totalSeconds,
    countsByDay,
    historyPage,
    historyPages,
    history: history.slice(pageStart, pageStart + HISTORY_PAGE_SIZE).map(({ id, name, finishedAt, timestamp, seconds }) => ({
      id, name, finishedAt, seconds, dateLabel: localDateTime.format(timestamp),
    })),
  };
}
