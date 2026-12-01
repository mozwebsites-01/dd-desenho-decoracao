import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { RESOURCES } from "@/admin/resources";
import { deleteResource } from "@/server/admin-actions";
import { AdminTitle, ConfirmDelete, Flash, Table } from "@/components/admin/ui";
import { formatMZN } from "@/lib/format";

const fmt = (k: string, v: unknown) => typeof v === "boolean" ? (v ? "Sim" : "Não") : k === "fee" ? formatMZN(Number(v)) : v == null || v === "" ? "—" : String(v);

export default async function ResourceList({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const [{ key }, sp] = await Promise.all([params, searchParams]);
  const r = RESOURCES[key];
  if (!r) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: Record<string, unknown>[] = await (db as any)[r.model].findMany({ orderBy: r.orderBy });
  const label = (n: string) => r.fields.find((f) => f.name === n)?.label ?? n;
  return (
    <>
      <AdminTitle title={r.label} sub={`${rows.length} registo(s)`} action={{ href: `/admin/r/${key}/novo`, label: `Adicionar ${r.singular}` }} />
      <Flash ok={sp.ok} err={sp.erro} />
      <Table head={[...r.columns.map(label), ""]}>
        {rows.map((row) => (
          <tr key={String(row.id)}>
            {r.columns.map((c, i) => <td key={c} className="px-4 py-3">{i === 0 ? <Link href={`/admin/r/${key}/${row.id}`} className="font-medium hover:underline">{fmt(c, row[c])}</Link> : fmt(c, row[c])}</td>)}
            <td className="px-4 py-3 text-right"><div className="flex justify-end gap-4"><Link href={`/admin/r/${key}/${row.id}`} className="text-[13px]">Editar</Link><ConfirmDelete action={deleteResource.bind(null, key, String(row.id))} /></div></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
