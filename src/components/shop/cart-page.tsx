"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "../store-provider";
import { Qty } from "../layout/cart-drawer";
import { formatMZN } from "@/lib/format";
import { priceCart, type Pricing } from "@/server/shop-actions";

export function CartPage() {
  const { cart, setQty, remove, keyOf, ready } = useStore();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<string | undefined>();
  const [pricing, setPricing] = useState<Pricing | null>(null);

  useEffect(() => {
    if (!ready || cart.length === 0) { setPricing(null); return; }
    let alive = true;
    priceCart({ items: cart.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.quantity })), couponCode: applied })
      .then((p) => alive && setPricing(p));
    return () => { alive = false; };
  }, [cart, applied, ready]);

  if (!ready) return <div className="skeleton h-64" />;
  if (cart.length === 0) return (
    <div className="py-24 text-center">
      <p className="font-display text-3xl font-medium tracking-tight">O seu carrinho está vazio</p>
      <p className="mt-3 text-stone">Descubra peças para transformar o seu espaço.</p>
      <Link href="/loja" className="btn-dark mt-8">Explorar a loja</Link>
    </div>
  );
  return (
    <div className="grid gap-14 lg:grid-cols-12">
      <ul className="divide-y divide-mist border-y border-mist lg:col-span-8">
        {cart.map((l, i) => {
          const k = keyOf(l); const srv = pricing?.lines[i];
          return (
            <li key={k} className="grid grid-cols-[96px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr_auto]">
              <Link href={`/loja/produto/${l.slug}`} className="relative aspect-[5/6] bg-paper"><Image src={l.image} alt={l.name} fill sizes="120px" className="object-cover" /></Link>
              <div>
                <Link href={`/loja/produto/${l.slug}`} className="font-medium">{l.name}</Link>
                {l.variant && <p className="mt-1 text-sm text-stone">{l.variant}</p>}
                <p className="mt-1 text-sm text-stone">{formatMZN(srv?.unitPrice ?? l.price)} / un.</p>
                {srv?.issue && <p role="alert" className="mt-2 text-sm text-red-700">{srv.issue}</p>}
                <div className="mt-4 flex items-center gap-5"><Qty value={l.quantity} onChange={(q) => setQty(k, q)} /><button onClick={() => remove(k)} className="link-u text-xs text-stone">Remover</button></div>
              </div>
              <p className="col-start-2 font-semibold sm:col-start-auto">{formatMZN((srv?.unitPrice ?? l.price) * l.quantity)}</p>
            </li>
          );
        })}
      </ul>
      <aside className="lg:col-span-4">
        <div className="bg-paper p-8">
          <p className="text-[15px] font-medium">Resumo</p>
          <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(coupon.trim() || undefined); }}>
            <label htmlFor="coupon" className="sr-only">Cupão</label>
            <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Código de cupão" className="field py-2" />
            <button className="border border-ink px-4 text-[13px] font-medium">Aplicar</button>
          </form>
          {pricing?.couponMessage && <p role="status" className={`mt-2 text-sm ${pricing.couponValid ? "text-graphite" : "text-red-700"}`}>{pricing.couponMessage}</p>}
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{pricing ? formatMZN(pricing.subtotal) : "…"}</dd></div>
            {pricing && pricing.discount > 0 && <div className="flex justify-between"><dt>Desconto</dt><dd>−{formatMZN(pricing.discount)}</dd></div>}
            <div className="flex justify-between text-stone"><dt>Entrega</dt><dd>Calculada no checkout</dd></div>
            <div className="flex justify-between border-t border-mist pt-3 text-[1.15rem] font-medium tabular-nums"><dt>Total</dt><dd>{pricing ? formatMZN(pricing.subtotal - pricing.discount) : "…"}</dd></div>
          </dl>
          <Link href={applied ? `/checkout?cupao=${encodeURIComponent(applied)}` : "/checkout"} aria-disabled={pricing?.lines.some((l) => l.issue)} className={`btn-dark mt-8 w-full ${pricing?.lines.some((l) => l.issue) ? "pointer-events-none opacity-50" : ""}`}>Finalizar encomenda</Link>
          <Link href="/loja" className="mt-4 block text-center text-xs text-stone underline-offset-4 hover:underline">Continuar a comprar</Link>
        </div>
      </aside>
    </div>
  );
}
