import type { Prisma } from "@prisma/client";
import { db } from "./db";

export const PAGE_SIZE = 12;
export type ShopParams = { categoria?: string; min?: string; max?: string; material?: string; cor?: string; stock?: string; ordem?: string; pagina?: string; q?: string };

export async function queryProducts(sp: ShopParams) {
  const where: Prisma.ProductWhereInput = { published: true };
  let category = null as null | { id: string; name: string; slug: string; description: string | null; image: string | null; parent: { name: string; slug: string } | null };
  if (sp.categoria) {
    category = await db.category.findUnique({ where: { slug: sp.categoria }, select: { id: true, name: true, slug: true, description: true, image: true, parent: { select: { name: true, slug: true } }, children: { select: { id: true } } } }).then((c) => {
      if (c) where.categoryId = { in: [c.id, ...c.children.map((x) => x.id)] };
      return c;
    });
  }
  const min = Number(sp.min), max = Number(sp.max);
  if (min > 0 || max > 0) where.price = { ...(min > 0 ? { gte: min } : {}), ...(max > 0 ? { lte: max } : {}) };
  if (sp.material) where.material = { contains: sp.material };
  if (sp.cor) where.OR = [{ color: { contains: sp.cor } }, { colors: { contains: sp.cor } }];
  if (sp.stock === "1") where.stock = { gt: 0 };
  if (sp.q) where.AND = [{ OR: [{ name: { contains: sp.q } }, { description: { contains: sp.q } }, { material: { contains: sp.q } }] }];
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sp.ordem === "preco-asc" ? [{ price: "asc" }] : sp.ordem === "preco-desc" ? [{ price: "desc" }] : sp.ordem === "novidades" ? [{ createdAt: "desc" }] : [{ featured: "desc" }, { createdAt: "asc" }];
  const page = Math.max(1, Number(sp.pagina) || 1);
  return { where, orderBy, page, category };
}
