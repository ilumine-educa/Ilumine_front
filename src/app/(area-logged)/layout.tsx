import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { currentId } from "@/src/lib/responsible/family";
import { isLocalDemo } from "@/src/lib/demo/local";

import DashboardNavbarWrapper from "@/src/components/area-logged/template/dashboardNavbarWrapper";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <Suspense fallback={<p role="status" className="p-8 text-center">Carregando seu espaço…</p>}><PrivateArea>{children}</PrivateArea></Suspense>;
}

async function PrivateArea({ children }: DashboardLayoutProps) {
  if (!await isLocalDemo()) await currentId();
  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbarWrapper />

      <main className="min-h-[calc(100vh-5rem)]">{children}</main>
    </div>
  );
}
