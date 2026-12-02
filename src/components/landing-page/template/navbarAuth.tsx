import Link from "next/link";
import { IconUserCircle } from "@tabler/icons-react";

import { getSessionAccount } from "@/src/lib/responsible/session";

type NavbarAuthVariant = "desktop" | "mobile";

type Account = {
  id: string;
  name: string;
};

const loginClass: Record<NavbarAuthVariant, string> = {
  desktop:
    "inline-flex items-center justify-center whitespace-nowrap rounded-full border border-secondary px-5 py-2.5 text-secondary-ink transition-all duration-200 hover:bg-secondary hover:text-on-secondary",
  mobile:
    "flex items-center justify-center rounded-full border border-secondary px-5 py-3 font-semibold text-secondary-ink transition-colors hover:bg-secondary hover:text-on-secondary",
};

const signupClass: Record<NavbarAuthVariant, string> = {
  desktop:
    "inline-flex items-center justify-center whitespace-nowrap rounded-full bg-secondary px-5 py-2.5 text-on-secondary transition-all duration-200 hover:bg-secondary-hover hover:shadow-md",
  mobile:
    "flex items-center justify-center rounded-full bg-secondary px-5 py-3 font-semibold text-on-secondary transition-colors hover:bg-secondary-hover",
};

const greetingClass: Record<NavbarAuthVariant, string> = {
  desktop:
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-secondary px-5 py-2.5 text-on-secondary transition-all duration-200 hover:bg-secondary-hover hover:shadow-md",
  mobile:
    "flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-3 font-semibold text-on-secondary transition-colors hover:bg-secondary-hover",
};

export function NavbarAuthLinks({
  account,
  variant,
}: {
  account: Account | null;
  variant: NavbarAuthVariant;
}) {
  if (!account) {
    return (
      <>
        <Link href="/auth/login" className={loginClass[variant]}>
          Entrar
        </Link>
        <Link href="/auth/cadastro" className={signupClass[variant]}>
          Criar Conta
        </Link>
      </>
    );
  }

  const firstName = account.name.trim().split(/\s+/)[0] || account.name;

  return (
    <Link
      href={`/escolha-perfil/${account.id}`}
      className={greetingClass[variant]}
      aria-label={`Olá, ${firstName}. Ir para a escolha de perfil.`}
    >
      <IconUserCircle size={20} aria-hidden="true" />
      Olá, {firstName}
    </Link>
  );
}

export async function NavbarAuth({ variant }: { variant: NavbarAuthVariant }) {
  return <NavbarAuthLinks account={await getSessionAccount()} variant={variant} />;
}
