import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatMZN, ORDER_STATUS } from "@/lib/format";
import { AdminTitle, Card, Table } from "@/components/admin/ui";

export default async function Dashboard() {
  const since = new Date(Date.now() - 29 * 86400000); since.setHours(0, 0, 0, 0);
  const valid = { status: { not: "CANCELLED" } };
  const [sales, orders, products, customers, quotes, newQuotes, recent, lowP, lowV, last30] = await Promise.all([
    db.order.aggregate({ where: valid, _sum: { total: true } }),
    db.order.count(), db.product.count(), db.user.count({ where: { role: "CUSTOMER" } }),
    db.quoteRequest.count(), db.quoteRequest.count({ where: { status: "NEW" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    db.product.findMany({ where: { stock: { lte: 3 }, variants: { none: {} } }, take: 10, select: { id: true, name: true, stock: true } }),
    db.productVariant.findMany({ where: { stock: { lte: 2 } }, take: 10, include: { product: { select: { id: true, name: true } } } }),
    db.order.findMany({ where: { ...valid, createdAt: { gte: since } }, select: { total: true, createdAt: true } }),
  ]);
  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(since.getTime() + i * 86400000); return { key: d.toISOString().slice(0, 10), label: d.getDate(), total: 0 }; });
  for (const o of last30) { const k = o.createdAt.toISOString().slice(0, 10); const d = days.find((x) => x.key === k); if (d) d.total += o.total; }
  const max = Math.max(1, ...days.map((d) => d.total));
  const stats = [["Total de vendas", formatMZN(sales._sum.total ?? 0)], ["Encomendas", orders], ["Produtos", products], ["Clientes", customers], ["Pedidos de orçamento", `${quotes}${newQuotes ? ` (${newQuotes} novos)` : ""}`]];
  return (
    <>
      <AdminTitle title="Dashboard" sub="Dados reais da base de dados (exclui encomendas canceladas)." />
      <div className="grid grid-cols-2 gap-px border border-mist bg-mist xl:grid-cols-5 [&>*]:border-0 [&>*:last-child]:col-span-2 xl:[&>*:last-child]:col-span-1">
        {stats.map(([k, v]) => <Card key={k}><p className="text-[12px] text-stone">{k}</p><p className="mt-4 font-display text-[1.6rem] font-medium tracking-[-0.03em] tabular-nums">{v}</p></Card>)}
      </div>
      <Card className="mt-6">
        <p className="text-[12px] text-stone">Vendas — últimos 30 dias</p>
        <div className="mt-6 flex h-48 items-end gap-1" role="img" aria-label={`Gráfico de vendas dos últimos 30 dias, total ${formatMZN(days.reduce((s, d) => s + d.total, 0))}`}>
          {days.map((d) => (
            <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="bg-ink transition-colors group-hover:bg-stone" style={{ height: `${(d.total / max) * 100}%`, minHeight: d.total ? 2 : 1, opacity: d.total ? 1 : 0.15 }} />
              <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap bg-ink px-2 py-1 text-[10px] text-white group-hover:block">{d.key.slice(5)} · {formatMZN(d.total)}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-stone"><span>{days[0].key.slice(5)}</span><span>{days[29].key.slice(5)}</span></div>
      </Card>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <p className="mb-3 text-[12px] text-stone">Encomendas recentes</p>
          {recent.length === 0 ? <Card><p className="text-sm text-stone">Ainda não existem encomendas.</p></Card> : (
            <Table head={["Nº", "Cliente", "Data", "Estado", "Total"]}>
              {recent.map((o) => <tr key={o.id}><td className="px-4 py-3"><Link href={`/admin/encomendas/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td><td className="px-4 py-3">{o.customerName}</td><td className="px-4 py-3">{formatDate(o.createdAt)}</td><td className="px-4 py-3">{ORDER_STATUS[o.status]}</td><td className="px-4 py-3">{formatMZN(o.total)}</td></tr>)}
            </Table>
          )}
        </div>
        <div>
          <p className="mb-3 text-[12px] text-stone">Stock baixo</p>
          <Card>
            {lowP.length + lowV.length === 0 ? <p className="text-sm text-stone">Sem alertas.</p> : (
              <ul className="space-y-2 text-sm">
                {lowP.map((p) => <li key={p.id} className="flex justify-between gap-3"><Link href={`/admin/produtos/${p.id}`} className="hover:underline">{p.name}</Link><span className={p.stock === 0 ? "text-red-700" : ""}>{p.stock}</span></li>)}
                {lowV.map((v) => <li key={v.id} className="flex justify-between gap-3"><Link href={`/admin/produtos/${v.product.id}`} className="hover:underline">{v.product.name} · {v.name}</Link><span className={v.stock === 0 ? "text-red-700" : ""}>{v.stock}</span></li>)}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
