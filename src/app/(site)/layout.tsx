import { auth } from "@/auth";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { getNavCategories } from "@/lib/data";
import { getSettings, waLink, WA_MESSAGES, SITE } from "@/lib/site";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [session, categories, settings] = await Promise.all([auth(), getNavCategories(), getSettings()]);
  const org = {
    "@context": "https://schema.org", "@type": ["HomeAndConstructionBusiness", "FurnitureStore"],
    name: SITE.name, url: SITE.url, logo: `${SITE.url}/images/branding/logo-black.svg`, description: SITE.description,
    address: { "@type": "PostalAddress", addressLocality: "Matola", addressRegion: "Maputo", addressCountry: "MZ" },
    areaServed: ["Matola", "Maputo", "Moçambique"],
    ...(settings.phone ? { telephone: settings.phone } : {}), ...(settings.email ? { email: settings.email } : {}),
  };
  return (
    <>
      <Header categories={categories} user={session?.user ? { name: session.user.name, role: session.user.role } : null} />
      <main id="conteudo">{children}</main>
      <Footer settings={settings} categories={categories} />
      <CartDrawer />
      <WhatsAppButton links={[
        { label: "Informações gerais", href: waLink(settings.whatsapp, WA_MESSAGES.general) },
        { label: "Solicitar orçamento", href: waLink(settings.whatsapp, WA_MESSAGES.quote) },
        { label: "Consultar um produto", href: waLink(settings.whatsapp, "Olá D&D! Gostaria de saber mais sobre um produto da vossa loja.") },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
    </>
  );
}
