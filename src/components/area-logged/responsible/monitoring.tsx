"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconActivity,
  IconArrowRight,
  IconCalendar,
  IconChartBar,
  IconClock,
  IconInfoCircle,
} from "@tabler/icons-react";
import type { ChildProfile } from "@/src/lib/responsible/types";
import { PageHeading, buttonClass, inputClass, panelClass } from "./dashboardUi";

const indicators = [
  { title: "Atividades realizadas", icon: IconActivity, color: "bg-success/10 text-success", note: "As descobertas terão seu espaço aqui." },
  { title: "Tempo de uso", icon: IconClock, color: "bg-primary-light/30 text-primary", note: "Ainda não há duração registrada." },
  { title: "Dias com atividade", icon: IconCalendar, color: "bg-secondary-light/40 text-secondary-ink", note: "Cada dia é uma nova oportunidade." },
];

export default function Monitoring({ profiles: children, responsibleId, today }: { profiles: ChildProfile[]; responsibleId: number; today: string }) {
  const [selectedId, setSelectedId] = useState(children[0]?.id ?? "");
  const [period, setPeriod] = useState("7");
  // Se a lista mudar (criança removida), cai para o primeiro perfil válido.
  const childId = children.some((item) => item.id === selectedId)
    ? selectedId
    : children[0]?.id ?? "";
  const child = children.find((item) => item.id === childId);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T12:00:00`);
    date.setDate(date.getDate() - 6 + index);
    return { label: date.toLocaleDateString("pt-BR", { weekday: "short" }), date: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) };
  });
  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeading
        title="Monitoramento"
        description="Um olhar atento para as descobertas, sem pressa para aprender. Acompanhe cada criança no seu próprio ritmo."
      />

      <section className={panelClass} aria-labelledby="monitor-filters-title">
        <h2 id="monitor-filters-title" className="font-heading text-xl sm:text-2xl">
          Filtros de monitoramento
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-text-secondary">
          {children.length
            ? "Escolha uma criança para acompanhar seu espaço."
            : "Comece criando o primeiro perfil da sua família. Você pode personalizar os interesses e apoios de cada criança."}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-4">
          <label className="min-w-0 text-sm font-semibold" htmlFor="monitor-child">
            Criança
            <select
              id="monitor-child"
              value={childId}
              disabled={!children.length}
              onChange={(event) => setSelectedId(event.target.value)}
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
              onChange={(event) => setPeriod(event.target.value)}
              className={`${inputClass} min-h-11`}
            >
              <option value="7">Últimos 7 dias</option>
              <option value="30">Últimos 30 dias</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-primary-light/20 px-3 py-2.5 text-text-secondary">
          <IconInfoCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed">
            A coleta de atividades e tempo de uso ainda não está integrada. Nenhum resultado é estimado ou gerado automaticamente. O gráfico de rotina exibe sempre os últimos 7 dias.
          </p>
        </div>
      </section>

      <section aria-labelledby="monitor-indicators-title">
        <h2 id="monitor-indicators-title" className="mb-3 font-heading text-xl sm:text-2xl">Indicadores</h2>
        <div className="grid gap-3 md:grid-cols-3 sm:gap-4" aria-live="polite">
          {indicators.map(({ title, icon: Icon, color, note }) => (
            <article key={title} className={`${panelClass} flex min-w-0 flex-col`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="pt-1 font-semibold leading-snug">{title}</h3>
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
                  <Icon aria-hidden="true" className="size-5" stroke={1.7} />
                </span>
              </div>
              <p aria-hidden="true" className="mt-1 font-heading text-3xl leading-tight">—</p>
              <p className="mt-1 text-sm font-medium text-text-secondary">Sem registros nos últimos {period} dias</p>
              <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-secondary">{note}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className={panelClass} aria-labelledby="week-title">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="week-title" className="font-heading text-xl sm:text-2xl">Rotina da semana</h2>
            <p className="rounded-lg bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-secondary">
              Últimos 7 dias · {days[0].date} a {days[6].date}
            </p>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {days.map((day) => (
              <li key={day.date} className="grid min-w-0 justify-items-center gap-1 rounded-xl border border-border bg-background px-1 py-2.5 text-center">
                <span className="text-xs font-semibold text-text-secondary">{day.label}</span>
                <span aria-hidden="true" className="leading-none text-text-secondary">—</span>
                <span className="sr-only">Sem registros</span>
                <span className="text-xs tabular-nums text-text-secondary">{day.date}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-text-secondary">
            A ausência de registros na plataforma não indica ausência de aprendizagem ou de atividades fora dela.
          </p>
        </section>

        <section className={panelClass} aria-labelledby="history-title">
          <h2 id="history-title" className="font-heading text-xl sm:text-2xl">Histórico de atividades</h2>
          <div className="mt-4 flex flex-wrap items-start gap-3 rounded-2xl border border-border bg-background p-4 sm:gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-light/30 text-primary">
              <IconChartBar className="size-5" stroke={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 basis-32">
              <h3 className="font-semibold [overflow-wrap:anywhere]">
                {child ? `O espaço de ${child.name} está pronto` : "Vamos conhecer sua família?"}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                {child
                  ? "Você já pode acessar a atividade de comunicação. O registro automático do histórico será disponibilizado em uma próxima etapa."
                  : "Adicione uma criança para organizar seu perfil, interesses e preferências."}
              </p>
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
