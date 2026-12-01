import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/data";
import { PAGE_SIZE, queryProducts, type ShopParams } from "@/lib/shop-query";
import { ProductCard } from "@/components/shop/product-card";
import { ShopFilters, SortSelect } from "@/components/shop/filters";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export async function generateMetadata({ searchParams }: { searchParams: Promise<ShopParams> }): Promise<Metadata> {
  const sp = await searchParams;
  const c = sp.categoria ? await db.category.findUnique({ where: { slug: sp.categoria } }) : null;
  return {
    title: c ? `${c.name} — Loja de decoração e mobiliário` : "Loja de mobiliário e decoração em Maputo",
    description: c?.description ?? "Mobiliário, iluminação, têxteis e peças de decoração com entrega na Matola, em Maputo e em Moçambique.",
    alternates: { canonical: c ? `/loja?categoria=${c.slug}` : "/loja" },
  };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopParams> }) {
  const sp = await searchParams;
  const { where, orderBy, page, category } = await queryProducts(sp);
  const [products, total, cats, mats, cols] = await Promise.all([
    db.product.findMany({ where, orderBy, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, select: productCardSelect }),
    db.product.count({ where }),
    db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, include: { children: { orderBy: { sortOrder: "asc" } } } }),
    db.product.findMany({ where: { published: true, material: { not: null } }, distinct: ["material"], select: { material: true } }),
    db.product.findMany({ where: { published: true, color: { not: null } }, distinct: ["color"], select: { color: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (p: number) => { const q = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]); q.set("pagina", String(p)); return `/loja?${q}`; };
  const title = category?.name ?? "Loja";
  const crumbs = [{ label: "Loja", href: "/loja" }, ...(category?.parent ? [{ label: category.parent.name, href: `/loja?categoria=${category.parent.slug}` }] : []), ...(category ? [{ label: category.name }] : [])];

  return (
    <>
      <header className="container-x pt-32 md:pt-40">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-6 border-b border-ink pb-10 md:grid-cols-12 md:items-end">
          <h1 className="display text-[clamp(2.6rem,6.5vw,5.5rem)] md:col-span-7">{title}</h1>
          <p className="max-w-[26rem] text-[15px] leading-[1.65] text-stone md:col-span-4 md:col-start-9">{category?.description ?? "Uma seleção de mobiliário e peças de decoração que transformam qualquer ambiente."}</p>
        </div>
      </header>
      <nav aria-label="Categorias" className="container-x">
        <ul className="flex gap-7 overflow-x-auto border-b border-mist text-[14px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <li><Link href="/loja" className={!sp.categoria ? "-mb-px block border-b border-ink py-4" : "block py-4 text-stone hover:text-ink"}>Tudo</Link></li>
          {cats.map((c) => <li key={c.id} className="shrink-0"><Link href={`/loja?categoria=${c.slug}`} className={sp.categoria === c.slug ? "-mb-px block border-b border-ink py-4" : "block py-4 text-stone hover:text-ink"}>{c.name}</Link></li>)}
        </ul>
      </nav>
      <section className="container-x grid gap-10 pb-28 pt-10 lg:grid-cols-[220px_1fr] lg:gap-16">
        <aside aria-label="Filtros">
          <Suspense><ShopFilters
            categories={cats.map((c) => ({ value: c.slug, label: c.name, children: c.children.map((s) => ({ value: s.slug, label: s.name })) }))}
            materials={mats.map((m) => m.material!).sort()}
            colors={[...new Set(cols.map((c) => c.color!))].sort()}
          /></Suspense>
        </aside>
        <div>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-mist pb-5">
            <p className="text-sm text-stone" aria-live="polite">{total} {total === 1 ? "produto" : "produtos"}{sp.q ? ` para “${sp.q}”` : ""}</p>
            <form role="search" action="/loja" className="order-last flex w-full items-center border-b border-mist sm:order-none sm:w-auto">
              {sp.categoria && <input type="hidden" name="categoria" value={sp.categoria} />}
              <label htmlFor="shop-q" className="sr-only">Pesquisar produtos</label>
              <input id="shop-q" name="q" defaultValue={sp.q} placeholder="Pesquisar produtos" className="w-full bg-transparent py-1.5 text-sm outline-none sm:w-52" />
            </form>
            <Suspense><SortSelect /></Suspense>
          </div>
          {products.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-display text-2xl font-medium tracking-tight">Nenhum produto encontrado</p>
              <p className="mt-3 text-stone">Experimente ajustar ou limpar os filtros.</p>
              <Link href="/loja" className="btn-outline mt-8">Limpar filtros</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6">
              {products.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 3} />)}
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Paginação" className="mt-16 flex items-center justify-center gap-2">
              {page > 1 && <Link href={qs(page - 1)} className="grid h-11 place-items-center border border-mist px-4 text-sm hover:border-ink">Anterior</Link>}
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={qs(n)} aria-current={n === page ? "page" : undefined} className={`grid size-11 place-items-center border text-sm ${n === page ? "border-ink bg-ink text-white" : "border-mist hover:border-ink"}`}>{n}</Link>
              ))}
              {page < pages && <Link href={qs(page + 1)} className="grid h-11 place-items-center border border-mist px-4 text-sm hover:border-ink">Seguinte</Link>}
            </nav>
          )}
          <p className="mt-14 text-xs text-stone">Catálogo demonstrativo: produtos, preços e stock serão substituídos pelos dados oficiais da D&D.</p>
        </div>
      </section>
    </>
  );
}
