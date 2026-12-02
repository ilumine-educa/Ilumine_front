import { Suspense } from "react";
import { demoProfilePath, isLocalDemo } from "@/src/lib/demo/local";
import Link from "next/link";

import LoginForm from "./loginForm";
import { IconArrowRight } from "@tabler/icons-react";

type Params = Promise<{ expirada?: string }>;

async function LoginAccess({ searchParams }: { searchParams: Params }) {
  if (!await isLocalDemo()) return <>{(await searchParams).expirada === "1" && <p role="status">Sua sessão expirou. Entre novamente.</p>}<LoginForm /></>;
  return <Link href={demoProfilePath} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-text-inverse hover:bg-primary-hover">
    Entrar na demonstração local <IconArrowRight size={18} />
  </Link>;
}

export default function LoginPage({ searchParams }: { searchParams: Params }) {
  return (
    <>
      <div className="mb-8">
        <h2 className="font-heading text-3xl font-bold text-text-primary sm:text-4xl">
          Que bom ter você de volta!
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
          Entre na sua conta para continuar sua jornada com a Ilumine.
        </p>
      </div>

      <Suspense fallback={<p>Carregando…</p>}><LoginAccess searchParams={searchParams} /></Suspense>

      <div className="mt-8 border-t border-border pt-6 text-center">
        <p className="text-sm text-text-secondary">
          Ainda não tem uma conta?{" "}
          <Link
            href="/auth/cadastro"
            className="font-semibold text-primary hover:text-secondary-ink hover:underline"
          >
            Criar conta
          </Link>
        </p>
      </div>

      <Link
        href="/"
        className="mt-8 block text-center text-sm font-medium text-text-secondary transition-colors hover:text-primary"
      >
        Voltar para a página inicial
      </Link>
    </>
  );
}
