"use client";
import { keep } from "@/components/forms/fields";
import { useActionState } from "react";
import type { FormState } from "@/server/public-actions";

type Cat = { id: string; name: string; children: { id: string; name: string }[] };
export function ProductForm({ action, p, categories }: { action: (s: FormState, fd: FormData) => Promise<FormState>; categories: Cat[]; p?: Record<string, unknown> & { images?: { url: string }[]; variants?: { name: string; stock: number; price: number | null }[] } }) {
  const [s, formAction, pending] = useActionState(action, null);
  const e = s?.errors ?? {};
  const T = (name: string, label: string, opts: { type?: string; req?: boolean; wide?: boolean } = {}) => (
    <div className={opts.wide ? "md:col-span-2" : ""}>
      <label htmlFor={name} className="label">{label}{opts.req && " *"}</label>
      <input id={name} name={name} type={opts.type ?? "text"} min={opts.type === "number" ? 0 : undefined} defaultValue={p?.[name] == null ? "" : String(p[name])} aria-invalid={Boolean(e[name])} className="field" />
      {e[name] && <p className="mt-1 text-xs text-red-700">{e[name]![0]}</p>}
    </div>
  );
  return (
    <form onSubmit={keep(formAction)} className="grid max-w-5xl gap-6 border border-mist bg-white p-6 md:grid-cols-2 md:p-8">
      {T("name", "Nome", { req: true, wide: true })}
      {T("slug", "Slug (URL)")}
      {T("sku", "Referência (SKU)")}
      <div>
        <label htmlFor="categoryId" className="label">Categoria *</label>
        <select id="categoryId" name="categoryId" defaultValue={String(p?.categoryId ?? "")} className="field">
          <option value="" disabled>Selecione</option>
          {categories.map((c) => <optgroup key={c.id} label={c.name}><option value={c.id}>{c.name} (geral)</option>{c.children.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>)}
        </select>
        {e.categoryId && <p className="mt-1 text-xs text-red-700">{e.categoryId[0]}</p>}
      </div>
      {T("price", "Preço (MT)", { type: "number", req: true })}
      {T("comparePrice", "Preço anterior / promoção (MT)", { type: "number" })}
      {T("stock", "Stock (sem variações)", { type: "number", req: true })}
      {T("dimensions", "Dimensões")}
      {T("material", "Materiais")}
      {T("color", "Cor principal (filtro)")}
      {T("colors", "Cores disponíveis", { wide: true })}
      <div className="md:col-span-2">
        <label htmlFor="description" className="label">Descrição *</label>
        <textarea id="description" name="description" rows={6} defaultValue={String(p?.description ?? "")} className="field" />
        {e.description && <p className="mt-1 text-xs text-red-700">{e.description[0]}</p>}
      </div>
      <div className="md:col-span-2">
        <label htmlFor="images" className="label">Fotografias</label>
        <textarea id="images" name="images" rows={3} defaultValue={p?.images?.map((i) => i.url).join("\n") ?? ""} className="field font-mono text-xs" />
        <p className="mt-1 text-xs text-stone">Um caminho por linha (a primeira é a principal, a segunda aparece no hover). Ou carregue novas:</p>
        <input type="file" name="imageFiles" multiple accept="image/jpeg,image/png,image/webp" aria-label="Carregar fotografias" className="mt-2 text-xs" />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="variants" className="label">Variações</label>
        <textarea id="variants" name="variants" rows={4} defaultValue={p?.variants?.map((v) => [v.name, v.stock, v.price ?? ""].join(" | ")).join("\n") ?? ""} className="field font-mono text-xs" placeholder="Areia | 4 | 70000" />
        <p className="mt-1 text-xs text-stone">Uma por linha: nome | stock | preço opcional (MT). Com variações, o stock total é a soma.</p>
      </div>
      <div className="flex flex-wrap gap-6 md:col-span-2">
        {[["published", "Publicado", p ? p.published : true], ["featured", "Destaque na homepage", p?.featured], ["isDemo", "Produto demonstrativo", p ? p.isDemo : false]].map(([n, l, c]) => (
          <label key={String(n)} className="flex items-center gap-3 text-sm"><input type="checkbox" name={String(n)} defaultChecked={Boolean(c)} className="size-4 accent-black" />{String(l)}</label>
        ))}
      </div>
      {s && !s.ok && <p role="alert" className="text-sm text-red-700 md:col-span-2">{s.message}</p>}
      <div className="md:col-span-2"><button disabled={pending} className="btn-dark">{pending ? "A guardar…" : "Guardar produto"}</button></div>
    </form>
  );
}
