
import type { Metadata } from "next";
import { Fredoka, Poppins } from "next/font/google";
import "./globals.css";
import { ThemeSync } from "../components/reusable/theme/themeSelector";
import VLibras from "../components/accessibility/vLibras";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const title = "Ilumine";
const description = "O aprendizado se torna mais acessível, divertido e personalizado.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: title, locale: "pt_BR", type: "website" },
  twitter: { title, description, card: "summary" },
};

// Conteúdo estático (sem entrada do usuário): evita o flash de tema claro antes
// da hidratação. A CSP permite scripts inline para o bootstrap do Next.
const themeInitScript = `try{var t=localStorage.getItem("ilumine-theme");if(t==="warm"||t==="dark"){document.documentElement.dataset.theme=t}}catch(e){}`;

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${fredoka.variable} ${poppins.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeSync />
        {children}
        <VLibras/>
      </body>
    </html>
  );
}
