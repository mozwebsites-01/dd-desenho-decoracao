import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { getContent, productCardSelect } from "@/lib/data";
import { PROCESS } from "@/lib/content";
import { getSettings, waLink, WA_MESSAGES } from "@/lib/site";
import { Hero } from "@/components/home/hero";
import { ProjectGallery } from "@/components/home/project-gallery";
import { ProductCard } from "@/components/shop/product-card";
import { Reveal, ImageReveal } from "@/components/ui/reveal";
import { SectionHead } from "@/components/ui/section-head";

export const revalidate = 300;

const SECTION = "py-28 md:py-40";
const PILLARS = [
  ["Design personalizado", "Cada projeto parte de quem o vai viver. Não repetimos soluções."],
  ["Rigor no detalhe", "Materiais escolhidos com critério e acabamentos verificados um a um."],
  ["Funcionalidade e conforto", "Espaços bonitos que funcionam no quotidiano real de uma casa ou empresa."],
  ["Acompanhamento próximo", "Um interlocutor dedicado, do primeiro esboço à entrega das chaves."],
];

export default async function HomePage() {
  const [content, settings, services, projects, categories, featured, testimonials] = await Promise.all([
    getContent(), getSettings(),
    db.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
    db.project.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }], take: 6 }),
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { children: true } } } }),
    db.product.findMany({ where: { published: true, featured: true }, take: 4, orderBy: { createdAt: "asc" }, select: productCardSelect }),
    db.testimonial.findMany({ where: { published: true, verified: true }, take: 3, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <>
      <Hero title={settings.heroTitle || content.slogan} subtitle={settings.heroSubtitle} image={settings.heroImage} />

      {/* Sobre */}
      <section id="sobre" className={`container-x ${SECTION}`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="Sobre a D&D" title={content.homeAboutTitle} />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-[30rem] text-[17px] leading-[1.75] text-graphite">{content.homeAboutText}</p>
              <Link href="/sobre" className="btn-outline mt-10">Conheça a D&D</Link>
            </Reveal>
          </div>
          <ImageReveal className="relative aspect-[5/4] overflow-hidden bg-paper lg:col-span-6 lg:col-start-7">
            <Image src="/images/hero/about-1.webp" alt="Sala contemporânea com sofá e luz natural" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </ImageReveal>
        </div>
        <Reveal className="mt-20 grid gap-6 border-t border-ink pt-8 md:grid-cols-12 md:items-end">
          <p className="font-display text-[clamp(4.5rem,10vw,8.5rem)] font-medium leading-[0.8] tracking-[-0.06em] md:col-span-5">{content.yearsLabel}</p>
          <p className="max-w-[22rem] font-serif text-[1.65rem] italic leading-[1.2] text-graphite md:col-span-4 md:col-start-7">{content.yearsText}, na Matola e em Maputo.</p>
        </Reveal>
      </section>

      {/* Porquê */}
      <section className={`bg-ink text-white ${SECTION}`}>
        <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Porquê a D&D" title="Quatro compromissos em cada projeto" light />
          </div>
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {PILLARS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <li className="border-t border-white/20 pt-6">
                  <span className="text-[13px] text-white/45">0{i + 1}</span>
                  <h3 className="mt-6 font-display text-[1.35rem] font-medium tracking-tight">{t}</h3>
                  <p className="mt-3 max-w-[22rem] text-[15px] leading-[1.7] text-white/60">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Serviços — índice editorial */}
      <section className={`container-x ${SECTION}`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionHead eyebrow="Serviços" title="Criamos ambientes que inspiram" text="Do conceito à implementação, com uma equipa que acompanha cada fase." />
              <Link href="/servicos" className="btn-outline mt-10">Ver todos os serviços</Link>
            </div>
          </div>
          <ul className="border-t border-ink lg:col-span-7 lg:col-start-6">
            {services.map((s, i) => (
              <li key={s.id} className="border-b border-mist">
                <Link href={`/servicos/${s.slug}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-7 md:grid-cols-[3rem_1fr_1fr_auto]">
                  <span className="text-[13px] text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-display text-[1.35rem] font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-1.5">{s.title}</h3>
                  <p className="col-start-2 mt-2 max-w-[24rem] text-[15px] leading-[1.6] text-stone md:col-start-3 md:mt-0">{s.excerpt}</p>
                  <ArrowUpRight className="row-start-1 size-5 text-stone transition-colors group-hover:text-ink md:col-start-4" strokeWidth={1.25} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projetos */}
      <section className={`bg-paper ${SECTION}`}>
        <div className="container-x">
          <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7"><SectionHead eyebrow="Portfólio" title="Projetos selecionados" /></div>
            <p className="max-w-[24rem] text-[15px] leading-[1.6] text-stone md:col-span-4 md:col-start-9">Uma amostra da nossa abordagem. Os projetos assinalados são demonstrativos até serem substituídos por trabalhos reais.</p>
          </div>
          <ProjectGallery projects={projects} />
          <div className="mt-16 border-t border-mist pt-8"><Link href="/projetos" className="btn-outline">Ver todo o portfólio</Link></div>
        </div>
      </section>

      {/* Loja — categorias */}
      <section className={`container-x ${SECTION}`}>
        <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7"><SectionHead eyebrow="Loja online" title="Design em cada detalhe" /></div>
          <p className="max-w-[24rem] text-[15px] leading-[1.6] text-stone md:col-span-4 md:col-start-9">Descubra uma seleção de mobiliário e peças de decoração que transformam qualquer ambiente.</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/loja?categoria=${c.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                  {c.image && <Image src={c.image} alt={c.name} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition-transform duration-[1.2s] ease-out-quint group-hover:scale-[1.03]" />}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-mist pb-4">
                  <span className="font-display text-[1.1rem] font-medium tracking-tight">{c.name}</span>
                  <span className="text-[13px] text-stone">{c._count.children} coleções</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Destaques */}
      {featured.length > 0 && (
        <section className={`border-t border-mist ${SECTION}`}>
          <div className="container-x">
            <div className="mb-14 flex items-end justify-between gap-6">
              <SectionHead eyebrow="Seleção" title="Produtos em destaque" />
              <Link href="/loja" className="link-u hidden shrink-0 pb-2 text-[14px] md:inline-block">Ver toda a loja</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
            <p className="mt-12 text-[13px] text-stone">Produtos, preços e disponibilidade apresentados a título demonstrativo.</p>
          </div>
        </section>
      )}

      {/* Processo */}
      <section className={`bg-paper ${SECTION}`}>
        <div className="container-x">
          <SectionHead eyebrow="Como trabalhamos" title="O nosso processo" />
          <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.06}>
                <li className="border-t border-ink pt-6">
                  <span className="font-serif text-[2.75rem] italic leading-none text-stone">{n}</span>
                  <h3 className="mt-8 font-display text-[1.2rem] font-medium tracking-tight">{t}</h3>
                  <p className="mt-3 text-[15px] leading-[1.7] text-stone">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Testemunhos (apenas verificados e publicados) */}
      {testimonials.length > 0 && (
        <section className={`container-x ${SECTION}`}>
          <SectionHead eyebrow="Testemunhos" title="O que dizem os nossos clientes" />
          <ul className="mt-14 grid gap-10 md:grid-cols-3">
            {testimonials.map((t) => (
              <li key={t.id} className="border-t border-ink pt-8">
                <blockquote className="font-serif text-2xl italic leading-snug">“{t.quote}”</blockquote>
                <p className="mt-6 text-sm font-medium">{t.name}</p>
                {t.role && <p className="text-sm text-stone">{t.role}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section className="relative overflow-hidden bg-ink text-white">
        <Image src="/images/hero/hero-3.webp" alt="" fill sizes="100vw" className="object-cover opacity-30" />
        <div className={`container-x relative grid gap-12 lg:grid-cols-12 lg:items-end ${SECTION}`}>
          <Reveal className="lg:col-span-8">
            <p className="eyebrow mb-6 text-white/55">Próximo passo</p>
            <h2 className="display text-[clamp(2.4rem,5.6vw,5rem)]">Vamos dar vida ao seu <span className="font-serif font-normal italic">próximo projeto?</span></h2>
          </Reveal>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
            <Link href="/orcamento" className="btn-light">Solicitar orçamento</Link>
            <a href={waLink(settings.whatsapp, WA_MESSAGES.quote)} target="_blank" rel="noopener noreferrer" className="btn-ghost-light">WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
