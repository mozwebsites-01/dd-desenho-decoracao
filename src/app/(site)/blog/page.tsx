import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHero } from "@/components/ui/page-hero";

import { BLOG_CATEGORIES } from "@/lib/content";
export const metadata: Metadata = {
  title: "Inspirações D&D — Blog de design e decoração",
  description: "Ideias, tendências e conselhos práticos de design de interiores e decoração para casas em Moçambique.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ categoria?: string; q?: string }> }) {
  const { categoria, q } = await searchParams;
  const posts = await db.post.findMany({
    where: { published: true, ...(categoria ? { category: categoria } : {}), ...(q ? { OR: [{ title: { contains: q } }, { excerpt: { contains: q } }, { content: { contains: q } }] } : {}) },
    orderBy: { publishedAt: "desc" },
  });
  const [lead, ...rest] = posts;
  return (
    <>
      <PageHero eyebrow="Blog" title="Inspirações D&D" text="Ideias e conselhos para viver melhor a sua casa." image="/images/blog/post-2.webp" crumbs={[{ label: "Inspirações" }]} />
      <section className="container-x py-16 md:py-24">
        <div className="mb-14 flex flex-col gap-6 border-b border-mist pb-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-2">
            <li><Link href="/blog" className={`inline-block border px-4 py-2 text-[13px] font-medium ${!categoria ? "border-ink bg-ink text-white" : "border-mist hover:border-ink"}`}>Todos</Link></li>
            {BLOG_CATEGORIES.map((c) => (
              <li key={c}><Link href={`/blog?categoria=${encodeURIComponent(c)}`} className={`inline-block border px-4 py-2 text-[13px] font-medium ${categoria === c ? "border-ink bg-ink text-white" : "border-mist hover:border-ink"}`}>{c}</Link></li>
            ))}
          </ul>
          <form role="search" className="flex items-center gap-3 border-b border-ink">
            <label htmlFor="blog-q" className="sr-only">Pesquisar artigos</label>
            <input id="blog-q" name="q" defaultValue={q} placeholder="Pesquisar artigos" className="w-56 bg-transparent py-2 outline-none" />
            <button aria-label="Pesquisar"><Search className="size-4" /></button>
          </form>
        </div>
        {posts.length === 0 ? <p className="py-20 text-center text-stone">Nenhum artigo encontrado.</p> : (
          <>
            {lead && (
              <Link href={`/blog/${lead.slug}`} className="group grid gap-10 lg:grid-cols-12">
                <div className="relative aspect-[16/10] overflow-hidden bg-paper lg:col-span-7"><Image src={lead.cover} alt={lead.title} fill priority sizes="(max-width:1024px) 100vw, 58vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]" /></div>
                <div className="flex flex-col justify-center lg:col-span-5">
                  <p className="eyebrow text-stone">{lead.category} · {formatDate(lead.publishedAt)}</p>
                  <h2 className="mt-5 font-display text-[clamp(1.8rem,3vw,2.8rem)] font-medium tracking-tight leading-tight">{lead.title}</h2>
                  <p className="mt-5 text-stone">{lead.excerpt}</p>
                  <span className="mt-8 text-[13px] font-medium">Ler artigo →</span>
                </div>
              </Link>
            )}
            <ul className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.id}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-paper"><Image src={p.cover} alt={p.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.04]" /></div>
                    <p className="eyebrow mt-6 text-stone">{p.category} · {p.readMinutes} min</p>
                    <h3 className="mt-3 font-display text-xl font-medium tracking-tight leading-snug">{p.title}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
