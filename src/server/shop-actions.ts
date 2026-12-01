"use server";
import crypto from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { cartItemSchema, checkoutSchema } from "@/lib/validation";
import { getProvider } from "@/lib/payments";
import { getSettings, waLink } from "@/lib/site";
import { formatMZN, PAYMENT_LABEL } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { notify } from "@/lib/mail";

type Item = z.infer<typeof cartItemSchema>;
export type PricedLine = { productId: string; variantId: string | null; name: string; variant: string | null; unitPrice: number; quantity: number; available: number; issue?: string };
export type Pricing = { lines: PricedLine[]; subtotal: number; discount: number; deliveryFee: number; total: number; couponMessage?: string; couponValid: boolean; deliveryLabel?: string };

/** Recalcula tudo no servidor: preços, stock, cupão e entrega. Nunca confia no cliente. */
async function computePricing(items: Item[], couponCode?: string, deliveryMethod?: string, zoneId?: string): Promise<Pricing> {
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await db.product.findMany({ where: { id: { in: ids }, published: true }, include: { variants: true } });
  const lines: PricedLine[] = items.map((it) => {
    const p = products.find((x) => x.id === it.productId);
    if (!p) return { productId: it.productId, variantId: it.variantId ?? null, name: "Produto indisponível", variant: null, unitPrice: 0, quantity: it.quantity, available: 0, issue: "Este produto já não está disponível." };
    const v = it.variantId ? p.variants.find((x) => x.id === it.variantId) : null;
    if (it.variantId && !v) return { productId: p.id, variantId: null, name: p.name, variant: null, unitPrice: p.price, quantity: it.quantity, available: 0, issue: "A variação escolhida já não existe." };
    const available = v ? v.stock : p.stock;
    return {
      productId: p.id, variantId: v?.id ?? null, name: p.name, variant: v?.name ?? null, unitPrice: v?.price ?? p.price, quantity: it.quantity, available,
      issue: available <= 0 ? "Esgotado." : available < it.quantity ? `Apenas ${available} disponível(eis).` : undefined,
    };
  });
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  let discount = 0, couponValid = false, couponMessage: string | undefined;
  if (couponCode) {
    const c = await db.coupon.findUnique({ where: { code: couponCode.trim().toUpperCase() } });
    if (!c || !c.active || (c.expiresAt && c.expiresAt < new Date()) || (c.maxUses !== null && c.uses >= c.maxUses)) couponMessage = "Cupão inválido ou expirado.";
    else if (subtotal < c.minTotal) couponMessage = `Este cupão requer um mínimo de ${formatMZN(c.minTotal)}.`;
    else {
      discount = c.type === "PERCENT" ? Math.round((subtotal * Math.min(c.value, 100)) / 100) : Math.min(c.value, subtotal);
      couponValid = true; couponMessage = `Cupão ${c.code} aplicado.`;
    }
  }

  let deliveryFee = 0, deliveryLabel: string | undefined;
  if (deliveryMethod === "DELIVERY" && zoneId) {
    const z = await db.deliveryZone.findFirst({ where: { id: zoneId, active: true } });
    if (z) { deliveryFee = z.fee; deliveryLabel = `${z.name} (${z.eta})${z.fee === 0 ? " — taxa a combinar" : ""}`; }
  } else if (deliveryMethod === "PICKUP") deliveryLabel = "Levantamento na loja";

  return { lines, subtotal, discount, deliveryFee, total: Math.max(0, subtotal - discount + deliveryFee), couponValid, couponMessage, deliveryLabel };
}

export async function priceCart(input: { items: Item[]; couponCode?: string; deliveryMethod?: string; zoneId?: string }) {
  const items = z.array(cartItemSchema).max(50).safeParse(input.items);
  if (!items.success) return null;
  return computePricing(items.data, input.couponCode?.slice(0, 40), input.deliveryMethod, input.zoneId);
}

export type PlaceOrderResult = { ok: true; number: string; whatsapp?: string } | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined>; pricing?: Pricing };

