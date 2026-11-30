"use client";
import { useActionState } from "react";
import Link from "next/link";
import AuthField from "@/src/components/reusable/auth/authField";
import { signIn } from "./actions";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
      <form action={action} className="space-y-5">
        <fieldset disabled={pending} className="space-y-5">
          <AuthField
            label="E-mail"
            name="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
          />

          <div>
            <AuthField
              label="Senha"
              name="password"
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
            />

            <div className="mt-3 flex justify-end">
              <Link
                href="/auth/recuperar-senha"
                className="text-xs font-semibold text-primary transition-colors hover:text-secondary-ink hover:underline"
              >
                Esqueceu sua senha?
              </Link>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-text-secondary">
            <input
              type="checkbox"
              name="remember"
              className="size-4 accent-primary"
            />
            Manter conectado
          </label>
        </fieldset>
        <p role="alert" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{error}</p>
        <button disabled={pending} className="min-h-12 w-full rounded-xl bg-primary font-semibold text-text-inverse disabled:cursor-wait disabled:opacity-60">{pending ? "Entrando…" : "Entrar"}</button>
      </form>
  );
}
