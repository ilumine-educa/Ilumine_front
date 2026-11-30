
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  IconAlertCircle,
  IconLoader2,
  IconRefresh,
  IconHome,
} from "@tabler/icons-react";

export default function DashboardError({
  reset,
}: {
  reset: () => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  function handleRetry() {
    setIsLoading(true);
    reset();
  }

  function handleHome() {
    router.push("/");
  }

  return (
    <main className="flex min-h-[70vh] w-full flex-col items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col items-center text-center">

        {/* Ícone */}
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
          <IconAlertCircle
            size={34}
            stroke={1.7}
            className="text-red-500"
          />
        </div>

        {/* Mensagem */}
        <h1 className="font-heading text-2xl font-semibold text-text-primary sm:text-3xl">
          Ops! Algo deu errado.
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-secondary">
          Não foi possível abrir seu espaço neste momento.
          Mas não se preocupe, seus dados continuam seguros.
        </p>

        {/* Ações */}
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">

          {/* Tentar novamente */}
          <button
            type="button"
            onClick={handleRetry}
            disabled={isLoading}
            className="
              flex min-h-12 flex-1 items-center justify-center gap-2
              rounded-xl bg-primary px-5 py-3
              font-medium text-text-inverse
              transition-all duration-200
              hover:opacity-90 active:scale-95
              disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            {isLoading ? (
              <>
                <IconLoader2 size={19} className="animate-spin" />
                Tentando novamente...
              </>
            ) : (
              <>
                <IconRefresh size={19} />
                Tentar novamente
              </>
            )}
          </button>

          {/* Voltar ao início */}
          <button
            type="button"
            onClick={handleHome}
            disabled={isLoading}
            className="
              flex min-h-12 flex-1 items-center justify-center gap-2
              rounded-xl border border-border bg-surface px-5 py-3
              font-medium text-text-primary
              transition-all duration-200
              hover:bg-surface/80 active:scale-95
              disabled:cursor-not-allowed disabled:opacity-60
            "
          >
            <IconHome size={19} />
            Ir para o início
          </button>
        </div>

        <p className="mt-6 text-xs text-text-secondary">
          Se o problema persistir, tente novamente em alguns instantes.
        </p>
      </div>
    </main>
  );
}
