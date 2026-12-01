import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatMZN, ORDER_STATUS, PAYMENT_LABEL, PAYMENT_STATUS } from "@/lib/format";
import { AdminTitle, Table } from "@/components/admin/ui";

export default async function Orders({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const orders = await db.order.findMany({ where: estado ? { status: estado } : {}, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <>
      <AdminTitle title="Encomendas" sub={`${orders.length} encomenda(s)`} />
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <Link href="/admin/encomendas" className={`border px-3 py-1.5 ${!estado ? "border-ink bg-ink text-white" : "border-mist bg-white"}`}>Todas</Link>
        {Object.entries(ORDER_STATUS).map(([k, v]) => <Link key={k} href={`/admin/encomendas?estado=${k}`} className={`border px-3 py-1.5 ${estado === k ? "border-ink bg-ink text-white" : "border-mist bg-white"}`}>{v}</Link>)}
      </div>
      <Table head={["Nº", "Cliente", "Data", "Pagamento", "Estado", "Total"]}>
        {orders.map((o) => (
          <tr key={o.id}>
            <td className="px-4 py-3"><Link href={`/admin/encomendas/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td>
            <td className="px-4 py-3">{o.customerName}<p className="text-xs text-stone">{o.phone}</p></td>
            <td className="px-4 py-3">{formatDate(o.createdAt)}</td>
            <td className="px-4 py-3">{PAYMENT_LABEL[o.paymentMethod]}<p className="text-xs text-stone">{PAYMENT_STATUS[o.paymentStatus]}</p></td>
            <td className="px-4 py-3">{ORDER_STATUS[o.status]}</td>
            <td className="px-4 py-3 font-semibold">{formatMZN(o.total)}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
