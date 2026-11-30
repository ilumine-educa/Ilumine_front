"use client";

import { useActionState } from "react";
import { registerAccount } from "./actions";
import styles from "./cadastro.module.css";
import Link from "next/link";

import AuthField from "@/src/components/reusable/auth/authField";

import { IconArrowRight } from "@tabler/icons-react";

export default function CadastroPage() {
  const [state, action, pending] = useActionState(registerAccount, { success: false, message: "" });
  return (
    <>
      <div className="mb-4 text-center md:mb-8">
        <h2 className="font-heading text-3xl font-bold text-text-primary sm:text-4xl">
          Vamos começar?
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-text-secondary sm:text-base md:mt-3">
          Crie sua conta e faça parte de uma aprendizagem mais inclusiva.
        </p>
      </div>

      <form action={action} className={`${styles.form} flex flex-col gap-3 md:block md:space-y-5`}>
        <AuthField label="Nome completo" name="name" placeholder="Seu nome completo" autoComplete="name" maxLength={100} />
        <AuthField
          label="E-mail"
          name="email"
          type="email"
          placeholder="seuemail@exemplo.com"
          autoComplete="email"
          maxLength={254}
        />

        <AuthField
          label="Senha"
          name="password"
          type="password"
          placeholder="Crie uma senha"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
        />

        <AuthField
          label="Confirmar senha"
          name="confirmPassword"
          type="password"
          placeholder="Digite sua senha novamente"
          autoComplete="new-password"
          minLength={12}
          maxLength={128}
        />

        <p className="text-xs leading-relaxed text-text-secondary">
          Use pelo menos 12 caracteres, combinando letras maiúsculas e minúsculas,
          números ou símbolos.
        </p>

        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-text-secondary">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />

          <span>
            Li e concordo com os{" "}
            <Link
              href="/termos-e-privacidade"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:text-secondary-ink hover:underline"
            >
              Termos de Uso e Política de Privacidade
            </Link>
            .
          </span>
        </label>

        {state.success ? (
          <div role="status" aria-live="polite" className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-text-primary">
            <p className="font-semibold">{state.message}</p>
            <Link href="/auth/login" className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
              Entrar na minha conta
            </Link>
          </div>
        ) : (
          <p role="status" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{state.message}</p>
        )}
        <button
          disabled={pending || state.success}
          type="submit"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-text-inverse transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Cadastrando…" : state.success ? "Conta criada" : "Criar minha conta"}
          <IconArrowRight size={18} />
        </button>
      </form>

      <div className="mt-4 border-t border-border pt-3 text-center md:mt-8 md:pt-6">
        <p className="text-sm text-text-secondary">
          Já possui uma conta?{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-primary hover:text-secondary-ink hover:underline"
          >
            Fazer login
          </Link>
        </p>
      </div>

      <Link
        href="/"
        className="mt-3 text-center text-sm font-medium text-text-secondary hover:text-primary md:mt-8"
      >
        Voltar para a página inicial
      </Link>
    </>
  );
}
