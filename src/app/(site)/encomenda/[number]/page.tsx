import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatMZN, ORDER_STATUS, PAYMENT_LABEL, PAYMENT_STATUS } from "@/lib/format";
import { getSettings, waLink, WA_MESSAGES } from "@/lib/site";

export const metadata: Metadata = { title: "Encomenda", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Acesso: dono autenticado, staff, ou quem conhece número + e-mail da encomenda. */
export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ e?: string }> }) {
  const [{ number }, { e }, session, settings] = await Promise.all([params, searchParams, auth(), getSettings()]);
  const o = await db.order.findUnique({ where: { number }, include: { items: true } });
  const staff = session?.user?.role === "ADMIN" || session?.user?.role === "EDITOR";
  if (!o || !(staff || (session?.user && o.userId === session.user.id) || (e && e.toLowerCase() === o.email))) notFound();
  return (
    <section className="container-x max-w-3xl pb-24 pt-32">
      <p className="eyebrow text-stone">Encomenda registada</p>
      <h1 className="display mt-4 text-[clamp(2rem,5vw,3.5rem)]">Obrigado, {o.customerName.split(" ")[0]}.</h1>
      <p className="mt-6 text-lg text-stone">A sua encomenda <strong className="text-ink">{o.number}</strong> foi registada. Estado: {ORDER_STATUS[o.status]} · Pagamento: {PAYMENT_STATUS[o.paymentStatus]}.</p>
      <div className="mt-10 border border-mist p-6 text-sm">
        <p className="font-semibold">{PAYMENT_LABEL[o.paymentMethod]}</p>
        <p className="mt-2 text-stone">
          {o.paymentMethod === "BANK_TRANSFER" ? (settings.bankDetails || "Os dados bancários serão enviados pela nossa equipa.") + ` Referência: ${o.number}.`
            : o.paymentMethod === "CASH_ON_DELIVERY" ? "Pagará no momento da entrega. Entraremos em contacto para agendar."
            : o.paymentMethod === "WHATSAPP" ? "Concluiremos a encomenda consigo através do WhatsApp."
            : "A nossa equipa irá contactá-lo para concluir o pagamento. Nenhum valor foi cobrado automaticamente."}
        </p>
      </div>
      <ul className="mt-10 divide-y divide-mist border-y border-mist">
        {o.items.map((i) => <li key={i.id} className="flex justify-between py-4 text-sm"><span>{i.quantity} × {i.name}{i.variant ? ` (${i.variant})` : ""}</span><span>{formatMZN(i.unitPrice * i.quantity)}</span></li>)}
      </ul>
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMZN(o.subtotal)}</dd></div>
        {o.discount > 0 && <div className="flex justify-between"><dt>Desconto</dt><dd>−{formatMZN(o.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Entrega</dt><dd>{o.deliveryMethod === "PICKUP" ? "Levantamento" : o.deliveryFee ? formatMZN(o.deliveryFee) : "A combinar"}</dd></div>
        <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{formatMZN(o.total)}</dd></div>
      </dl>
      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <a href={waLink(settings.whatsapp, WA_MESSAGES.order(o.number))} target="_blank" rel="noopener noreferrer" className="btn-dark">Confirmar pelo WhatsApp</a>
        <Link href={session?.user ? "/conta" : "/loja"} className="btn-outline">{session?.user ? "Ver as minhas encomendas" : "Continuar a comprar"}</Link>
      </div>
    </section>
  );
}
