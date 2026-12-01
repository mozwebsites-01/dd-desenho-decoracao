import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { RESOURCES } from "@/admin/resources";
import { saveResource } from "@/server/admin-actions";
import { ResourceForm } from "@/components/admin/resource-form";
import { AdminTitle } from "@/components/admin/ui";

export default async function ResourceEdit({ params }: { params: Promise<{ key: string; id: string }> }) {
  const { key, id } = await params;
  const r = RESOURCES[key];
  if (!r) notFound();
  const isNew = id === "novo";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = isNew ? {} : await (db as any)[r.model].findUnique({ where: { id } });
  if (!row) notFound();
  const parents = await db.category.findMany({ where: { parentId: null, ...(isNew ? {} : { NOT: { id } }) }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <Link href={`/admin/r/${key}`} className="text-[13px] text-stone">← {r.label}</Link>
      <div className="mt-4"><AdminTitle title={isNew ? `Novo ${r.singular}` : `Editar ${r.singular}`} /></div>
      <ResourceForm fields={r.fields} values={row} action={saveResource.bind(null, key, isNew ? null : id)} options={{ parentCategories: parents.map((p) => ({ value: p.id, label: p.name })) }} />
    </>
  );
}
