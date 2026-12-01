import type { ReactNode } from "react";
import { getFamily } from "@/src/lib/responsible/family";
import DashboardShell from "@/src/components/area-logged/responsible/dashboardShell";
import LumeChat from "@/src/components/lume/lumeChat";
import { askLume } from "@/src/lib/lume/actions";

export default async function ResponsibleLayout({ children, params }: { children: ReactNode; params: Promise<{ idResp: string }> }) {
  const { idResp } = await params;
  const { account, settings, demo } = await getFamily(idResp);
  return (
    <>
      <DashboardShell account={account} accessibility={settings.accessibility}>{children}</DashboardShell>
      <LumeChat key={account.id} context="responsible" askAction={demo ? undefined : askLume} />
    </>
  );
}
