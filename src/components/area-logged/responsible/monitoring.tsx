"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconActivity,
  IconArrowRight,
  IconCalendar,
  IconChartBar,
  IconClock,
  IconInfoCircle,
} from "@tabler/icons-react";
import type { ChildProfile } from "@/src/lib/responsible/types";
import type { MonitoringData, MonitoringDay, MonitoringPeriod } from "@/src/lib/responsible/monitoringTypes";
import { PageHeading, buttonClass, inputClass, panelClass } from "./dashboardUi";

const indicators = [
  { title: "Atividades realizadas", icon: IconActivity, color: "bg-success/10 text-success", note: "Tentativas concluídas no período." },
  { title: "Tempo de uso", icon: IconClock, color: "bg-primary-light/30 text-primary", note: "Tempo registrado nas atividades, descontadas as pausas." },
  { title: "Dias com atividade", icon: IconCalendar, color: "bg-secondary-light/40 text-secondary-ink", note: "Dias com pelo menos uma atividade concluída." },
];

const unavailableMessage = {
  "no-child": "Cadastre uma criança para consultar seus registros.",
  demo: "O monitoramento de atividades está indisponível na demonstração.",
  unavailable: "Não foi possível consultar o monitoramento agora.",
  "history-limit": "O histórico excede o limite de consulta. Os totais do período estão indisponíveis.",
};

