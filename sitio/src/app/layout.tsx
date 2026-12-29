import type { Metadata, Viewport } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import seed from "@/data/seed.json";
import { SiteProvider, defaultContent, type SiteContent } from "@/lib/site";
import { siteOpenGraph } from "@/lib/seo";
import IntroSplash from "@/components/IntroSplash";
import SiteShell from "@/components/SiteShell";

const title = "TERRAGLOBAL | Propiedades, subastas, industrias y profesionales en Argentina";
const description =
  "Portal de oportunidades, subastas e inversión inmobiliaria en toda la Argentina. Publicá tu propiedad, encontrá terrenos, industrias, subastas y profesionales en las 24 jurisdicciones.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | TERRAGLOBAL" },
  description,
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: { title, description, ...siteOpenGraph },
  // Sin título ni descripción: Next.js los toma del openGraph de cada página.
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#183e35" };

// Datos de ejemplo del modo demostración: los lee public/demo-shim.js.
const seedScript = `window.__TG_SEED__=${JSON.stringify(seed).replace(/</g, "\\u003c")};`;
const initialContent: SiteContent = { ...defaultContent, ...((seed as { content?: SiteContent }).content ?? {}) };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <script dangerouslySetInnerHTML={{ __html: seedScript }} />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/demo-shim.js" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="antialiased">
        <SiteProvider initialContent={initialContent}>
          <IntroSplash />
          <SiteShell>{children}</SiteShell>
        </SiteProvider>
      </body>
    </html>
  );
}
