import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import SettingsMenu from "@/components/SettingsMenu";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Estudia Física i Química · 3r ESO",
    template: "%s · Estudia FiQ",
  },
  description: "Exercicis de Física i Química de 3r d'ESO amb correcció pas a pas.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// S'executa abans de pintar la pàgina perquè els ajustos no provoquin un parpelleig.
const APPLY_SETTINGS = `(function(){try{var s=JSON.parse(localStorage.getItem("fisquim:settings:v1")||"{}");var d=document.documentElement;var t=s.theme||"auto";if(t==="dark"||(t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");if(s.card&&s.card!=="default")d.dataset.card=s.card;if(s.examEnabled===false)d.dataset.exam="off";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ca"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: APPLY_SETTINGS }} />
      </head>
      <body className="min-h-full bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <header className="border-b border-zinc-200 bg-card dark:border-zinc-800">
          <div className="relative mx-auto flex max-w-2xl items-center justify-between px-4 py-2">
            <Link href="/" className="font-semibold">
              Estudia FiQ <span className="font-normal text-zinc-500">· 3r ESO</span>
            </Link>
            <SettingsMenu />
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
