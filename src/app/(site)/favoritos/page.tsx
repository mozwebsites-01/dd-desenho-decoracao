import type { Metadata } from "next";
import { FavoritesList } from "@/components/shop/favorites-list";
import { db } from "@/lib/db";
import { productCardSelect } from "@/lib/data";

export const metadata: Metadata = { title: "Favoritos", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const all = await db.product.findMany({ where: { published: true }, select: productCardSelect });
  return (
    <section className="container-x pb-24 pt-32">
      <h1 className="display mb-12 text-[clamp(2.2rem,5vw,4rem)]">Favoritos</h1>
      <FavoritesList products={all} />
    </section>
  );
}
