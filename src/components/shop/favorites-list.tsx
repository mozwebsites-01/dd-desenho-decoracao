"use client";
import Link from "next/link";
import { useStore } from "../store-provider";
import { ProductCard, type CardProduct } from "./product-card";

export function FavoritesList({ products }: { products: CardProduct[] }) {
  const { favorites, ready } = useStore();
  if (!ready) return <div className="skeleton h-64" />;
  const list = products.filter((p) => favorites.includes(p.id));
  if (!list.length) return <div className="py-20 text-center"><p className="text-stone">Ainda não guardou nenhum produto.</p><Link href="/loja" className="btn-dark mt-6">Explorar a loja</Link></div>;
  return <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
