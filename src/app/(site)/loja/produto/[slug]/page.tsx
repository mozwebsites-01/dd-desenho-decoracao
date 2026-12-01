import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Truck } from "lucide-react";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/data";
import { formatMZN } from "@/lib/format";
import { SITE, getSettings, waLink, WA_MESSAGES } from "@/lib/site";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductGallery } from "@/components/shop/product-gallery";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductCard } from "@/components/shop/product-card";

export const revalidate = 120;
const get = (slug: string) => db.product.findUnique({
  where: { slug },
  include: { images: { orderBy: { sortOrder: "asc" } }, variants: true, category: { include: { parent: true } } },
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await get((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.description.slice(0, 155), alternates: { canonical: `/loja/produto/${p.slug}` }, openGraph: { images: p.images.slice(0, 1).map((i) => i.url) } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug);
  if (!p || !p.published) notFound();
  const [settings, zones, related] = await Promise.all([
    getSettings(),
    db.deliveryZone.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ where: { published: true, categoryId: p.categoryId, NOT: { id: p.id } }, take: 4, select: productCardSelect })
      .then(async (r) => r.length >= 4 ? r : [...r, ...(await db.product.findMany({ where: { published: true, featured: true, NOT: { id: { in: [p.id, ...r.map((x) => x.id)] } } }, take: 4 - r.length, select: productCardSelect }))]),
  ]);
  const url = `${SITE.url}/loja/produto/${p.slug}`;
  const totalStock = p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock;
  const specs = [["Dimensões", p.dimensions], ["Materiais", p.material], ["Cores disponíveis", p.colors ?? p.color], ["Referência", p.sku]].filter(([, v]) => v);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.sku ?? undefined,
    image: p.images.map((i) => `${SITE.url}${i.url}`), material: p.material ?? undefined, brand: { "@type": "Brand", name: "D&D" },
    offers: { "@type": "Offer", priceCurrency: "MZN", price: p.price, url, availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <>
      <div className="container-x pb-6 pt-28">
        <Breadcrumbs items={[{ label: "Loja", href: "/loja" }, ...(p.category.parent ? [{ label: p.category.parent.name, href: `/loja?categoria=${p.category.parent.slug}` }] : []), { label: p.category.name, href: `/loja?categoria=${p.category.slug}` }, { label: p.name }]} />
      </div>
      <section className="container-x grid gap-12 pb-28 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7"><ProductGallery images={p.images.length ? p.images : [{ url: "/images/products/vase-a.webp", alt: p.name }]} /></div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="lg:sticky lg:top-28">
            <p className="text-[13px] text-stone">{p.category.name}</p>
            <h1 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.035em]">{p.name}</h1>
            {p.isDemo && <p className="mt-3"><span className="demo-badge text-stone">Produto demonstrativo</span></p>}
            <div className="mt-8">
              <BuyBox waHref={waLink(settings.whatsapp, totalStock > 0 ? WA_MESSAGES.product(p.name, url) : WA_MESSAGES.availability(p.name))}
                p={{ id: p.id, name: p.name, slug: p.slug, price: p.price, comparePrice: p.comparePrice, stock: p.stock, image: p.images[0]?.url ?? "/images/products/vase-a.webp", variants: p.variants }} />
            </div>
            <div className="mt-10 border-t border-mist pt-8"><p className="text-[15px] leading-[1.8] text-graphite">{p.description}</p></div>
            <dl className="mt-8 divide-y divide-mist border-y border-mist text-[14px]">
              {specs.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="text-stone">{k}</dt><dd className="text-right">{v}</dd></div>)}
            </dl>
            <details className="group mt-2 border-b border-mist py-4" open>
              <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-semibold"><Truck className="size-4" strokeWidth={1.5} />Informações de entrega</summary>
              <ul className="mt-4 space-y-2 text-sm text-stone">
                {zones.map((z) => <li key={z.id} className="flex justify-between gap-4"><span>{z.name} · {z.eta}</span><span>{z.fee ? formatMZN(z.fee) : "Sob consulta"}</span></li>)}
              </ul>
            </details>
            <p className="mt-4 text-[13px] text-stone">Preço e stock confirmados no momento da encomenda.</p>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t border-mist py-20">
          <div className="container-x">
            <h2 className="display mb-12 text-[clamp(1.8rem,3vw,2.5rem)]">Também pode gostar</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
