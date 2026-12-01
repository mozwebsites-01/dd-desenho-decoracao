"use client";
import { keep } from "@/components/forms/fields";
import { useActionState } from "react";
import { subscribeNewsletter } from "@/server/public-actions";

export function Newsletter({ light = true }: { light?: boolean }) {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <form onSubmit={keep(action)} className="w-full" noValidate>
      <label htmlFor="nl-email" className="sr-only">O seu e-mail</label>
      <div className={`flex border-b ${light ? "border-white/40 focus-within:border-white" : "border-ink/30 focus-within:border-ink"}`}>
        <input id="nl-email" name="email" type="email" required placeholder="O seu e-mail" autoComplete="email"
          className={`min-w-0 flex-1 bg-transparent py-3 text-[15px] outline-none ${light ? "placeholder:text-white/50" : "placeholder:text-stone"}`} />
        <button disabled={pending} className="text-[13px] font-medium disabled:opacity-50">{pending ? "A enviar…" : "Subscrever"}</button>
      </div>
      {state && <p role="status" className={`mt-3 text-sm ${state.ok ? (light ? "text-white/80" : "text-graphite") : "text-red-400"}`}>{state.message}</p>}
    </form>
  );
}
