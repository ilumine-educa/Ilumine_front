import Link from "next/link";
import { IconCompass, IconHome } from "@tabler/icons-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        {/* Ilustração */}
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
          <IconCompass size={52} stroke={1.5} className="text-primary" />

          <span className="absolute -right-2 -top-1 rounded-lg bg-primary px-2 py-1 text-xs font-bold text-text-inverse">
            404
          </span>
        </div>

        {/* Mensagem */}
        <h1 className="font-heading text-3xl font-semibold text-text-primary">
          Ops! Caminho não encontrado.
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-text-secondary">
          Parece que essa página saiu para explorar! Não conseguimos encontrar o
          espaço que você está procurando.
        </p>

        {/* Ações */}
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="
              flex min-h-12 flex-1 items-center justify-center gap-2
              rounded-xl bg-primary px-5 py-3
              font-medium text-text-inverse
              transition hover:opacity-90 active:scale-95
            "
          >
            <IconHome size={19} />
            Ir para o início
          </Link>
        </div>

        <p className="mt-8 text-xs text-text-secondary">
          Ilumine • Um espaço para aprender e crescer.
        </p>
      </div>
    </main>
  );
}
