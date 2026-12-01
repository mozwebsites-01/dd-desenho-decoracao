"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { sendQuote } from "@/server/public-actions";
import { Field, Honeypot, Input, keep } from "./fields";

export const SERVICE_OPTIONS = ["Design de interiores", "Decoração residencial", "Decoração comercial", "Consultoria de interiores", "Projetos 3D e visualização", "Mobiliário personalizado", "Planeamento de espaços", "Renovação de ambientes", "Outro"];
const PROPERTY = ["Apartamento", "Moradia", "Escritório", "Loja / espaço comercial", "Restaurante / hotelaria", "Outro"];
const BUDGET = ["Até 100 000 MT", "100 000 – 300 000 MT", "300 000 – 750 000 MT", "Mais de 750 000 MT", "Prefiro discutir"];

export function QuoteForm({ defaultService }: { defaultService?: string }) {
  const [s, action, pending] = useActionState(sendQuote, null);
  const [files, setFiles] = useState<string[]>([]);
  if (s?.ok) return <div role="status" className="border border-ink p-8"><p className="font-display text-xl font-medium tracking-tight">Pedido enviado.</p><p className="mt-2 text-stone">{s.message}</p></div>;
  const e = s?.errors;
  return (
    <form onSubmit={keep(action)} className="relative grid gap-6 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field label="Nome" name="name" required error={e?.name}><Input name="name" error={e?.name} autoComplete="name" required /></Field>
      <Field label="Telefone" name="phone" required error={e?.phone}><Input name="phone" type="tel" error={e?.phone} autoComplete="tel" placeholder="+258" required /></Field>
      <Field label="E-mail" name="email" required error={e?.email}><Input name="email" type="email" error={e?.email} autoComplete="email" required /></Field>
      <Field label="Tipo de serviço" name="service" required error={e?.service}>
        <select id="service" name="service" defaultValue={defaultService ?? ""} required className="field"><option value="" disabled>Selecione</option>{SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>
      </Field>
      <Field label="Tipo de imóvel" name="propertyType" required error={e?.propertyType}>
        <select id="propertyType" name="propertyType" defaultValue="" required className="field"><option value="" disabled>Selecione</option>{PROPERTY.map((o) => <option key={o}>{o}</option>)}</select>
      </Field>
      <Field label="Localização do projeto" name="location" required error={e?.location}><Input name="location" error={e?.location} placeholder="Ex.: Matola, bairro…" required /></Field>
      <Field label="Orçamento estimado (opcional)" name="budget">
        <select id="budget" name="budget" defaultValue="" className="field"><option value="">—</option>{BUDGET.map((o) => <option key={o}>{o}</option>)}</select>
      </Field>
      <Field label="Fotografias de referência" name="attachments" hint="Até 5 imagens JPG, PNG ou WebP (máx. 5 MB cada).">
        <input id="attachments" name="attachments" type="file" multiple accept="image/jpeg,image/png,image/webp" className="field file:mr-4 file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:uppercase file:tracking-wider file:text-white"
          onChange={(ev) => setFiles([...(ev.target.files ?? [])].map((f) => f.name))} />
        {files.length > 0 && <p className="mt-1.5 text-xs text-stone">{files.length} ficheiro(s) selecionado(s)</p>}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Descrição do projeto" name="description" required error={e?.description}>
          <textarea id="description" name="description" rows={6} required aria-invalid={Boolean(e?.description)} placeholder="Divisões, área aproximada, estilo pretendido, prazos…" className="field resize-y" />
        </Field>
      </div>
      {s && !s.ok && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{s.message}</p>}
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
        <button disabled={pending} className="btn-dark">{pending ? "A enviar…" : "Enviar pedido de orçamento"}</button>
        <p className="text-xs text-stone">Os seus dados são usados apenas para responder ao pedido. <Link href="/legal/privacidade" className="underline">Privacidade</Link>.</p>
      </div>
    </form>
  );
}
