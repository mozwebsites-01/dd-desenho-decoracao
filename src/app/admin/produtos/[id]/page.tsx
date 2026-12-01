import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { saveProduct, deleteProduct } from "@/server/admin-actions";
import { ProductForm } from "@/components/admin/product-form";
import { AdminTitle, ConfirmDelete } from "@/components/admin/ui";

export default async function ProductEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "novo";
  const p = isNew ? undefined : await db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: true } });
  if (!isNew && !p) notFound();
  const categories = await db.category.findMany({ where: { parentId: null }, orderBy: { sortOrder: "asc" }, include: { children: { orderBy: { sortOrder: "asc" } } } });
  return (
    <>
      <Link href="/admin/produtos" className="text-[13px] text-stone">← Produtos</Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <AdminTitle title={isNew ? "Novo produto" : p!.name} />
        {p && <div className="flex gap-6"><Link href={`/loja/produto/${p.slug}`} className="text-[13px]" target="_blank">Ver no site</Link><ConfirmDelete action={deleteProduct.bind(null, p.id)} /></div>}
      </div>
      <ProductForm action={saveProduct.bind(null, p?.id ?? null)} p={p as never} categories={categories} />
    </>
  );
}
