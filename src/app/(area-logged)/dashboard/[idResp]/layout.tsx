import type { ReactNode } from "react";
import { getFamily } from "@/src/lib/responsible/family";
import DashboardShell from "@/src/components/area-logged/responsible/dashboardShell";

export default async function ResponsibleLayout({ children, params }: { children: ReactNode; params: Promise<{ idResp: string }> }) {
  const { idResp } = await params;
  const { account, settings } = await getFamily(idResp);
  return <DashboardShell account={account} accessibility={settings.accessibility}>{children}</DashboardShell>;
}
