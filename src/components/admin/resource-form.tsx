"use client";
import { keep } from "@/components/forms/fields";
import Image from "next/image";
import { useActionState, useState } from "react";
import type { FieldDef } from "@/admin/resources";
import type { FormState } from "@/server/public-actions";

export function ResourceForm({ fields, values, action, options }: { fields: FieldDef[]; values: Record<string, unknown>; action: (s: FormState, fd: FormData) => Promise<FormState>; options: Record<string, { value: string; label: string }[]> }) {
  const [s, formAction, pending] = useActionState(action, null);
  return (
    <form onSubmit={keep(formAction)} className="grid max-w-4xl gap-6 border border-mist bg-white p-6 md:grid-cols-2 md:p-8">
      {fields.map((f) => <FieldInput key={f.name} f={f} value={values[f.name]} error={s?.errors?.[f.name]?.[0]} opts={f.options ?? (f.optionsFrom ? options[f.optionsFrom] : [])} />)}
      {s && !s.ok && <p role="alert" className="text-sm text-red-700 md:col-span-2">{s.message}</p>}
      <div className="md:col-span-2"><button disabled={pending} className="btn-dark">{pending ? "A guardar…" : "Guardar"}</button></div>
    </form>
  );
}

function FieldInput({ f, value, error, opts }: { f: FieldDef; value: unknown; error?: string; opts?: { value: string; label: string }[] }) {
  const v = value instanceof Date ? value.toISOString().slice(0, 10) : value == null ? "" : String(value);
  const [preview, setPreview] = useState(v);
  const wide = ["textarea", "lines", "image"].includes(f.type);
  const common = { id: f.name, name: f.name, "aria-invalid": Boolean(error) };
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      {f.type !== "bool" && <label htmlFor={f.name} className="label">{f.label}{f.required && " *"}</label>}
      {f.type === "text" && <input {...common} defaultValue={v} className="field" />}
      {(f.type === "number" || f.type === "money") && <input {...common} type="number" min={0} defaultValue={v} className="field" />}
      {f.type === "date" && <input {...common} type="date" defaultValue={v} className="field" />}
      {f.type === "textarea" && <textarea {...common} defaultValue={v} rows={f.name === "content" ? 16 : 4} className="field" />}
      {f.type === "lines" && <textarea {...common} defaultValue={v} rows={5} className="field font-mono text-xs" />}
      {f.type === "select" && <select {...common} defaultValue={v} className="field">{!f.required && <option value="">—</option>}{opts?.filter((o) => o.value !== "").map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}
      {f.type === "bool" && <label className="flex items-center gap-3 text-sm"><input type="checkbox" name={f.name} defaultChecked={value === true || (value === undefined && f.name !== "isDemo" && f.name !== "featured" && f.name !== "verified")} className="size-4 accent-black" />{f.label}</label>}
      {f.type === "image" && (
        <div className="flex gap-4">
          {preview && /^(\/|https:)/.test(preview) && <div className="relative h-20 w-28 shrink-0 bg-paper"><Image src={preview} alt="" fill sizes="112px" className="object-cover" unoptimized={preview.startsWith("https:")} /></div>}
          <div className="flex-1 space-y-2">
            <input {...common} defaultValue={v} onChange={(e) => setPreview(e.target.value)} placeholder="/images/… ou https://…" className="field" />
            <input type="file" name={`${f.name}__file`} accept="image/jpeg,image/png,image/webp" aria-label={`Carregar ${f.label}`} className="text-xs" />
          </div>
        </div>
      )}
      {f.hint && <p className="mt-1.5 text-xs text-stone">{f.hint}</p>}
      {error && <p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p>}
    </div>
  );
}
