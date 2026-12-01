import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { lines } from "@/lib/format";
import { PageHero } from "@/components/ui/page-hero";
import { LightboxGallery } from "@/components/ui/lightbox";
import { BeforeAfter } from "@/components/ui/before-after";
import { DemoNote } from "@/components/ui/demo-note";
import { TYPE_LABEL } from "@/lib/project-meta";

export const revalidate = 300;
export async function generateStaticParams() {
  return (await db.project.findMany({ select: { slug: true } })).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await db.project.findUnique({ where: { slug: (await params).slug } });
  if (!p) return {};
  return { title: p.title, description: p.excerpt, alternates: { canonical: `/projetos/${p.slug}` }, openGraph: { images: [p.cover] } };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await db.project.findUnique({ where: { slug: (await params).slug } });
  if (!p || !p.published) notFound();
  const related = await db.project.findMany({ where: { published: true, NOT: { id: p.id }, OR: [{ type: p.type }, { room: p.room ?? undefined }] }, take: 3 });
  const info = [["Tipologia", TYPE_LABEL[p.type]], ["Espaço", p.room ? TYPE_LABEL[p.room] : null], ["Localização", p.location], ["Ano", p.year], ["Área", p.area]].filter(([, v]) => v);
  return (
    <>
      <PageHero eyebrow={`${TYPE_LABEL[p.type]} · ${p.location}`} title={p.title} image={p.cover} crumbs={[{ label: "Projetos", href: "/projetos" }, { label: p.title }]} />
      <section className="container-x grid gap-14 py-24 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          {p.isDemo && <div className="mb-8"><DemoNote>Projeto demonstrativo.</DemoNote></div>}
          <dl className="divide-y divide-mist border-y border-mist">
            {info.map(([k, v]) => <div key={k} className="flex justify-between py-4 text-sm"><dt className="text-stone">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
        </aside>
        <div className="lg:col-span-8 lg:col-start-5">
          <p className="eyebrow text-stone">Conceito</p>
          <p className="mt-6 font-serif text-[clamp(1.6rem,3vw,2.4rem)] italic leading-snug">{p.concept}</p>
          <p className="mt-10 max-w-2xl text-[17px] leading-[1.8] text-graphite">{p.description}</p>
        </div>
      </section>
      <section className="container-x pb-24"><LightboxGallery images={[p.cover, ...lines(p.gallery)]} title={p.title} /></section>
      {p.beforeImage && p.afterImage && (
        <section className="container-x pb-24"><p className="eyebrow mb-6 text-stone">Antes e depois</p><BeforeAfter before={p.beforeImage} after={p.afterImage} /></section>
      )}
      {related.length > 0 && (
        <section className="border-t border-mist py-20">
          <div className="container-x">
            <p className="eyebrow mb-8 text-stone">Projetos relacionados</p>
            <ul className="grid gap-6 md:grid-cols-3">
              {related.map((r) => <li key={r.id}><Link href={`/projetos/${r.slug}`} className="group block"><div className="relative aspect-[4/3] overflow-hidden bg-paper"><Image src={r.cover} alt={r.title} fill sizes="33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div><h3 className="mt-4 font-display text-lg font-medium tracking-tight">{r.title}</h3></Link></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
