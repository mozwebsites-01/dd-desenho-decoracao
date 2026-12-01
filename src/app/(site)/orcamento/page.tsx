import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { QuoteForm } from "@/components/forms/quote-form";
import { PROCESS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Solicitar orçamento",
  description: "Peça um orçamento para design de interiores ou decoração na Matola, em Maputo ou noutra província de Moçambique.",
  alternates: { canonical: "/orcamento" },
};

export default function QuotePage() {
  return (
    <>
      <PageHero eyebrow="Orçamento" title="Conte-nos sobre o seu projeto" text="Quanto mais detalhe partilhar, mais precisa será a nossa proposta." image="/images/hero/about-6.webp" crumbs={[{ label: "Solicitar orçamento" }]} />
      <section className="container-x grid gap-16 py-24 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <p className="eyebrow mb-6 text-stone">O que acontece depois</p>
          <ol className="space-y-6">{PROCESS.map(([n, t]) => <li key={n} className="flex gap-4 border-t border-mist pt-4"><span className="font-serif italic text-stone">{n}</span><span className="font-medium">{t}</span></li>)}</ol>
        </aside>
        <div className="lg:col-span-7 lg:col-start-6"><QuoteForm /></div>
      </section>
    </>
  );
}
