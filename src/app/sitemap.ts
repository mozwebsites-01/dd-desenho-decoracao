import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { SITE } from "@/lib/site";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, projects, posts, services, cats] = await Promise.all([
    db.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.project.findMany({ where: { published: true }, select: { slug: true, createdAt: true } }),
    db.post.findMany({ where: { published: true }, select: { slug: true, publishedAt: true } }),
    db.service.findMany({ where: { published: true }, select: { slug: true } }),
    db.category.findMany({ select: { slug: true } }),
  ]);
  const u = (p: string) => `${SITE.url}${p}`;
  return [
    ...["", "/sobre", "/servicos", "/projetos", "/loja", "/blog", "/contactos", "/orcamento"].map((p) => ({ url: u(p), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...services.map((s) => ({ url: u(`/servicos/${s.slug}`), priority: 0.7 })),
    ...projects.map((p) => ({ url: u(`/projetos/${p.slug}`), lastModified: p.createdAt, priority: 0.6 })),
    ...posts.map((p) => ({ url: u(`/blog/${p.slug}`), lastModified: p.publishedAt, priority: 0.6 })),
    ...cats.map((c) => ({ url: u(`/loja?categoria=${c.slug}`), priority: 0.6 })),
    ...products.map((p) => ({ url: u(`/loja/produto/${p.slug}`), lastModified: p.updatedAt, priority: 0.7 })),
    ...[...["privacidade", "termos", "entregas-e-devolucoes"].map((s) => `legal/${s}`), "creditos"].map((s) => ({ url: u(`/${s}`), priority: 0.2 })),
  ];
}
