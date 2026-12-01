import { Suspense, type ReactNode } from "react";
import HomeNavbar from "@/src/components/landing-page/template/navbar";
import HomeFooter from "@/src/components/landing-page/template/footer";
import LumeChat from "@/src/components/lume/lumeChat";
import {
  NavbarAuth,
  NavbarAuthLinks,
} from "@/src/components/landing-page/template/navbarAuth";

type AuthVariant = "desktop" | "mobile";

function AuthSlot({ variant }: { variant: AuthVariant }) {
  return (
    <Suspense fallback={<NavbarAuthLinks account={null} variant={variant} />}>
      <NavbarAuth variant={variant} />
    </Suspense>
  );
}

export default function InitialPagesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <HomeNavbar
        desktopAuth={<AuthSlot variant="desktop" />}
        mobileAuth={<AuthSlot variant="mobile" />}
      />
      <main>{children}</main>
      <HomeFooter />
      <LumeChat context="visitor" />
    </>
  );
}
