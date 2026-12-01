"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

type Opt = { value: string; label: string };
export function ShopFilters({ categories, materials, colors }: { categories: (Opt & { children: Opt[] })[]; materials: string[]; colors: string[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);

  const set = (patch: Record<string, string | null>) => {
    const q = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v) q.set(k, v); else q.delete(k); }
    q.delete("pagina");
    start(() => router.push(`${path}?${q.toString()}`, { scroll: false }));
  };
  const active = ["categoria", "min", "max", "material", "cor", "stock", "q"].filter((k) => sp.get(k));

  const body = (
    <div className={`divide-y divide-mist [&>fieldset]:py-7 [&_legend+*]:clear-both [&>fieldset:first-child]:pt-0 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <fieldset>
        <legend className="float-left mb-4 w-full text-[13px] font-medium text-ink">Categoria</legend>
        <ul className="space-y-2.5 text-[14px]">
          <li><button onClick={() => set({ categoria: null })} className={!sp.get("categoria") ? "text-ink underline underline-offset-4" : "text-stone hover:text-ink"}>Todas</button></li>
          {categories.map((c) => (
            <li key={c.value}>
              <button onClick={() => set({ categoria: c.value })} className={sp.get("categoria") === c.value ? "text-ink underline underline-offset-4" : "text-stone hover:text-ink"}>{c.label}</button>
              {(sp.get("categoria") === c.value || c.children.some((x) => x.value === sp.get("categoria"))) && (
                <ul className="mt-2 space-y-1.5 border-l border-mist pl-3">
                  {c.children.map((s) => <li key={s.value}><button onClick={() => set({ categoria: s.value })} className={sp.get("categoria") === s.value ? "text-ink underline underline-offset-4" : "text-stone hover:text-ink"}>{s.label}</button></li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-4 w-full text-[13px] font-medium text-ink">Preço (MT)</legend>
        <form className="grid grid-cols-2 gap-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); set({ min: String(f.get("min") || "") || null, max: String(f.get("max") || "") || null }); }}>
          <input aria-label="Preço mínimo" name="min" type="number" min={0} inputMode="numeric" defaultValue={sp.get("min") ?? ""} placeholder="Mín." className="field py-2" />
                    <input aria-label="Preço máximo" name="max" type="number" min={0} inputMode="numeric" defaultValue={sp.get("max") ?? ""} placeholder="Máx." className="field py-2" />
          <button className="col-span-2 h-10 border border-ink text-[13px] transition-colors hover:bg-ink hover:text-white">Aplicar</button>
        </form>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-4 w-full text-[13px] font-medium text-ink">Material</legend>
        <select aria-label="Material" value={sp.get("material") ?? ""} onChange={(e) => set({ material: e.target.value || null })} className="field py-2">
          <option value="">Todos</option>{materials.map((m) => <option key={m}>{m}</option>)}
        </select>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-4 w-full text-[13px] font-medium text-ink">Cor</legend>
        <ul className="space-y-2.5 text-[14px]">
          {colors.map((c) => <li key={c}><button aria-pressed={sp.get("cor") === c} onClick={() => set({ cor: sp.get("cor") === c ? null : c })} className={sp.get("cor") === c ? "text-ink underline underline-offset-4" : "text-stone hover:text-ink"}>{c}</button></li>)}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-4 w-full text-[13px] font-medium text-ink">Disponibilidade</legend>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={sp.get("stock") === "1"} onChange={(e) => set({ stock: e.target.checked ? "1" : null })} className="size-4 accent-black" />Apenas em stock</label>
      </fieldset>
      {active.length > 0 && <button onClick={() => set(Object.fromEntries(active.map((k) => [k, null])))} className="link-u text-xs font-semibold">Limpar filtros</button>}
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">{body}</div>
      <button onClick={() => setOpen(true)} className="btn-outline w-full lg:hidden"><SlidersHorizontal className="size-4" />Filtros{active.length ? ` (${active.length})` : ""}</button>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[86%] max-w-sm overflow-y-auto bg-white p-6">
            <div className="mb-8 flex items-center justify-between"><p className="font-display text-lg font-semibold">Filtros</p><button onClick={() => setOpen(false)} aria-label="Fechar filtros" className="grid size-11 place-items-center"><X /></button></div>
            {body}
          </div>
        </div>
      )}
    </>
  );
}

export function SortSelect() {
  const sp = useSearchParams(); const router = useRouter(); const path = usePathname();
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="text-stone">Ordenar</span>
      <select value={sp.get("ordem") ?? "relevancia"} onChange={(e) => { const q = new URLSearchParams(sp.toString()); q.set("ordem", e.target.value); q.delete("pagina"); router.push(`${path}?${q}`, { scroll: false }); }} className="border-b border-ink bg-transparent py-1 outline-none">
        <option value="relevancia">Relevância</option><option value="novidades">Novidades</option><option value="preco-asc">Preço: mais baixo</option><option value="preco-desc">Preço: mais alto</option>
      </select>
    </label>
  );
}
