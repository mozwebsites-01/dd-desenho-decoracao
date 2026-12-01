import { cache } from "react";
import { db } from "./db";
import { CONTENT_DEFAULTS, type ContentKey } from "./content";

export const getNavCategories = cache(async () =>
  db.category.findMany({
    where: { parentId: null }, orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true, image: true, children: { orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } } },
  }),
);

export const getContent = cache(async () => {
  const rows = await db.setting.findMany({ where: { key: { startsWith: "content." } } });
  const out: Record<ContentKey, string> = { ...CONTENT_DEFAULTS };
  for (const r of rows) {
    const k = r.key.slice(8) as ContentKey;
    if (k in out && r.value.trim()) out[k] = r.value;
  }
  return out;
});

export function parsePairs(s: string) {
  return s.split("\n").map((l) => l.split("||")).filter((p) => p[0]?.trim()).map(([a, b]) => ({ title: a.trim(), text: (b ?? "").trim() }));
}

export const productCardSelect = {
  id: true, name: true, slug: true, price: true, comparePrice: true, stock: true, isDemo: true,
  category: { select: { name: true } },
  images: { orderBy: { sortOrder: "asc" as const }, take: 2, select: { url: true, alt: true } },
  variants: { select: { id: true, name: true, price: true, stock: true } },
} as const;
