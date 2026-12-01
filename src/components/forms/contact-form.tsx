"use client";
import { useActionState } from "react";
import { sendContact } from "@/server/public-actions";
import { Field, Honeypot, Input, keep } from "./fields";

export function ContactForm() {
  const [s, action, pending] = useActionState(sendContact, null);
  if (s?.ok) return <div role="status" className="border border-ink p-8"><p className="font-display text-xl font-medium tracking-tight">Obrigado.</p><p className="mt-2 text-stone">{s.message}</p></div>;
  const e = s?.errors;
  return (
    <form onSubmit={keep(action)} className="relative grid gap-6 sm:grid-cols-2" noValidate>
      <Honeypot />
      <Field label="Nome" name="name" required error={e?.name}><Input name="name" error={e?.name} autoComplete="name" required /></Field>
      <Field label="E-mail" name="email" required error={e?.email}><Input name="email" type="email" error={e?.email} autoComplete="email" required /></Field>
      <Field label="Telefone" name="phone" error={e?.phone}><Input name="phone" type="tel" error={e?.phone} autoComplete="tel" placeholder="+258" /></Field>
      <Field label="Assunto" name="subject" required error={e?.subject}><Input name="subject" error={e?.subject} required /></Field>
      <div className="sm:col-span-2">
        <Field label="Mensagem" name="message" required error={e?.message}>
          <textarea id="message" name="message" rows={6} required aria-invalid={Boolean(e?.message)} className="field resize-y" />
        </Field>
      </div>
      {s && !s.ok && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{s.message}</p>}
      <div className="sm:col-span-2"><button disabled={pending} className="btn-dark">{pending ? "A enviar…" : "Enviar mensagem"}</button></div>
    </form>
  );
}
