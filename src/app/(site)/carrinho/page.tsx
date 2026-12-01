import type { Metadata } from "next";
import { CartPage } from "@/components/shop/cart-page";

export const metadata: Metadata = { title: "Carrinho", robots: { index: false } };
export default function Page() {
  return (
    <section className="container-x pb-24 pt-32">
      <h1 className="display mb-12 text-[clamp(2.2rem,5vw,4rem)]">Carrinho</h1>
      <CartPage />
    </section>
  );
}
