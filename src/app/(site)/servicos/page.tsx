import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { DemoNote } from "@/components/ui/demo-note";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Serviços de design de interiores e decoração",
  description: "Design de interiores, decoração residencial e comercial, consultoria, projetos 3D e mobiliário personalizado em Maputo e na Matola.",
  alternates: { canonical: "/servicos" },
};

export default async function ServicesPage() {
  const services = await db.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHero eyebrow="Serviços" title="Do conceito ao último detalhe" text="Serviços pensados para casas e negócios na Matola, em Maputo e em todo o país." image="/images/services/service-1.webp" crumbs={[{ label: "Serviços" }]} />
      <section className="container-x py-28 md:py-36">
        <DemoNote>Âmbito dos serviços proposto, a confirmar pela D&D.</DemoNote>
        <ul className="mt-12">
          {services.map((s, i) => (
            <Reveal key={s.id}>
              <li className="border-t border-mist last:border-b">
                <Link href={`/servicos/${s.slug}`} className="group grid items-center gap-6 py-10 md:grid-cols-12">
                  <span className="font-serif text-2xl italic text-stone md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-medium tracking-tight leading-none tracking-tight md:col-span-5">{s.title}</h2>
                  <p className="text-stone md:col-span-4">{s.excerpt}</p>
                  <div className="relative hidden aspect-[4/3] overflow-hidden bg-paper md:col-span-2 md:block">
                    <Image src={s.image} alt="" fill sizes="16vw" className="object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                  </div>
                  <ArrowRight className="size-5 md:hidden" />
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