function formatDuration(seconds: number) {
  if (seconds > 0 && seconds < 1) return "Menos de 1 s";
  const duration = Math.floor(seconds);
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor(duration / 60) % 60;
  const remaining = duration % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`, remaining && `${remaining} s`].filter(Boolean).join(" ") || "0 s";
}

export default function Monitoring({ profiles: children, responsibleId, childId, period, days, data }: {
  profiles: Pick<ChildProfile, "id" | "name" | "age">[];
  responsibleId: number;
  childId: string;
  period: MonitoringPeriod;
  days: MonitoringDay[];
  data: MonitoringData;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const child = children.find((item) => item.id === childId);
  const ready = data.status === "ready" ? data : null;
  const values = ready
    ? [ready.activityCount, ready.totalSeconds === null ? null : formatDuration(ready.totalSeconds), Object.keys(ready.countsByDay).length]
    : [null, null, null];
  const statusText = data.status === "ready"
    ? data.activityCount ? `Últimos ${period} dias` : `Sem registros nos últimos ${period} dias`
    : unavailableMessage[data.status];

  function changeFilters(selectedId: string, selectedPeriod: MonitoringPeriod, page = 1) {
    const filters = new URLSearchParams({ crianca: selectedId, periodo: selectedPeriod });
    if (page > 1) filters.set("pagina", String(page));
    startTransition(() => router.replace(`/dashboard/${responsibleId}?${filters}`, { scroll: false }));
  }
  return (
    <div className="@container space-y-5 sm:space-y-6 lg:[@media(height<48rem)]:space-y-4">
      <PageHeading
        title="Monitoramento"
        description="Um olhar atento para as descobertas, sem pressa para aprender. Acompanhe cada criança no seu próprio ritmo."
      />

      <section className={panelClass} aria-labelledby="monitor-filters-title">
        <div className="grid items-start gap-4 @min-[56rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] @min-[56rem]:items-center">
          <div>
            <h2 id="monitor-filters-title" className="font-heading text-xl sm:text-2xl">
              Filtros de monitoramento
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
              {children.length
                ? "Escolha uma criança para acompanhar seu espaço."
                : "Comece criando o primeiro perfil da sua família. Você pode personalizar os interesses e apoios de cada criança."}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-4">
            <label className="min-w-0 text-sm font-semibold" htmlFor="monitor-child">
              Criança
              <select
                id="monitor-child"
                value={childId}
                disabled={pending || !children.length}
                onChange={(event) => changeFilters(event.target.value, period)}
                className={`${inputClass} min-h-11`}
              >
                {!children.length && <option value="">Nenhuma criança cadastrada</option>}
                {children.map((item) => (
                  <option key={item.id} value={item.id}>{item.name} · {item.age} anos</option>
                ))}
              </select>
            </label>
            <label className="min-w-0 text-sm font-semibold" htmlFor="monitor-period">
              Período
              <select
                id="monitor-period"
                value={period}
                disabled={pending || !children.length}
                onChange={(event) => changeFilters(childId, event.target.value === "30" ? "30" : "7")}
                className={`${inputClass} min-h-11`}
              >
                <option value="7">Últimos 7 dias</option>
                <option value="30">Últimos 30 dias</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-primary-light/20 px-3 py-2.5 text-text-secondary">
          <IconInfoCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed" role="status">
            {pending
              ? "Carregando registros…"
              : "Os indicadores e o histórico usam a data de conclusão. A rotina exibe sempre os últimos 7 dias, no horário de Brasília."}
          </p>
        </div>
      </section>

      <section aria-labelledby="monitor-indicators-title">
        <h2 id="monitor-indicators-title" className="mb-3 font-heading text-xl sm:text-2xl">Indicadores</h2>
        <div className="grid gap-3 md:grid-cols-3 sm:gap-4" aria-live="polite" aria-busy={pending}>
          {indicators.map(({ title, icon: Icon, color, note }, index) => (
            <article key={title} className={`${panelClass} flex min-w-0 flex-col`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="pt-1 font-semibold leading-snug">{title}</h3>
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
                  <Icon aria-hidden="true" className="size-5" stroke={1.7} />
                </span>
              </div>
              <p aria-hidden={values[index] === null} className="mt-1 font-heading text-3xl leading-tight">{values[index] ?? "—"}</p>
              <p className="mt-1 text-sm font-medium text-text-secondary">{ready && values[index] === null ? "Duração incompleta no histórico" : statusText}</p>
              <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-secondary">{note}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-5 @min-[56rem]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className={panelClass} aria-labelledby="week-title" aria-busy={pending}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="week-title" className="font-heading text-xl sm:text-2xl">Rotina da semana</h2>
            <p className="rounded-lg bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
              Últimos 7 dias · {days[0].date} a {days[6].date}
            </p>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((day) => (
              <li key={day.key} className="grid min-w-0 justify-items-center gap-1 rounded-xl border border-border bg-background px-1 py-2.5 text-center">
                <span className="text-xs font-semibold text-text-secondary">{day.label}</span>
                <span aria-hidden="true" className="leading-none text-text-secondary">{ready ? ready.countsByDay[day.key] ?? 0 : "—"}</span>
                <span className="sr-only">{ready ? `${ready.countsByDay[day.key] ?? 0} atividades concluídas` : "Registros indisponíveis"}</span>
                <span className="text-xs tabular-nums text-text-secondary">{day.date}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary">
            A ausência de registros na plataforma não indica ausência de aprendizagem ou de atividades fora dela.
          </p>
        </section>

        <section className={panelClass} aria-labelledby="history-title" aria-busy={pending}>
          <h2 id="history-title" className="font-heading text-xl sm:text-2xl">Histórico de atividades</h2>
          <div className="mt-4 flex flex-wrap items-start gap-3 rounded-2xl border border-border bg-background p-4 sm:gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-light/30 text-primary">
              <IconChartBar className="size-5" stroke={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 basis-32">
              <h3 className="font-semibold [overflow-wrap:anywhere]">
                {child ? `Registros de ${child.name}` : "Vamos conhecer sua família?"}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                {child
                  ? statusText
                  : "Adicione uma criança para organizar seu perfil, interesses e preferências."}
              </p>
              {ready && ready.history.length > 0 && (
                <>
                  <ul className="mt-3 divide-y divide-border">
                    {ready.history.map((item) => (
                      <li key={item.id} className="py-2 text-sm first:pt-0">
                        <p className="font-medium [overflow-wrap:anywhere]">{item.name}</p>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary">
                          <time dateTime={item.finishedAt}>{item.dateLabel}</time>
                          <span>{item.seconds === null ? "Duração indisponível" : formatDuration(item.seconds)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {ready.historyPages > 1 && (
                    <nav aria-label="Páginas do histórico" className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <button type="button" className="min-h-11 rounded-lg border border-border px-2 disabled:opacity-50"
                        disabled={pending || ready.historyPage === 1}
                        onClick={() => changeFilters(childId, period, ready.historyPage - 1)}>
                        Anterior
                      </button>
                      <span>Página {ready.historyPage} de {ready.historyPages}</span>
                      <button type="button" className="min-h-11 rounded-lg border border-border px-2 disabled:opacity-50"
                        disabled={pending || ready.historyPage === ready.historyPages}
                        onClick={() => changeFilters(childId, period, ready.historyPage + 1)}>
                        Próxima
                      </button>
                    </nav>
                  )}
                </>
              )}
              <Link
                className={`${buttonClass} mt-4 max-w-full text-center`}
                href={child
                  ? `/escolher-jogo/${responsibleId}/${child.id}/comunicacao`
                  : `/dashboard/${responsibleId}/filhos?novo=1`}
              >
                {child ? "Explorar comunicação" : "Adicionar criança"}
                <IconArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
