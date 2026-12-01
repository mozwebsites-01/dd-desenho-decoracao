import type { Metadata } from "next";
import { getSettings, waLink, WA_MESSAGES } from "@/lib/site";
import { PageHero } from "@/components/ui/page-hero";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contactos",
  description: "Fale com a D&D — Desenho & Decoração, na Matola, Maputo. Design de interiores, decoração e mobiliário.",
  alternates: { canonical: "/contactos" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const rows: [string, React.ReactNode][] = [
    ["Localização", <span key="l">Matola, Maputo<br />Moçambique</span>],
    ["Telefone", s.phone ? <a key="t" href={`tel:${s.phone.replace(/\s/g, "")}`} className="link-u">{s.phone}</a> : <span key="t2" className="text-stone">A configurar</span>],
    ["WhatsApp", <a key="w" href={waLink(s.whatsapp, WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="link-u">{s.whatsapp || "Iniciar conversa"}</a>],
    ["E-mail", s.email ? <a key="e" href={`mailto:${s.email}`} className="link-u">{s.email}</a> : <span key="e2" className="text-stone">A configurar</span>],
    ["Horário", s.hours],
  ];
  return (
    <>
      <PageHero eyebrow="Contactos" title="Vamos conversar." image="/images/hero/about-5.webp" crumbs={[{ label: "Contactos" }]} />
      <section className="container-x grid gap-16 py-28 md:py-36 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <dl className="divide-y divide-mist border-y border-mist">
            {rows.map(([k, v]) => <div key={k} className="py-6"><dt className="eyebrow text-stone">{k}</dt><dd className="mt-2 text-lg">{v}</dd></div>)}
          </dl>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <h2 className="font-display text-3xl font-medium tracking-tight">Envie-nos uma mensagem</h2>
          <p className="mt-3 text-stone">Para pedidos de orçamento detalhados, utilize o <a href="/orcamento" className="underline">formulário de orçamento</a>.</p>
          <div className="mt-10"><ContactForm /></div>
        </div>
      </section>
      <section aria-label="Mapa — Matola" className="h-[460px] w-full grayscale">
        <iframe title="Mapa da Matola, Maputo" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0"
          src="https://www.openstreetmap.org/export/embed.html?bbox=32.38%2C-25.99%2C32.52%2C-25.90&layer=mapnik&marker=-25.962%2C32.459" />
      </section>
    </>
  );
}
