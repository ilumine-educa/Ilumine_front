"use client";

import { useActionState } from "react";
import { updateProfile } from "@/src/lib/responsible/actions";
import Link from "next/link";
import { IconShieldCheck } from "@tabler/icons-react";
import type { AccountSettings, PublicAccount } from "@/src/lib/responsible/types";
import { PageHeading, PreferenceToggle, buttonClass, inputClass, panelClass } from "./dashboardUi";

export default function SettingsForm({ account, settings, demo }: { demo: boolean; account: PublicAccount; settings: AccountSettings }) {
  const [message, action, pending] = useActionState(updateProfile.bind(null, String(account.id)), "");
  return <>
    <PageHeading title="Configurações" description="Seu espaço, do seu jeito. Cuide da conta e escolha como prefere usar a área do responsável." />
    <form action={action} className="space-y-6">
      <fieldset className="space-y-6 disabled:opacity-60">
        <legend className="sr-only">Configurações da conta</legend>
        <section className={panelClass} aria-labelledby="account-title">
          <h2 id="account-title" className="font-heading text-2xl">Conta do responsável</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2"><label className="text-sm font-medium">Seu nome<input name="name" autoComplete="name" defaultValue={settings.name} required maxLength={100} className={inputClass} /></label><label className="text-sm font-medium">E-mail da conta<input type="email" name="email" required maxLength={254} defaultValue={account.email} className={`${inputClass} opacity-80`} aria-describedby="account-note" /></label></div>
          <p id="account-note" className="mt-4 text-xs leading-relaxed text-text-secondary">Atualize o nome e o e-mail da sua conta.</p>
        </section>
        <fieldset disabled className="grid gap-6 xl:grid-cols-2">
          <section className={panelClass} aria-labelledby="notifications-title"><h2 id="notifications-title" className="font-heading text-2xl">Notificações</h2><p className="mb-5 mt-3 text-sm leading-relaxed text-text-secondary">Preferências indisponíveis. O envio de notificações e lembretes ainda não está disponível.</p><div className="space-y-3"><PreferenceToggle name="platform" title="Novidades da plataforma" description="Preferência por receber atualizações da Ilumine." defaultChecked={settings.notifications.platform} /><PreferenceToggle name="reminders" title="Lembretes de atividades" description="Preferência por receber lembretes no futuro." defaultChecked={settings.notifications.reminders} /></div></section>
          <section className={panelClass} aria-labelledby="privacy-title"><span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-success/10 text-success"><IconShieldCheck aria-hidden="true" className="size-6" /></span><h2 id="privacy-title" className="font-heading text-2xl">Privacidade e dados</h2><p className="mt-3 text-sm leading-relaxed text-text-secondary">Os perfis desta área pertencem à sua conta. Não há compartilhamento com outras contas ou profissionais nesta versão.</p><p className="mt-3 text-xs leading-relaxed text-text-secondary">Exportação e exclusão de conta ainda não estão disponíveis.</p><Link href="/termos-e-privacidade" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Consultar política de privacidade</Link></section>
        </fieldset>
        <fieldset disabled className={panelClass} aria-labelledby="accessibility-title"><h2 id="accessibility-title" className="font-heading text-2xl">Acessibilidade para você</h2><p className="mb-5 mt-3 text-sm leading-relaxed text-text-secondary">As preferências da conta do responsável ainda não podem ser salvas. Para ajustar texto, tema e áudio de uma criança, abra o perfil na seção Filhos.</p><div className="grid gap-3 xl:grid-cols-2"><PreferenceToggle name="highContrast" title="Maior contraste" description="Reforça textos secundários e bordas." defaultChecked={settings.accessibility.highContrast} /><PreferenceToggle name="largeText" title="Texto ampliado" description="Aumenta textos, campos e controles desta área." defaultChecked={settings.accessibility.largeText} /><PreferenceToggle name="reducedMotion" title="Reduzir movimentos" description="Desativa transições e animações desta área." defaultChecked={settings.accessibility.reducedMotion} /></div><p className="mt-5 text-xs text-text-secondary">Idioma: Português (Brasil). A preferência de redução de movimento do seu dispositivo também é respeitada.</p></fieldset>
      </fieldset>
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"><p role="status" aria-live="polite" className="text-sm leading-relaxed">{demo ? "Demonstração local. As alterações não serão salvas." : message}</p><button disabled={demo || pending} type="submit" className={`${buttonClass} shrink-0`}>{pending ? "Salvando…" : "Salvar configurações"}</button></div>
    </form>
  </>;
}
