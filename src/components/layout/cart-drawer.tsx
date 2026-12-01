"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X, ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { useStore } from "../store-provider";
import { formatMZN } from "@/lib/format";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, remove, subtotal, keyOf } = useStore();
  useEffect(() => {
    if (!cartOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [cartOpen, setCartOpen]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setCartOpen(false)} />
          <motion.aside
            role="dialog" aria-modal="true" aria-label="Carrinho de compras"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-white"
          >
            <div className="flex h-20 items-center justify-between border-b border-mist px-6">
              <p className="text-[15px] font-medium">Carrinho</p>
              <button aria-label="Fechar carrinho" onClick={() => setCartOpen(false)} className="grid size-11 place-items-center"><X strokeWidth={1.5} /></button>
            </div>
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <ShoppingBag className="size-10 text-stone" strokeWidth={1} />
                <p className="text-stone">O seu carrinho está vazio.</p>
                <Link href="/loja" onClick={() => setCartOpen(false)} className="btn-dark">Explorar a loja</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-mist overflow-y-auto px-6">
                  {cart.map((l) => {
                    const k = keyOf(l);
                    return (
                      <li key={k} className="flex gap-4 py-5">
                        <Link href={`/loja/produto/${l.slug}`} onClick={() => setCartOpen(false)} className="relative h-28 w-24 shrink-0 bg-paper">
                          <Image src={l.image} alt={l.name} fill sizes="96px" className="object-cover" />
                        </Link>
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium leading-snug">{l.name}</p>
                              {l.variant && <p className="mt-1 text-xs text-stone">{l.variant}</p>}
                            </div>
                            <button onClick={() => remove(k)} aria-label={`Remover ${l.name}`} className="h-fit text-stone hover:text-ink"><X className="size-4" /></button>
                          </div>
                          <div className="mt-auto flex items-center justify-between">
                            <Qty value={l.quantity} onChange={(q) => setQty(k, q)} />
                            <p className="text-sm font-semibold">{formatMZN(l.price * l.quantity)}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="space-y-4 border-t border-mist p-6">
                  <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold">{formatMZN(subtotal)}</span></div>
                  <p className="text-xs text-stone">Entrega e cupões calculados no checkout. Preços e stock confirmados no servidor.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/carrinho" onClick={() => setCartOpen(false)} className="btn-outline">Ver carrinho</Link>
                    <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-dark">Finalizar</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Qty({ value, onChange, max = 99 }: { value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="inline-flex h-10 items-center border border-mist">
      <button type="button" aria-label="Diminuir quantidade" onClick={() => onChange(value - 1)} disabled={value <= 1} className="grid size-10 place-items-center disabled:opacity-30"><Minus className="size-3.5" /></button>
      <span aria-live="polite" className="w-8 text-center text-sm tabular-nums">{value}</span>
      <button type="button" aria-label="Aumentar quantidade" onClick={() => onChange(value + 1)} disabled={value >= max} className="grid size-10 place-items-center disabled:opacity-30"><Plus className="size-3.5" /></button>
    </div>
  );
}
