import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, formatMZN, ORDER_STATUS, PAYMENT_LABEL, PAYMENT_STATUS } from "@/lib/format";
import { updateOrder } from "@/server/admin-actions";
import { waLink } from "@/lib/site";
import { AdminTitle, Card, Flash } from "@/components/admin/ui";

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const [{ id }, { ok }] = await Promise.all([params, searchParams]);
  const o = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  return (
    <>
      <Link href="/admin/encomendas" className="text-[13px] text-stone">← Encomendas</Link>
      <div className="mt-4"><AdminTitle title={`Encomenda ${o.number}`} sub={formatDate(o.createdAt)} /></div>
      <Flash ok={ok} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <ul className="divide-y divide-mist text-sm">{o.items.map((i) => <li key={i.id} className="flex justify-between py-3"><span>{i.quantity} × {i.name}{i.variant && ` (${i.variant})`}</span><span>{formatMZN(i.unitPrice * i.quantity)}</span></li>)}</ul>
          <dl className="mt-4 space-y-1 border-t border-mist pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMZN(o.subtotal)}</dd></div>
            {o.discount > 0 && <div className="flex justify-between"><dt>Desconto {o.couponCode && `(${o.couponCode})`}</dt><dd>−{formatMZN(o.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Entrega</dt><dd>{formatMZN(o.deliveryFee)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatMZN(o.total)}</dd></div>
          </dl>
        </Card>
        <div className="space-y-6">
          <Card>
            <form action={updateOrder.bind(null, o.id)} className="space-y-4">
              <div><label htmlFor="status" className="label">Estado da encomenda</label><select id="status" name="status" defaultValue={o.status} className="field">{Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div><label htmlFor="paymentStatus" className="label">Estado do pagamento</label><select id="paymentStatus" name="paymentStatus" defaultValue={o.paymentStatus} className="field">{Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <p className="text-xs text-stone">Ao cancelar, o stock é reposto automaticamente.</p>
              <button className="btn-dark w-full">Atualizar</button>
            </form>
          </Card>
          <Card>
            <p className="font-semibold">{o.customerName}</p>
            <p className="mt-2 text-sm"><a href={`tel:${o.phone}`} className="hover:underline">{o.phone}</a> · <a href={`mailto:${o.email}`} className="hover:underline">{o.email}</a></p>
            <p className="mt-3 text-sm text-stone">{o.deliveryMethod === "PICKUP" ? "Levantamento na loja" : `${o.address}, ${o.neighborhood}, ${o.city}, ${o.province}`}{o.reference && <><br />Ref.: {o.reference}</>}</p>
            <p className="mt-3 text-sm">Pagamento: {PAYMENT_LABEL[o.paymentMethod]}</p>
            {o.notes && <p className="mt-3 border-t border-mist pt-3 text-sm">“{o.notes}”</p>}
            <a href={waLink(o.phone, `Olá ${o.customerName.split(" ")[0]}, daqui fala a D&D sobre a sua encomenda ${o.number}.`)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4 w-full min-h-10">Contactar por WhatsApp</a>
          </Card>
        </div>
      </div>
    </>
  );
}
