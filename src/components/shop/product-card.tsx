"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Heart, Plus, X } from "lucide-react";
import { useStore } from "../store-provider";
import { formatMZN } from "@/lib/format";

export type CardProduct = {
  id: string; name: string; slug: string; price: number; comparePrice: number | null; stock: number; isDemo: boolean;
  category: { name: string };
  images: { url: string; alt: string }[];
  variants: { id: string; name: string; price: number | null; stock: number }[];
};

export function ProductCard({ p, priority }: { p: CardProduct; priority?: boolean }) {
  const { add, favorites, toggleFavorite, ready } = useStore();
  const [quick, setQuick] = useState(false);
  const fav = ready && favorites.includes(p.id);
  const v = p.variants.find((x) => x.stock > 0) ?? null;
  const available = p.variants.length ? Boolean(v) : p.stock > 0;
  const img = p.images[0]?.url ?? "/images/products/vase-a.webp";
  const addToCart = () => add({ productId: p.id, variantId: v?.id ?? null, variant: v?.name ?? null, name: p.name, slug: p.slug, image: img, price: v?.price ?? p.price, quantity: 1 });

  return (
    <article className="group relative">
      <div className="relative aspect-[5/6] overflow-hidden bg-paper">
        <Link href={`/loja/produto/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          <Image src={img} alt={p.images[0]?.alt ?? p.name} fill priority={priority} sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw" className="object-cover transition-[opacity,transform] duration-700 ease-out-quint group-hover:scale-[1.03]" />
          {p.images[1] && <Image src={p.images[1].url} alt="" fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {p.comparePrice && p.comparePrice > p.price && <span className="bg-white px-2 py-1 text-[12px]">Promoção</span>}
          {!available && <span className="bg-white px-2 py-1 text-[12px] text-stone">Esgotado</span>}
        </div>
        <button onClick={() => toggleFavorite(p.id, p.name)} aria-pressed={fav} aria-label={fav ? `Remover ${p.name} dos favoritos` : `Adicionar ${p.name} aos favoritos`}
          className="absolute right-2 top-2 grid size-10 place-items-center bg-white/0 transition-colors hover:bg-white">
          <Heart className={`size-[18px] ${fav ? "fill-ink" : ""}`} strokeWidth={1.5} />
        </button>
        <div className="absolute inset-x-0 bottom-0 flex divide-x divide-mist border-t border-mist bg-white text-[13px] transition-[opacity,transform] duration-500 ease-out-quint md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <button onClick={addToCart} disabled={!available} className="flex h-11 flex-1 items-center gap-2 px-4 transition-colors hover:bg-paper disabled:text-stone">
            <Plus className="size-3.5" strokeWidth={1.5} />{available ? "Adicionar ao carrinho" : "Esgotado"}
          </button>
          <button onClick={() => setQuick(true)} aria-label={`Visualização rápida de ${p.name}`} className="grid w-11 place-items-center transition-colors hover:bg-paper"><Eye className="size-4" strokeWidth={1.25} /></button>
        </div>
      </div>
      <div className="mt-4">
        <h3 className="text-[15px] leading-snug"><Link href={`/loja/produto/${p.slug}`} className="link-u">{p.name}</Link></h3>
        <p className="mt-1 text-[13px] text-stone">{p.category.name}</p>
        <p className="mt-2 flex items-baseline gap-2 text-[15px] tabular-nums">
          {formatMZN(p.price)}
          {p.comparePrice && p.comparePrice > p.price && <span className="text-[13px] text-stone line-through">{formatMZN(p.comparePrice)}</span>}
        </p>
      </div>

      <AnimatePresence>
        {quick && (
          <motion.div className="fixed inset-0 z-[75] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50" onClick={() => setQuick(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label={p.name} initial={{ y: 20 }} animate={{ y: 0 }} className="relative grid max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-white md:grid-cols-2">
              <button onClick={() => setQuick(false)} aria-label="Fechar" autoFocus className="absolute right-3 top-3 z-10 grid size-10 place-items-center bg-white"><X className="size-5" /></button>
              <div className="relative aspect-[5/6] bg-paper"><Image src={img} alt={p.name} fill sizes="450px" className="object-cover" /></div>
              <div className="flex flex-col p-8">
                <p className="eyebrow text-stone">{p.category.name}</p>
                <h2 className="mt-3 font-display text-2xl font-medium tracking-tight">{p.name}</h2>
                <p className="mt-4 text-xl tabular-nums">{formatMZN(v?.price ?? p.price)}</p>
                <p className="mt-2 text-sm text-stone">{available ? "Disponível em stock" : "Esgotado de momento"}</p>
                {p.isDemo && <p className="mt-4 text-xs text-stone">Produto e preço demonstrativos.</p>}
                <div className="mt-auto grid gap-3 pt-8">
                  <button onClick={() => { addToCart(); setQuick(false); }} disabled={!available} className="btn-dark">Adicionar ao carrinho</button>
                  <Link href={`/loja/produto/${p.slug}`} className="btn-outline">Ver detalhes</Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
