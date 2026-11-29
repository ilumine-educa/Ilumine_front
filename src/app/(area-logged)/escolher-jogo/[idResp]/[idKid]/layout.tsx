import type { ReactNode } from "react";
import styles from "@/src/components/area-logged/responsible/dashboardShell.module.css";
import { notFound } from "next/navigation";
import { getFamily } from "@/src/lib/responsible/family";

export default async function ChildAreaLayout({ children, params }: { children: ReactNode; params: Promise<{ idResp: string; idKid: string }> }) {
  const { idResp, idKid } = await params;
  const family = await getFamily(idResp);
  const profile = family.children.find(child => child.id === idKid);
  if (!profile) notFound();
  return <div data-theme={profile.accessibility.darkMode ? "dark" : profile.accessibility.warm ? "warm" : undefined} className={styles.shell} data-large-text={profile.accessibility.largeText} data-high-contrast={profile.accessibility.highContrast} data-reduced-motion={profile.accessibility.reducedMotion}>
    {children}
  </div>;
}
