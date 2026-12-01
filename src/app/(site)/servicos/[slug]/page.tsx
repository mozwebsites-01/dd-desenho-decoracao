import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { db } from "@/lib/db";
import { lines } from "@/lib/format";
import { PROCESS } from "@/lib/content";
import { parsePairs } from "@/lib/data";
import { SITE } from "@/lib/site";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHead } from "@/components/ui/section-head";
import { QuoteForm } from "@/components/forms/quote-form";
import { DemoNote } from "@/components/ui/demo-note";

export const revalidate = 300;
export async function generateStaticParams() {
  return (await db.service.findMany({ select: { slug: true } })).map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = await db.service.findUnique({ where: { slug: (await params).slug } });
  if (!s) return {};
  return { title: `${s.title} em Maputo e Matola`, description: s.excerpt, alternates: { canonical: `/servicos/${s.slug}` }, openGraph: { images: [s.image] } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await db.service.findUnique({ where: { slug } });
  if (!s || !s.published) notFound();
  const related = await db.service.findMany({ where: { published: true, NOT: { id: s.id } }, take: 3, orderBy: { sortOrder: "asc" } });
  const faqs = parsePairs(s.faqs);
  const ld = [
    { "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.excerpt, areaServed: "Moçambique", provider: { "@type": "Organization", name: SITE.name } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.title, acceptedAnswer: { "@type": "Answer", text: f.text } })) },
  ];
  return (
    <>
      <PageHero eyebrow="Serviço" title={s.title} text={s.excerpt} image={s.image} crumbs={[{ label: "Serviços", href: "/servicos" }, { label: s.title }]} />
      <section className="container-x grid gap-14 py-28 md:py-36 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <DemoNote>Descrição proposta, a validar pela D&D.</DemoNote>
          <p className="mt-8 font-display text-2xl font-medium tracking-tight leading-snug">{s.description}</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="eyebrow mb-6 text-stone">Benefícios</p>
          <ul className="space-y-4">
            {lines(s.benefits).map((b) => <li key={b} className="flex gap-4 border-b border-mist pb-4"><Check className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} />{b}</li>)}
          </ul>
        </div>
      </section>
      <section className="bg-ink py-24 text-white">
        <div className="container-x">
          <SectionHead eyebrow="Processo" title="Como trabalhamos" light />
          <ol className="mt-14 grid gap-10 md:grid-cols-4">
            {PROCESS.map(([n, t, d]) => <li key={n} className="border-t border-white/20 pt-6"><span className="font-serif text-3xl italic text-white/40">{n}</span><h3 className="mt-4 font-display font-semibold">{t}</h3><p className="mt-2 text-sm text-white/60">{d}</p></li>)}
          </ol>
        </div>
      </section>
      {lines(s.gallery).length > 0 && (
        <section className="container-x py-24">
          <div className="grid gap-4 md:grid-cols-3">
            {lines(s.gallery).map((g, i) => <div key={g} className={`relative overflow-hidden bg-paper ${i === 0 ? "aspect-[4/5] md:row-span-2 md:aspect-auto" : "aspect-[4/3]"}`}><Image src={g} alt={`${s.title} — imagem ${i + 1}`} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></div>)}
          </div>
        </section>
      )}
      <section className="bg-paper py-24">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHead eyebrow="FAQ" title="Perguntas frequentes" /></div>
          <div className="lg:col-span-7 lg:col-start-6">
            {faqs.map((f) => (
              <details key={f.title} className="group border-b border-mist py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-medium tracking-tight">{f.title}<span className="text-2xl font-light transition-transform group-open:rotate-45">+</span></summary>
                <p className="mt-4 text-stone">{f.text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section id="orcamento" className="container-x grid gap-14 py-28 md:py-36 lg:grid-cols-12">
        <div className="lg:col-span-4"><SectionHead eyebrow="Orçamento" title="Peça a sua proposta" text="Responderemos para agendar uma consulta inicial." /></div>
        <div className="lg:col-span-7 lg:col-start-6"><QuoteForm defaultService={s.title} /></div>
      </section>
      <section className="border-t border-mist py-20">
        <div className="container-x">
          <p className="eyebrow mb-8 text-stone">Serviços relacionados</p>
          <ul className="grid gap-6 md:grid-cols-3">
            {related.map((r) => <li key={r.id}><Link href={`/servicos/${r.slug}`} className="group block"><div className="relative aspect-[4/3] overflow-hidden bg-paper"><Image src={r.image} alt={r.title} fill sizes="33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div><h3 className="mt-4 font-display text-lg font-semibold">{r.title}</h3></Link></li>)}
          </ul>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
