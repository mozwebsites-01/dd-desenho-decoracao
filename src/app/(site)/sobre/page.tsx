import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getContent, parsePairs } from "@/lib/data";
import { PROCESS } from "@/lib/content";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal, ImageReveal } from "@/components/ui/reveal";
import { SectionHead } from "@/components/ui/section-head";

export const metadata: Metadata = {
  title: "Sobre Nós",
  description: "Conheça a D&D — Desenho & Decoração: mais de dez anos de design de interiores e decoração na Matola e em Maputo.",
  alternates: { canonical: "/sobre" },
};

export default async function AboutPage() {
  const c = await getContent();
  const values = parsePairs(c.values);
  return (
    <>
      <PageHero eyebrow="Sobre Nós" title="Desenho, matéria e intenção." image="/images/hero/about-3.webp" crumbs={[{ label: "Sobre Nós" }]} />

      <section className="container-x grid gap-12 py-28 md:py-36 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="font-display text-[clamp(6rem,16vw,13rem)] font-medium leading-[0.8] tracking-[-0.06em]">{c.yearsLabel}</p>
          <p className="mt-6 max-w-[16rem] font-serif text-2xl italic leading-tight text-stone">{c.yearsText}</p>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6">
          <p className="font-display text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-[1.35] tracking-[-0.01em]">{c.aboutIntro}</p>
        </Reveal>
      </section>

      <section className="container-x grid items-center gap-14 pb-24 md:pb-32 lg:grid-cols-12">
        <ImageReveal className="relative aspect-[4/5] overflow-hidden bg-paper lg:col-span-6">
          <Image src="/images/hero/about-4.webp" alt="Ambiente residencial desenhado pela D&D" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        </ImageReveal>
        <div className="lg:col-span-5 lg:col-start-8">
          <SectionHead eyebrow="A nossa história" title="Uma década a desenhar o quotidiano" />
          <Reveal delay={0.1}><p className="mt-8 text-[17px] leading-[1.8] text-graphite">{c.aboutHistory}</p></Reveal>
        </div>
      </section>

      <section className="bg-ink py-24 text-white md:py-32">
        <div className="container-x grid gap-px bg-white/15 md:grid-cols-2">
          {[["Missão", c.mission], ["Visão", c.vision]].map(([t, d]) => (
            <Reveal key={t} className="bg-ink p-8 md:p-14">
              <p className="eyebrow text-white/50">{t}</p>
              <p className="mt-8 font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] italic leading-snug">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-28 md:py-36">
        <SectionHead eyebrow="Valores" title="O que nos orienta" />
        <ul className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.06}>
              <li className="border-t border-ink pt-6">
                <p className="font-serif text-lg italic text-stone">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-xl font-semibold">{v.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-stone">{v.text}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-paper py-28 md:py-36">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Filosofia de design" title="Menos ruído, mais intenção" />
            <Reveal delay={0.1}><p className="mt-8 text-[17px] leading-[1.8] text-graphite">{c.philosophy}</p></Reveal>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            <p className="eyebrow mb-6 text-stone">Processo criativo</p>
            {PROCESS.map(([n, t, d]) => (
              <li key={n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-mist py-6">
                <span className="font-serif text-2xl italic text-stone">{n}</span>
                <div><h3 className="font-display font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-stone">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-28 md:py-36">
        <SectionHead eyebrow="Galeria" title="Ambientes" />
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => (
            <div key={n} className={`relative overflow-hidden bg-paper ${i % 3 === 0 ? "row-span-2 aspect-[3/5] md:aspect-auto" : "aspect-square"}`}>
              <Image src={`/images/projects/project-${n}-${(i % 4) + 1}.webp`} alt="Ambiente de interiores" fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition-transform duration-1000 hover:scale-105" />
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-stone">Imagens ilustrativas, a substituir por fotografias de projetos reais da D&D.</p>
      </section>

      <section className="bg-ink py-24 text-center text-white">
        <div className="container-x">
          <h2 className="display mx-auto max-w-3xl text-[clamp(2rem,5vw,4rem)]">Conte-nos sobre o seu espaço.</h2>
          <Link href="/orcamento" className="btn-light mt-10">Solicitar orçamento</Link>
        </div>
      </section>
    </>
  );
}
