import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatMZN } from "@/lib/format";
import { AdminTitle, Flash, Table } from "@/components/admin/ui";

export default async function Products({ searchParams }: { searchParams: Promise<{ ok?: string; q?: string }> }) {
  const { ok, q } = await searchParams;
  const products = await db.product.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }] } : {},
    orderBy: { createdAt: "desc" }, include: { category: true, images: { take: 1, orderBy: { sortOrder: "asc" } }, variants: true },
  });
  return (
    <>
      <AdminTitle title="Produtos" sub={`${products.length} produto(s)`} action={{ href: "/admin/produtos/novo", label: "Novo produto" }} />
      <Flash ok={ok} />
      <form className="mb-4"><input name="q" defaultValue={q} placeholder="Pesquisar por nome ou referência" aria-label="Pesquisar produtos" className="field max-w-sm bg-white" /></form>
      <Table head={["", "Produto", "Categoria", "Preço", "Stock", "Estado"]}>
        {products.map((p) => {
          const stock = p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock;
          return (
            <tr key={p.id}>
              <td className="px-4 py-2"><div className="relative h-12 w-10 bg-paper">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-cover" />}</div></td>
              <td className="px-4 py-2"><Link href={`/admin/produtos/${p.id}`} className="font-medium hover:underline">{p.name}</Link><p className="text-xs text-stone">{p.sku}{p.isDemo && " · demo"}</p></td>
              <td className="px-4 py-2">{p.category.name}</td>
              <td className="px-4 py-2">{formatMZN(p.price)}{p.comparePrice && <span className="ml-1 text-xs text-stone line-through">{formatMZN(p.comparePrice)}</span>}</td>
              <td className={`px-4 py-2 ${stock <= 3 ? "font-semibold text-red-700" : ""}`}>{stock}</td>
              <td className="px-4 py-2 text-xs">{p.published ? "Publicado" : "Rascunho"}{p.featured && " · Destaque"}</td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