export async function placeOrder(raw: unknown): Promise<PlaceOrderResult> {
  const ip = await clientIp();
  if (!rateLimit(`order:${ip}`, 5, 10 * 60_000).ok) return { ok: false, message: "Demasiadas tentativas. Aguarde alguns minutos." };
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Verifique os dados do formulário.", fieldErrors: parsed.error.flatten().fieldErrors };
  const d = parsed.data;
  const settings = await getSettings();

  const enabled: Record<string, boolean> = {
    MPESA: settings.paymentsMpesa === "true", EMOLA: settings.paymentsEmola === "true", BANK_TRANSFER: settings.paymentsBank === "true",
    CASH_ON_DELIVERY: settings.paymentsCod === "true", WHATSAPP: true,
  };
  if (!enabled[d.paymentMethod]) return { ok: false, message: "Método de pagamento indisponível." };
  if (d.deliveryMethod === "PICKUP" && settings.pickupEnabled !== "true") return { ok: false, message: "O levantamento na loja não está disponível de momento." };
  if (d.deliveryMethod === "DELIVERY" && !d.deliveryZoneId) return { ok: false, message: "Escolha a zona de entrega.", fieldErrors: { deliveryZoneId: ["Escolha a zona de entrega"] } };

  const pricing = await computePricing(d.items, d.couponCode, d.deliveryMethod, d.deliveryZoneId);
  if (pricing.lines.some((l) => l.issue)) return { ok: false, message: "Alguns artigos mudaram de preço ou disponibilidade. Reveja o carrinho.", pricing };
  if (d.couponCode && !pricing.couponValid) return { ok: false, message: pricing.couponMessage ?? "Cupão inválido.", pricing };

  const session = await auth();
  const number = `DD-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  try {
    await db.$transaction(async (tx) => {
      // Reserva de stock atómica: só decrementa se ainda houver quantidade suficiente.
      for (const l of pricing.lines) {
        const r = l.variantId
          ? await tx.productVariant.updateMany({ where: { id: l.variantId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } })
          : await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } });
        if (r.count !== 1) throw new Error("STOCK");
      }
      if (pricing.couponValid && d.couponCode) await tx.coupon.update({ where: { code: d.couponCode.trim().toUpperCase() }, data: { uses: { increment: 1 } } });
      await tx.order.create({
        data: {
          number, userId: session?.user?.id ?? null,
          customerName: d.customerName, phone: d.phone, email: d.email.toLowerCase(),
          province: d.province, city: d.city, neighborhood: d.neighborhood, address: d.address, reference: d.reference || null,
          deliveryMethod: d.deliveryMethod, paymentMethod: d.paymentMethod, notes: d.notes || null,
          subtotal: pricing.subtotal, deliveryFee: pricing.deliveryFee, discount: pricing.discount, total: pricing.total,
          couponCode: pricing.couponValid ? d.couponCode!.toUpperCase() : null,
          items: { create: pricing.lines.map((l) => ({ productId: l.productId, name: l.name, variant: l.variant, unitPrice: l.unitPrice, quantity: l.quantity })) },
        },
      });
    });
  } catch (e) {
    if (e instanceof Error && e.message === "STOCK") return { ok: false, message: "Um dos artigos esgotou entretanto. Reveja o carrinho.", pricing: await computePricing(d.items, d.couponCode, d.deliveryMethod, d.deliveryZoneId) };
    console.error(e);
    return { ok: false, message: "Não foi possível registar a encomenda. Tente novamente." };
  }

  const payment = await getProvider(d.paymentMethod).initiate({ orderNumber: number, amount: pricing.total, phone: d.phone });
  await db.order.update({ where: { number }, data: { paymentStatus: payment.status, paymentRef: payment.reference ?? null } });

  const summary = [
    `Olá D&D! Gostaria de ${d.paymentMethod === "WHATSAPP" ? "finalizar" : "confirmar"} a encomenda ${number}:`,
    ...pricing.lines.map((l) => `• ${l.quantity} × ${l.name}${l.variant ? ` (${l.variant})` : ""} — ${formatMZN(l.unitPrice * l.quantity)}`),
    `Subtotal: ${formatMZN(pricing.subtotal)}`,
    ...(pricing.discount ? [`Desconto: −${formatMZN(pricing.discount)}`] : []),
    `Entrega: ${pricing.deliveryLabel ?? "—"}${pricing.deliveryFee ? ` · ${formatMZN(pricing.deliveryFee)}` : ""}`,
    `Total: ${formatMZN(pricing.total)}`,
    `Pagamento: ${PAYMENT_LABEL[d.paymentMethod]}`,
    `Nome: ${d.customerName} · ${d.phone}`,
    `Morada: ${d.address}, ${d.neighborhood}, ${d.city}, ${d.province}`,
  ].join("\n");
  await notify(`Nova encomenda ${number} — ${formatMZN(pricing.total)}`, summary);

  return { ok: true, number, whatsapp: waLink(settings.whatsapp, summary) };
}
