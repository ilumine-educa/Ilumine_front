import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { currentId } from "@/src/lib/responsible/family";
import { isLocalDemo } from "@/src/lib/demo/local";

import DashboardNavbarWrapper from "@/src/components/area-logged/template/dashboardNavbarWrapper";
import Loading from "./loading";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

// A área privada precisa validar a sessão em tempo de requisição.
export const instant = false;

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <Suspense fallback={<Loading fullScreen />}><PrivateArea>{children}</PrivateArea></Suspense>;
}

async function PrivateArea({ children }: DashboardLayoutProps) {
  if (!await isLocalDemo()) await currentId();
  return (
    <div className="min-h-screen bg-background has-[>main>[data-area-loading]]:flex has-[>main>[data-area-loading]]:min-h-dvh has-[>main>[data-area-loading]]:flex-col">
      <DashboardNavbarWrapper />

      <main className="min-h-[calc(100vh-5rem)] has-[>[data-area-loading]]:grid has-[>[data-area-loading]]:min-h-0 has-[>[data-area-loading]]:flex-1">{children}</main>
    </div>
  );
}
