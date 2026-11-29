import { signOut } from "@/src/app/auth/login/actions";
import { IconLogout } from "@tabler/icons-react";

export default function LogoutButton() {
  return <form action={signOut}><button type="submit" className="flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-text-secondary hover:bg-surface-secondary hover:text-error">
    <IconLogout className="size-5" aria-hidden="true" /> Sair
  </button></form>;
}
