import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/guard";
import { formatDate, formatMZN, ORDER_STATUS, PAYMENT_STATUS } from "@/lib/format";
import { productCardSelect } from "@/lib/data";
import { logout, deleteAddress } from "@/server/account-actions";
import { ProfileForm, AddressForm } from "@/components/forms/account-forms";
import { ProductCard } from "@/components/shop/product-card";

export const metadata: Metadata = { title: "A minha conta", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const u = await requireUser();
  const user = await db.user.findUniqueOrThrow({
    where: { id: u.id },
    include: {
      orders: { orderBy: { createdAt: "desc" }, include: { items: true } },
      addresses: true,
      favorites: { include: { product: { select: productCardSelect } } },
    },
  });
  return (
    <section className="container-x pb-24 pt-32">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
        <div><p className="eyebrow text-stone">A minha conta</p><h1 className="display mt-3 text-[clamp(2.2rem,5vw,4rem)]">Olá, {user.name.split(" ")[0]}</h1></div>
        <div className="flex gap-3">
          {(user.role === "ADMIN" || user.role === "EDITOR") && <Link href="/admin" className="btn-dark">Painel</Link>}
          <form action={logout}><button className="btn-outline">Terminar sessão</button></form>
        </div>
      </div>
      <nav aria-label="Secções da conta" className="mb-14 flex gap-8 border-b border-mist pb-4 text-[13px] font-medium">
        <a href="#encomendas">Encomendas</a><a href="#favoritos">Favoritos</a><a href="#moradas">Moradas</a><a href="#perfil">Perfil</a>
      </nav>

      <div id="encomendas" className="scroll-mt-28">
        <h2 className="mb-6 font-display text-2xl font-medium tracking-tight">Histórico de encomendas</h2>
        {user.orders.length === 0 ? <p className="text-stone">Ainda não fez encomendas. <Link href="/loja" className="underline">Explorar a loja</Link></p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-ink text-[12px] text-stone"><tr><th className="py-3">Encomenda</th><th>Data</th><th>Artigos</th><th>Estado</th><th>Pagamento</th><th className="text-right">Total</th></tr></thead>
              <tbody className="divide-y divide-mist">
                {user.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-4"><Link href={`/encomenda/${o.number}`} className="font-medium underline-offset-4 hover:underline">{o.number}</Link></td>
                    <td>{formatDate(o.createdAt)}</td><td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td><span className="border border-ink px-2 py-0.5 text-xs">{ORDER_STATUS[o.status]}</span></td>
                    <td className="text-stone">{PAYMENT_STATUS[o.paymentStatus]}</td>
                    <td className="text-right font-semibold">{formatMZN(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div id="favoritos" className="mt-20 scroll-mt-28">
        <h2 className="mb-6 font-display text-2xl font-medium tracking-tight">Lista de favoritos</h2>
        {user.favorites.length === 0 ? <p className="text-stone">Sem favoritos guardados.</p> : <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{user.favorites.map((f) => <ProductCard key={f.productId} p={f.product} />)}</div>}
      </div>

      <div id="moradas" className="mt-20 grid scroll-mt-28 gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-6 font-display text-2xl font-medium tracking-tight">Moradas guardadas</h2>
          {user.addresses.length === 0 ? <p className="text-stone">Sem moradas guardadas.</p> : (
            <ul className="space-y-4">
              {user.addresses.map((a) => (
                <li key={a.id} className="flex justify-between gap-4 border border-mist p-5 text-sm">
                  <div><p className="font-semibold">{a.label}{a.isDefault && <span className="ml-2 text-xs text-stone">(principal)</span>}</p><p className="mt-1 text-stone">{a.street}, {a.neighborhood}, {a.city}, {a.province}</p></div>
                  <form action={deleteAddress.bind(null, a.id)}><button className="text-[13px] text-stone hover:text-ink">Remover</button></form>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div><h3 className="mb-6 font-display text-lg font-medium tracking-tight">Nova morada</h3><AddressForm /></div>
      </div>

      <div id="perfil" className="mt-20 max-w-2xl scroll-mt-28">
        <h2 className="mb-6 font-display text-2xl font-medium tracking-tight">Perfil pessoal</h2>
        <p className="mb-6 text-sm text-stone">{user.email}</p>
        <ProfileForm name={user.name} phone={user.phone ?? ""} />
      </div>
    </section>
  );
}
