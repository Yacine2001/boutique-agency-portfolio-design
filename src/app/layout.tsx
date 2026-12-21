import type { Metadata } from "next";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { studioSettings } from "@/db/schema";
import { activeFavicon } from "@/lib/branding";
import "@fontsource-variable/inter";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import type { CSSProperties, ReactNode } from "react";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  let icon = activeFavicon();
  try {
    const [branding] = await getDb().select({ faviconUrl: studioSettings.faviconUrl, logoUrl: studioSettings.logoUrl }).from(studioSettings).where(eq(studioSettings.id, 1)).limit(1);
    icon = activeFavicon(branding);
  } catch (error) {
    console.error("Failed to load branding metadata", error);
  }
  return {
  icons: { icon, apple: icon },
  title: "YK Web Studio — Boutiques E-commerce sur Mesure en Algérie",
  description:
    "Des boutiques e-commerce sur mesure qui convertissent. Bilingue FR/AR, paiement à la livraison 58 wilayas, Yalidine / Maystro / DHD.",
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('yk_theme_v1');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}})();`,
          }}
        />
      </head>
      <body className="antialiased" style={{ "--font-inter": "Inter Variable", "--font-display": "Space Grotesk" } as CSSProperties}>
        {children}
      </body>
    </html>
  );
}
