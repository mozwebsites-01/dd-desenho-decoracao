"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS: [string, [string, string][]][] = [
  ["Geral", [["/admin", "Dashboard"]]],
  ["Loja", [["/admin/encomendas", "Encomendas"], ["/admin/produtos", "Produtos"], ["/admin/r/categorias", "Categorias"], ["/admin/r/cupoes", "Cupões"], ["/admin/r/entregas", "Zonas de entrega"], ["/admin/clientes", "Clientes"]]],
  ["Conteúdo", [["/admin/r/projetos", "Projetos"], ["/admin/r/servicos", "Serviços"], ["/admin/r/artigos", "Artigos"], ["/admin/r/testemunhos", "Testemunhos"], ["/admin/conteudos", "Conteúdos institucionais"]]],
  ["Contactos", [["/admin/orcamentos", "Pedidos de orçamento"], ["/admin/mensagens", "Mensagens"], ["/admin/newsletter", "Newsletter"]]],
  ["Configuração", [["/admin/definicoes", "Definições"]]],
];

export function AdminNav({ role }: { role: string }) {
  const p = usePathname();
  return (
    <nav aria-label="Painel" className="flex gap-6 overflow-x-auto px-6 pb-6 lg:block lg:space-y-6">
      {GROUPS.map(([g, links]) => (
        <div key={g} className="shrink-0">
          <p className="mb-2 text-[12px] text-stone">{g}</p>
          <ul className="flex gap-4 lg:block lg:space-y-1">
            {links.filter(([h]) => role === "ADMIN" || !["/admin/definicoes", "/admin/clientes"].includes(h)).map(([h, l]) => {
              const active = h === "/admin" ? p === h : p.startsWith(h);
              return <li key={h}><Link href={h} aria-current={active ? "page" : undefined} className={`block whitespace-nowrap py-1 text-sm ${active ? "text-ink underline underline-offset-4" : "text-graphite/70 hover:text-ink"}`}>{l}</Link></li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
