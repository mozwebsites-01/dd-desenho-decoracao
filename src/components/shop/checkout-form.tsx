"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useStore } from "../store-provider";
import { checkoutSchema, PROVINCES } from "@/lib/validation";
import { formatMZN } from "@/lib/format";
import { placeOrder, priceCart, type Pricing } from "@/server/shop-actions";

type Form = z.infer<typeof checkoutSchema>;
type Zone = { id: string; name: string; fee: number; eta: string };
type Pay = { id: Form["paymentMethod"]; label: string; note: string };

export function CheckoutForm({ zones, payments, pickupEnabled, defaults, initialCoupon }: { zones: Zone[]; payments: Pay[]; pickupEnabled: boolean; defaults: Partial<Form>; initialCoupon?: string }) {
  const { cart, ready, clear, toast } = useStore();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const items = useMemo(() => cart.map((l) => ({ productId: l.productId, variantId: l.variantId ?? null, quantity: l.quantity })), [cart]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { deliveryMethod: "DELIVERY", paymentMethod: payments[0]?.id, province: "Maputo Província", couponCode: initialCoupon ?? "", items: [], ...defaults },
  });
  const delivery = watch("deliveryMethod"), zoneId = watch("deliveryZoneId"), coupon = watch("couponCode"), payment = watch("paymentMethod");
  useEffect(() => { setValue("items", items); }, [items, setValue]);
  useEffect(() => {
    if (!ready || !items.length) return;
    const t = setTimeout(() => priceCart({ items, couponCode: coupon || undefined, deliveryMethod: delivery, zoneId }).then(setPricing), 250);
    return () => clearTimeout(t);
  }, [items, coupon, delivery, zoneId, ready]);

  if (!ready) return <div className="skeleton h-96" />;
  if (!cart.length) return <div className="py-20 text-center"><p className="text-stone">O seu carrinho está vazio.</p><Link href="/loja" className="btn-dark mt-6">Explorar a loja</Link></div>;

  const submit = (data: Form) => start(async () => {
    setServerError(null);
    const r = await placeOrder({ ...data, items });
    if (!r.ok) { setServerError(r.message); if (r.pricing) setPricing(r.pricing); toast(r.message, "error"); return; }
    clear();
    if (data.paymentMethod === "WHATSAPP" && r.whatsapp) window.open(r.whatsapp, "_blank", "noopener");
    router.push(`/encomenda/${r.number}?e=${encodeURIComponent(data.email)}`);
  });
  const err = (k: keyof Form) => errors[k]?.message as string | undefined;
  const F = ({ k, label, type = "text", auto, span }: { k: keyof Form; label: string; type?: string; auto?: string; span?: boolean }) => (
    <div className={span ? "sm:col-span-2" : ""}>
      <label htmlFor={k} className="label">{label}</label>
      <input id={k} type={type} autoComplete={auto} aria-invalid={Boolean(err(k))} className="field" {...register(k)} />
      {err(k) && <p role="alert" className="mt-1.5 text-xs text-red-700">{err(k)}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-14 lg:grid-cols-12">
      <div className="space-y-16 lg:col-span-7">
        <fieldset className="[&_legend+*]:clear-both">
          <legend className="float-left mb-8 flex w-full items-baseline gap-4 border-t border-ink pt-5 font-display text-[1.35rem] font-medium tracking-tight"><span className="font-sans text-[13px] font-normal text-stone">01</span>Os seus dados</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            {F({ k: "customerName", label: "Nome completo *", auto: "name", span: true })}
            {F({ k: "phone", label: "Telefone *", type: "tel", auto: "tel" })}
            {F({ k: "email", label: "E-mail *", type: "email", auto: "email" })}
          </div>
        </fieldset>
        <fieldset className="[&_legend+*]:clear-both">
          <legend className="float-left mb-8 flex w-full items-baseline gap-4 border-t border-ink pt-5 font-display text-[1.35rem] font-medium tracking-tight"><span className="font-sans text-[13px] font-normal text-stone">02</span>Entrega</legend>
          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <Radio name="deliveryMethod" value="DELIVERY" label="Entrega ao domicílio" reg={register("deliveryMethod")} checked={delivery === "DELIVERY"} />
            {pickupEnabled && <Radio name="deliveryMethod" value="PICKUP" label="Levantamento na loja" reg={register("deliveryMethod")} checked={delivery === "PICKUP"} />}
          </div>
          {delivery === "DELIVERY" && (
            <div className="mb-6">
              <label htmlFor="deliveryZoneId" className="label">Zona de entrega *</label>
              <select id="deliveryZoneId" className="field" defaultValue="" {...register("deliveryZoneId")} aria-invalid={Boolean(err("deliveryZoneId"))}>
                <option value="" disabled>Selecione a zona</option>
                {zones.map((z) => <option key={z.id} value={z.id}>{z.name} — {z.fee ? formatMZN(z.fee) : "a combinar"} · {z.eta}</option>)}
              </select>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="province" className="label">Província *</label>
              <select id="province" className="field" {...register("province")}>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select>
            </div>
            {F({ k: "city", label: "Cidade ou distrito *", auto: "address-level2" })}
            {F({ k: "neighborhood", label: "Bairro *" })}
            {F({ k: "address", label: "Endereço *", auto: "street-address" })}
            {F({ k: "reference", label: "Referência de localização", span: true })}
          </div>
        </fieldset>
        <fieldset className="[&_legend+*]:clear-both">
          <legend className="float-left mb-8 flex w-full items-baseline gap-4 border-t border-ink pt-5 font-display text-[1.35rem] font-medium tracking-tight"><span className="font-sans text-[13px] font-normal text-stone">03</span>Pagamento</legend>
          <div className="grid gap-3">
            {payments.map((p) => <Radio key={p.id} name="paymentMethod" value={p.id} label={p.label} note={p.note} reg={register("paymentMethod")} checked={payment === p.id} />)}
          </div>
        </fieldset>
        <div>
          <label htmlFor="notes" className="label">Observações</label>
          <textarea id="notes" rows={4} className="field" {...register("notes")} />
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="bg-paper p-8 lg:sticky lg:top-28">
          <p className="text-[15px] font-medium">A sua encomenda</p>
          <ul className="mt-6 space-y-4">
            {cart.map((l, i) => (
              <li key={l.productId + (l.variantId ?? "")} className="flex gap-4 text-sm">
                <div className="relative h-20 w-16 shrink-0 bg-white"><Image src={l.image} alt="" fill sizes="64px" className="object-cover" /><span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-ink text-[10px] text-white">{l.quantity}</span></div>
                <div className="flex-1"><p className="font-medium">{l.name}</p>{l.variant && <p className="text-stone">{l.variant}</p>}{pricing?.lines[i]?.issue && <p className="text-red-700">{pricing.lines[i].issue}</p>}</div>
                <p>{formatMZN((pricing?.lines[i]?.unitPrice ?? l.price) * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-2">
            <label htmlFor="couponCode" className="sr-only">Cupão</label>
            <input id="couponCode" placeholder="Cupão" className="field py-2 uppercase" {...register("couponCode")} />
          </div>
          {pricing?.couponMessage && coupon && <p className={`mt-2 text-xs ${pricing.couponValid ? "text-graphite" : "text-red-700"}`}>{pricing.couponMessage}</p>}
          <dl className="mt-6 space-y-3 border-t border-mist pt-6 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{pricing ? formatMZN(pricing.subtotal) : "…"}</dd></div>
            {pricing && pricing.discount > 0 && <div className="flex justify-between"><dt>Desconto</dt><dd>−{formatMZN(pricing.discount)}</dd></div>}
            <div className="flex justify-between"><dt>Entrega</dt><dd>{delivery === "PICKUP" ? "Grátis" : zoneId ? (pricing?.deliveryFee ? formatMZN(pricing.deliveryFee) : "A combinar") : "Escolha a zona"}</dd></div>
            <div className="flex justify-between border-t border-mist pt-3 text-[1.15rem] font-medium tabular-nums"><dt>Total</dt><dd>{pricing ? formatMZN(pricing.total) : "…"}</dd></div>
          </dl>
          {serverError && <p role="alert" className="mt-4 text-sm text-red-700">{serverError}</p>}
          <button disabled={pending} className="btn-dark mt-8 w-full">{pending ? "A processar…" : payment === "WHATSAPP" ? "Enviar encomenda pelo WhatsApp" : "Confirmar encomenda"}</button>
          <p className="mt-4 text-xs leading-relaxed text-stone">Ao confirmar, aceita os <Link href="/legal/termos" className="underline">termos e condições</Link>. Preços e stock são validados no servidor. Nenhum pagamento é cobrado automaticamente sem a sua confirmação.</p>
        </div>
      </aside>
    </form>
  );
}

function Radio({ name, value, label, note, reg, checked }: { name: string; value: string; label: string; note?: string; reg: ReturnType<ReturnType<typeof useForm>["register"]>; checked: boolean }) {
  return (
    <label className={`flex cursor-pointer items-start gap-4 border p-5 transition-colors ${checked ? "border-ink" : "border-mist hover:border-graphite"}`}>
      <input type="radio" value={value} {...reg} name={name} className="mt-1 size-4 accent-black" />
      <span><span className="block text-sm font-semibold">{label}</span>{note && <span className="mt-1 block text-xs text-stone">{note}</span>}</span>
    </label>
  );
}
