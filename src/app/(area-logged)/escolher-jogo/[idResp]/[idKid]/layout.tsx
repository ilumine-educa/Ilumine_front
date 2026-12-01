import type { ReactNode } from "react";
import styles from "@/src/components/area-logged/responsible/dashboardShell.module.css";
import { notFound } from "next/navigation";
import { getFamily } from "@/src/lib/responsible/family";

export default async function ChildAreaLayout({ children, params }: { children: ReactNode; params: Promise<{ idResp: string; idKid: string }> }) {
  const { idResp, idKid } = await params;
  const family = await getFamily(idResp);
  const profile = family.children.find(child => child.id === idKid);
  if (!profile) notFound();
  const { darkMode, warm, largeText, highContrast, reducedMotion } = profile.accessibility;
  const theme = darkMode ? "dark" : warm ? "warm" : darkMode === false && warm === false ? "cold" : undefined;
  return <div data-theme={theme} className={`${styles.shell} min-h-[calc(100dvh-5rem)] bg-background text-text-primary`} data-large-text={largeText} data-high-contrast={highContrast} data-reduced-motion={reducedMotion}>
    {children}
  </div>;
}
