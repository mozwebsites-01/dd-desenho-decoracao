import type { Metadata, Viewport } from "next";
import { Inter, Manrope, Cormorant_Garamond } from "next/font/google";
import { auth } from "@/auth";
import { StoreProvider } from "@/components/store-provider";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap", weight: ["400", "500", "600", "700", "800"] });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", display: "swap", weight: ["400", "500"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "D&D — Desenho & Decoração | Design de interiores na Matola e Maputo", template: "%s | D&D — Desenho & Decoração" },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", locale: "pt_MZ", siteName: SITE.name, images: [{ url: "/images/hero/hero-1.webp", width: 1920, height: 1080 }] },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.ico" },
};
export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="pt-MZ" className={`${inter.variable} ${manrope.variable} ${cormorant.variable}`}>
      <body>
        <StoreProvider loggedIn={Boolean(session?.user)}>{children}</StoreProvider>
      </body>
    </html>
  );
}
