import type { Metadata } from "next";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/site";
import { CheckoutForm } from "@/components/shop/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cupao?: string }> }) {
  const [session, settings, zones, { cupao }] = await Promise.all([auth(), getSettings(), db.deliveryZone.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }), searchParams]);
  const user = session?.user ? await db.user.findUnique({ where: { id: session.user.id }, include: { addresses: { orderBy: { isDefault: "desc" }, take: 1 } } }) : null;
  const a = user?.addresses[0];
  const mpesaLive = Boolean(process.env.MPESA_API_KEY), emolaLive = Boolean(process.env.EMOLA_API_KEY);
  const payments = [
    settings.paymentsMpesa === "true" && { id: "MPESA" as const, label: "M-Pesa", note: mpesaLive ? "Receberá um pedido de confirmação no telemóvel." : "Integração em preparação: a equipa contacta-o para concluir o pagamento." },
    settings.paymentsEmola === "true" && { id: "EMOLA" as const, label: "e-Mola", note: emolaLive ? "Receberá um pedido de confirmação no telemóvel." : "Integração em preparação: a equipa contacta-o para concluir o pagamento." },
    settings.paymentsBank === "true" && { id: "BANK_TRANSFER" as const, label: "Transferência bancária", note: "Dados bancários enviados após a encomenda." },
    settings.paymentsCod === "true" && { id: "CASH_ON_DELIVERY" as const, label: "Pagamento na entrega", note: "Pague quando receber a encomenda." },
    { id: "WHATSAPP" as const, label: "Finalizar pelo WhatsApp", note: "Enviamos o resumo da encomenda para o nosso WhatsApp para confirmar tudo consigo." },
  ].filter(Boolean) as { id: "MPESA" | "EMOLA" | "BANK_TRANSFER" | "CASH_ON_DELIVERY" | "WHATSAPP"; label: string; note: string }[];
  return (
    <section className="container-x pb-24 pt-32">
      <h1 className="display mb-12 text-[clamp(2.2rem,5vw,4rem)]">Checkout</h1>
      <CheckoutForm zones={zones} payments={payments} pickupEnabled={settings.pickupEnabled === "true"} initialCoupon={cupao}
        defaults={user ? { customerName: user.name, email: user.email, phone: user.phone ?? "", ...(a ? { province: a.province, city: a.city, neighborhood: a.neighborhood, address: a.street, reference: a.reference ?? "" } : {}) } : {}} />
    </section>
  );
}
