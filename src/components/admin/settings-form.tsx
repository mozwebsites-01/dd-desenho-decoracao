"use client";
import { keep } from "@/components/forms/fields";
import { useActionState } from "react";
import { saveSettings } from "@/server/admin-actions";

export type SField = { name: string; label: string; type?: "text" | "textarea" | "bool" | "image"; hint?: string; group: string };
export function SettingsForm({ fields, values, scope }: { fields: SField[]; values: Record<string, string>; scope: "settings" | "content" }) {
  const [s, action, pending] = useActionState(saveSettings, null);
  const groups = [...new Set(fields.map((f) => f.group))];
  return (
    <form onSubmit={keep(action)} className="max-w-4xl space-y-8">
      <input type="hidden" name="__scope" value={scope} />
      {groups.map((g) => (
        <fieldset key={g} className="grid gap-5 border border-mist bg-white p-6 md:grid-cols-2 md:p-8">
          <legend className="px-2 font-display text-[1.15rem] font-medium tracking-tight">{g}</legend>
          {fields.filter((f) => f.group === g).map((f) => (
            <div key={f.name} className={f.type === "textarea" || f.type === "image" ? "md:col-span-2" : ""}>
              {f.type === "bool" ? (
                <label className="flex items-center gap-3 text-sm"><input type="checkbox" name={f.name} defaultChecked={values[f.name] === "true"} className="size-4 accent-black" />{f.label}</label>
              ) : (
                <>
                  <label htmlFor={f.name} className="label">{f.label}</label>
                  {f.type === "textarea" ? <textarea id={f.name} name={f.name} rows={4} defaultValue={values[f.name]} className="field" /> : <input id={f.name} name={f.name} defaultValue={values[f.name]} className="field" />}
                  {f.type === "image" && <input type="file" name={`${f.name}__file`} accept="image/jpeg,image/png,image/webp" aria-label={`Carregar ${f.label}`} className="mt-2 text-xs" />}
                </>
              )}
              {f.hint && <p className="mt-1.5 text-xs text-stone">{f.hint}</p>}
            </div>
          ))}
        </fieldset>
      ))}
      {s && <p role={s.ok ? "status" : "alert"} className={`text-sm ${s.ok ? "" : "text-red-700"}`}>{s.message}</p>}
      <button disabled={pending} className="btn-dark">{pending ? "A guardar…" : "Guardar alterações"}</button>
    </form>
  );
}
