import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/data";
import { ProductCard } from "@/components/shop/product-card";

export const metadata: Metadata = { title: "Pesquisa", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const [products, projects, posts, services] = q ? await Promise.all([
    db.product.findMany({ where: { published: true, OR: [{ name: { contains: q } }, { description: { contains: q } }, { material: { contains: q } }] }, take: 8, select: productCardSelect }),
    db.project.findMany({ where: { published: true, OR: [{ title: { contains: q } }, { excerpt: { contains: q } }, { location: { contains: q } }] }, take: 6 }),
    db.post.findMany({ where: { published: true, OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] }, take: 6 }),
    db.service.findMany({ where: { published: true, OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] }, take: 6 }),
  ]) : [[], [], [], []];
  const total = products.length + projects.length + posts.length + services.length;
  return (
    <section className="container-x pb-24 pt-32">
      <form role="search" className="flex items-center gap-4 border-b border-ink pb-3">
        <label htmlFor="q" className="sr-only">Pesquisar</label>
        <input id="q" name="q" defaultValue={q} autoFocus placeholder="Pesquisar…" className="w-full bg-transparent font-display text-[clamp(1.8rem,4vw,3rem)] font-medium tracking-tight outline-none" />
        <button className="btn-dark">Pesquisar</button>
      </form>
      {q && <p className="mt-6 text-stone" aria-live="polite">{total} resultado(s) para “{q}”</p>}
      {products.length > 0 && <><h2 className="eyebrow mb-8 mt-16 text-stone">Produtos</h2><div className="grid grid-cols-2 gap-6 md:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div></>}
      {services.length > 0 && <><h2 className="eyebrow mb-6 mt-16 text-stone">Serviços</h2><ul className="divide-y divide-mist border-y border-mist">{services.map((s) => <li key={s.id}><Link href={`/servicos/${s.slug}`} className="block py-4 font-medium hover:underline">{s.title}</Link></li>)}</ul></>}
      {projects.length > 0 && <><h2 className="eyebrow mb-6 mt-16 text-stone">Projetos</h2><div className="grid gap-6 md:grid-cols-3">{projects.map((p) => <Link key={p.id} href={`/projetos/${p.slug}`} className="group"><div className="relative aspect-[4/3] overflow-hidden bg-paper"><Image src={p.cover} alt={p.title} fill sizes="33vw" className="object-cover" /></div><p className="mt-3 font-display font-medium tracking-tight">{p.title}</p></Link>)}</div></>}
      {posts.length > 0 && <><h2 className="eyebrow mb-6 mt-16 text-stone">Artigos</h2><ul className="divide-y divide-mist border-y border-mist">{posts.map((p) => <li key={p.id}><Link href={`/blog/${p.slug}`} className="block py-4 font-medium hover:underline">{p.title}</Link></li>)}</ul></>}
      {q && total === 0 && <p className="py-16 text-center text-stone">Sem resultados. Experimente outra palavra ou <Link href="/loja" className="underline">explore a loja</Link>.</p>}
    </section>
  );
}
