import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { SimpleMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Share } from "@/components/ui/share";

export const revalidate = 300;
export async function generateStaticParams() {
  return (await db.post.findMany({ select: { slug: true } })).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await db.post.findUnique({ where: { slug: (await params).slug } });
  if (!p) return {};
  return { title: p.title, description: p.excerpt, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: "article", images: [p.cover], publishedTime: p.publishedAt.toISOString() } };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await db.post.findUnique({ where: { slug: (await params).slug } });
  if (!p || !p.published) notFound();
  const related = await db.post.findMany({ where: { published: true, NOT: { id: p.id } }, orderBy: [{ publishedAt: "desc" }], take: 3 });
  related.sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category));
  const url = `${SITE.url}/blog/${p.slug}`;
  const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, image: `${SITE.url}${p.cover}`, datePublished: p.publishedAt.toISOString(), author: { "@type": "Organization", name: SITE.name }, publisher: { "@type": "Organization", name: SITE.name } };
  return (
    <article>
      <header className="container-x pb-12 pt-32 md:pt-40">
        <Breadcrumbs items={[{ label: "Inspirações", href: "/blog" }, { label: p.category, href: `/blog?categoria=${encodeURIComponent(p.category)}` }, { label: p.title }]} />
        <div className="mx-auto mt-14 max-w-4xl text-center">
          <p className="eyebrow text-stone">{p.category} · {formatDate(p.publishedAt)} · {p.readMinutes} min de leitura</p>
          <h1 className="mt-6 font-display text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{p.title}</h1>
          <p className="mx-auto mt-6 max-w-2xl font-serif text-2xl italic text-stone">{p.excerpt}</p>
        </div>
      </header>
      <div className="container-x"><div className="relative aspect-[21/9] overflow-hidden bg-paper"><Image src={p.cover} alt={p.title} fill priority sizes="100vw" className="object-cover" /></div></div>
      <div className="container-x mx-auto max-w-3xl py-16 md:py-24">
        <SimpleMarkdown text={p.content} />
        <div className="mt-14 border-t border-mist pt-8"><Share url={url} title={p.title} /></div>
      </div>
      <section className="border-t border-mist bg-paper py-20">
        <div className="container-x">
          <p className="eyebrow mb-8 text-stone">Artigos relacionados</p>
          <ul className="grid gap-8 md:grid-cols-3">
            {related.map((r) => <li key={r.id}><Link href={`/blog/${r.slug}`} className="group block"><div className="relative aspect-[4/3] overflow-hidden bg-mist"><Image src={r.cover} alt={r.title} fill sizes="33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></div><p className="eyebrow mt-5 text-stone">{r.category}</p><h3 className="mt-2 font-display text-lg font-medium tracking-tight">{r.title}</h3></Link></li>)}
          </ul>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
