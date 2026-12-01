"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  productId: string; variantId?: string | null; variant?: string | null;
  name: string; slug: string; image: string; price: number; quantity: number;
};
type Toast = { id: number; text: string; tone: "ok" | "error" };
type Ctx = {
  cart: CartLine[]; cartOpen: boolean; setCartOpen: (v: boolean) => void;
  add: (l: CartLine) => void; setQty: (key: string, q: number) => void; remove: (key: string) => void; clear: () => void;
  count: number; subtotal: number; keyOf: (l: Pick<CartLine, "productId" | "variantId">) => string;
  favorites: string[]; toggleFavorite: (id: string, name?: string) => void;
  toast: (text: string, tone?: "ok" | "error") => void; ready: boolean;
};
const StoreCtx = createContext<Ctx | null>(null);
const CART_KEY = "dd.cart.v1";
const FAV_KEY = "dd.fav.v1";
const keyOf = (l: Pick<CartLine, "productId" | "variantId">) => `${l.productId}:${l.variantId ?? ""}`;

export function StoreProvider({ children, loggedIn }: { children: React.ReactNode; loggedIn: boolean }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFav] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem(CART_KEY) ?? "[]"));
      setFav(JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]"));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => { if (ready) localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); }, [favorites, ready]);

  // Sincroniza favoritos com a conta quando autenticado.
  useEffect(() => {
    if (!ready || !loggedIn) return;
    const local: string[] = JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
    fetch("/api/favorites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ merge: local }) })
      .then((r) => (r.ok ? r.json() : null)).then((d) => d?.ids && setFav(d.ids)).catch(() => {});
  }, [ready, loggedIn]);

  const toast = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const add = useCallback((l: CartLine) => {
    setCart((c) => {
      const k = keyOf(l);
      const found = c.find((x) => keyOf(x) === k);
      return found ? c.map((x) => (keyOf(x) === k ? { ...x, quantity: Math.min(99, x.quantity + l.quantity) } : x)) : [...c, l];
    });
    setCartOpen(true);
  }, []);
  const setQty = useCallback((k: string, q: number) =>
    setCart((c) => c.map((x) => (keyOf(x) === k ? { ...x, quantity: Math.max(1, Math.min(99, q)) } : x))), []);
  const remove = useCallback((k: string) => setCart((c) => c.filter((x) => keyOf(x) !== k)), []);
  const clear = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback((id: string, name?: string) => {
    setFav((f) => {
      const on = !f.includes(id);
      if (loggedIn) fetch("/api/favorites", { method: on ? "PUT" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: id }) }).catch(() => {});
      toast(on ? `${name ?? "Produto"} adicionado aos favoritos` : "Removido dos favoritos");
      return on ? [...f, id] : f.filter((x) => x !== id);
    });
  }, [loggedIn, toast]);

  const value = useMemo<Ctx>(() => ({
    cart, cartOpen, setCartOpen, add, setQty, remove, clear, keyOf, favorites, toggleFavorite, toast, ready,
    count: cart.reduce((s, l) => s + l.quantity, 0),
    subtotal: cart.reduce((s, l) => s + l.quantity * l.price, 0),
  }), [cart, cartOpen, add, setQty, remove, clear, favorites, toggleFavorite, toast, ready]);

  return (
    <StoreCtx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-24 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto px-5 py-3 text-sm shadow-lg ${t.tone === "ok" ? "bg-ink text-white" : "bg-white text-red-800 border border-red-800"}`}>
            {t.text}
          </div>
        ))}
      </div>
    </StoreCtx.Provider>
  );
}
export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fora do StoreProvider");
  return c;
}
