"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart } from "lucide-react";
import { useStore } from "../store-provider";
import { Qty } from "../layout/cart-drawer";
import { formatMZN } from "@/lib/format";

type V = { id: string; name: string; price: number | null; stock: number };
export function BuyBox({ p, waHref }: { p: { id: string; name: string; slug: string; price: number; comparePrice: number | null; stock: number; image: string; variants: V[] }; waHref: string }) {
  const { add, favorites, toggleFavorite, ready, setCartOpen } = useStore();
  const router = useRouter();
  const [vid, setVid] = useState(p.variants.find((v) => v.stock > 0)?.id ?? p.variants[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const v = p.variants.find((x) => x.id === vid) ?? null;
  const stock = v ? v.stock : p.stock;
  const price = v?.price ?? p.price;
  const fav = ready && favorites.includes(p.id);
  const line = () => ({ productId: p.id, variantId: v?.id ?? null, variant: v?.name ?? null, name: p.name, slug: p.slug, image: p.image, price, quantity: qty });

  return (
    <div>
      <p className="text-[1.5rem] tabular-nums">{formatMZN(price)}{p.comparePrice && p.comparePrice > price && <span className="ml-3 text-base text-stone line-through">{formatMZN(p.comparePrice)}</span>}</p>
      <p className={`mt-2 text-sm ${stock > 0 ? "text-graphite" : "text-red-700"}`}>
        {stock > 5 ? "Em stock" : stock > 0 ? `Últimas ${stock} unidades` : "Esgotado — consulte disponibilidade"}
      </p>
      {p.variants.length > 0 && (
        <fieldset className="mt-8">
          <legend className="mb-3 text-[13px]">Cor <span className="text-stone">— {v?.name}</span></legend>
          <div className="flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button key={x.id} onClick={() => { setVid(x.id); setQty(1); }} aria-pressed={x.id === vid}
                className={`border px-4 py-2.5 text-[14px] transition-colors ${x.id === vid ? "border-ink" : "border-mist text-stone hover:border-graphite hover:text-ink"} ${x.stock === 0 ? "line-through opacity-50" : ""}`}>{x.name}</button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="mt-8 flex items-center gap-4">
        <span className="text-[13px]">Quantidade</span>
        <Qty value={qty} onChange={(n) => setQty(Math.max(1, Math.min(n, Math.max(1, stock))))} max={Math.max(1, stock)} />
      </div>
      <div className="mt-8 grid gap-3">
        <div className="flex gap-3">
          <button disabled={stock < 1} onClick={() => add(line())} className="btn-dark flex-1">Adicionar ao carrinho</button>
          <button onClick={() => toggleFavorite(p.id, p.name)} aria-pressed={fav} aria-label={fav ? "Remover dos favoritos" : "Adicionar aos favoritos"} className="grid size-12 shrink-0 place-items-center border border-mist transition-colors hover:border-ink">
            <Heart className={`size-5 ${fav ? "fill-ink" : ""}`} strokeWidth={1.5} />
          </button>
        </div>
        <button disabled={stock < 1} onClick={() => { add(line()); setCartOpen(false); router.push("/checkout"); }} className="btn-outline">Comprar agora</button>
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="link-u mt-2 self-start text-[14px] text-graphite">Consultar disponibilidade pelo WhatsApp →</a>
      </div>
    </div>
  );
}
