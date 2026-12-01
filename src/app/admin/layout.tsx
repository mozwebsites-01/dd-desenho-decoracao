import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { requireStaff } from "@/lib/guard";
import { logout } from "@/server/account-actions";
import { AdminNav } from "@/components/admin/nav";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-mist bg-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-6">
          <Link href="/admin"><Image src="/images/branding/logo-black.svg" alt="D&D" width={860} height={414} className="h-9 w-auto" unoptimized /></Link>
          <Link href="/" className="text-[13px] text-stone hover:text-ink">Ver site</Link>
        </div>
        <AdminNav role={user.role} />
        <div className="border-t border-mist p-6 text-sm">
          <p>{user.name}</p><p className="text-xs text-stone">{user.role === "ADMIN" ? "Administrador" : "Editor"}</p>
          <form action={logout} className="mt-3"><button className="text-[13px] text-stone hover:text-ink">Terminar sessão</button></form>
        </div>
      </aside>
      <div className="min-w-0 p-5 md:px-12 md:py-10">{children}</div>
    </div>
  );
}
