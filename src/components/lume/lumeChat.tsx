"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { IconLoader2, IconMessageCircle, IconMinus, IconSend, IconX } from "@tabler/icons-react";

import { LUME_MESSAGE_LIMIT, type LumeResult } from "@/src/lib/lume/types";
import styles from "./lumeChat.module.css";

type LumeContext = "visitor" | "responsible";

const questions = {
  visitor: [
    "O que é o Ilumine.Educa?",
    "Como funcionam as trilhas de aprendizagem?",
    "Quais recursos de acessibilidade estão disponíveis?",
  ],
  responsible: [
    "Como acompanho as atividades da minha criança?",
    "Como ajusto as preferências de acessibilidade?",
    "Como posso escolher uma atividade na trilha?",
  ],
};

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const headerButton = `grid size-11 shrink-0 place-items-center rounded-xl text-text-secondary hover:bg-surface-secondary ${focusRing}`;

type LumeTurn = { question: string; answer: string };

export default function LumeChat({
  context,
  askAction,
}: {
  context: LumeContext;
  askAction?: (question: string) => Promise<LumeResult>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<LumeTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [retryAfterMs, setRetryAfterMs] = useState<number>();
  const dialogId = useId();
  const launcher = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const inFlight = useRef<{ discarded: boolean } | null>(null);
  const canSend = context === "responsible" && Boolean(askAction);

  useEffect(() => {
    if (open) title.current?.focus();
  }, [open]);

  useEffect(() => {
    const log = conversation.current;
    if (log && (turns.length > 0 || pending)) log.scrollTop = log.scrollHeight;
  }, [open, turns.length, pending]);

  useEffect(() => {
    if (retryAfterMs === undefined) return;
    const timer = window.setTimeout(() => setRetryAfterMs(undefined), retryAfterMs);
    return () => window.clearTimeout(timer);
  }, [retryAfterMs]);

  function minimize() {
    setOpen(false);
    launcher.current?.focus();
  }

  function close() {
    if (inFlight.current) inFlight.current.discarded = true;
    setDraft("");
    setTurns([]);
    setError("");
    minimize();
  }

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!canSend || !askAction || !question || inFlight.current || retryAfterMs !== undefined) return;

    const request = { discarded: false };
    inFlight.current = request;
    setPending(true);
    setError("");

    try {
      const result = await askAction(question);
      if (!result.ok && result.retryAfterMs !== undefined) {
        setRetryAfterMs(result.retryAfterMs);
      }
      if (request.discarded) return;

      if (result.ok) {
        setTurns((previous) => [...previous, { question, answer: result.answer }]);
        setDraft("");
      } else {
        setError(result.error);
      }
    } catch {
      if (!request.discarded) setError("Não foi possível enviar a pergunta agora. Tente novamente.");
    } finally {
      inFlight.current = null;
      setPending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      minimize();
    }
  }

  return (
    <div className={styles.widget}>
      <button
        ref={launcher}
        type="button"
        aria-label={open ? "Minimizar chat do Lume" : "Abrir chat do Lume"}
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-text-inverse shadow-lg hover:bg-primary-hover ${focusRing}`}
        onClick={() => open ? minimize() : setOpen(true)}
      >
        <IconMessageCircle size={21} aria-hidden="true" />
        Lume
      </button>

      {open && (
        <section
          id={dialogId}
          role="dialog"
          aria-labelledby={`${dialogId}-title`}
          onKeyDown={handleKeyDown}
          className={`${styles.panel} flex flex-col rounded-3xl border border-border bg-surface text-text-primary`}
        >
          <header className="flex shrink-0 items-center gap-2.5 rounded-t-3xl border-b border-border bg-surface px-3 py-2">
            <Image src="/lume-logo.png" alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
            <div className="min-w-0 flex-1">
              <h2 ref={title} tabIndex={-1} id={`${dialogId}-title`} className="font-heading text-xl leading-tight">
                Lume
              </h2>
              <p className="text-xs text-text-secondary">Assistente LumeAI</p>
            </div>
            <div className="flex">
              <button type="button" aria-label="Minimizar chat" className={headerButton} onClick={minimize}>
                <IconMinus size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Fechar chat" className={headerButton} onClick={close}>
                <IconX size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div ref={conversation} className={`${styles.conversation} min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4`}>
            <div role="log" aria-label="Conversa com o Lume" className="space-y-3">
              <p className="rounded-2xl bg-surface-secondary px-3.5 py-3 text-sm leading-relaxed">
                <strong className="block font-semibold">Olá, eu sou o Lume!</strong>
                {context === "responsible"
                  ? "Este espaço é para suas dúvidas sobre atividades, acompanhamento e acessibilidade."
                  : "Este espaço é para conhecer o Ilumine.Educa e tirar dúvidas sobre a plataforma."}
              </p>
              {turns.map((turn, index) => (
                <div key={index} className="space-y-3">
                  <p className="ml-auto max-w-[88%] whitespace-pre-wrap rounded-2xl bg-primary-light/40 px-3.5 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
                    <span className="sr-only">Você: </span>
                    {turn.question}
                  </p>
                  <p className="mr-auto max-w-[95%] whitespace-pre-wrap rounded-2xl bg-surface-secondary px-3.5 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
                    <span className="sr-only">Lume: </span>
                    {turn.answer}
                  </p>
                </div>
              ))}
              {pending && draft.trim() && (
                <p className="ml-auto max-w-[88%] whitespace-pre-wrap rounded-2xl bg-primary-light/40 px-3.5 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
                  <span className="sr-only">Você: </span>
                  {draft.trim()}
                </p>
              )}
            </div>
            {turns.length === 0 && !pending && (
              <>
                <h3 className="mb-2 mt-4 text-xs font-semibold text-text-secondary">Sugestões de perguntas</h3>
                <ul className="space-y-2">
                  {questions[context].map((question) => (
                    <li key={question}>
                      <button
                        type="button"
                        className={`min-h-11 w-full rounded-xl border border-border px-3 py-2 text-left text-xs leading-relaxed text-text-primary hover:bg-surface-secondary ${focusRing}`}
                        onClick={() => {
                          setDraft(question);
                          setError("");
                          composer.current?.focus();
                        }}
                      >
                        {question}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <form onSubmit={sendQuestion} className="shrink-0 rounded-b-3xl border-t border-border bg-surface px-3 py-3">
            <label htmlFor={`${dialogId}-draft`} className="sr-only">{canSend ? "Pergunta para o Lume" : "Rascunho da pergunta"}</label>
            <div className="flex items-end gap-2">
              <textarea
                ref={composer}
                id={`${dialogId}-draft`}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError("");
                }}
                readOnly={pending}
                maxLength={LUME_MESSAGE_LIMIT}
                rows={2}
                placeholder="Escreva sua pergunta"
                aria-describedby={`${dialogId}-note`}
                className={`min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-base placeholder:text-text-secondary ${focusRing}`}
              />
              <button
                type="submit"
                disabled={!canSend || !draft.trim() || pending || retryAfterMs !== undefined}
                aria-label="Enviar pergunta"
                className={`grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-text-inverse enabled:hover:bg-primary-hover disabled:bg-surface-secondary disabled:text-text-secondary ${focusRing}`}
              >
                {pending
                  ? <IconLoader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" />
                  : <IconSend size={18} aria-hidden="true" />}
              </button>
            </div>
            <p id={`${dialogId}-note`} className="mt-2 text-xs leading-relaxed text-text-secondary">
              {canSend
                ? "Evite incluir dados pessoais ou sensíveis."
                : context === "responsible"
                  ? "O envio está indisponível na demonstração."
                  : "O envio de perguntas será disponibilizado em breve."}
            </p>
            {pending && <p role="status" className="mt-2 text-xs text-text-secondary">Aguardando resposta do Lume…</p>}
            {(retryAfterMs !== undefined || error) && (
              <p role="alert" className="mt-2 text-xs leading-relaxed text-text-primary">
                {retryAfterMs !== undefined
                  ? "O limite de uso do Lume foi atingido. O envio será liberado após o tempo de espera."
                  : error}
              </p>
            )}
          </form>
        </section>
      )}
    </div>
  );
}
