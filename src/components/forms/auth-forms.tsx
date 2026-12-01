"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, requestReset, resetPassword } from "@/server/account-actions";
import { Field, Input, keep } from "./fields";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [s, action, pending] = useActionState(login, null);
  return (
    <form onSubmit={keep(action)} className="space-y-5" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/conta"} />
      <Field label="E-mail" name="email"><Input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Palavra-passe" name="password"><Input name="password" type="password" autoComplete="current-password" required /></Field>
      {s && !s.ok && <p role="alert" className="text-sm text-red-700">{s.message}</p>}
      <button disabled={pending} className="btn-dark w-full">{pending ? "A entrar…" : "Entrar"}</button>
      <div className="flex justify-between text-sm"><Link href="/conta/recuperar" className="link-u text-stone">Esqueceu-se da palavra-passe?</Link><Link href="/conta/registar" className="link-u">Criar conta</Link></div>
    </form>
  );
}

export function RegisterForm() {
  const [s, action, pending] = useActionState(register, null);
  const e = s?.errors;
  return (
    <form onSubmit={keep(action)} className="space-y-5" noValidate>
      <Field label="Nome" name="name" error={e?.name}><Input name="name" autoComplete="name" error={e?.name} required /></Field>
      <Field label="E-mail" name="email" error={e?.email}><Input name="email" type="email" autoComplete="email" error={e?.email} required /></Field>
      <Field label="Telefone (opcional)" name="phone" error={e?.phone}><Input name="phone" type="tel" autoComplete="tel" error={e?.phone} /></Field>
      <Field label="Palavra-passe" name="password" error={e?.password} hint="Mínimo 8 caracteres, com letras e números."><Input name="password" type="password" autoComplete="new-password" error={e?.password} required /></Field>
      {s && !s.ok && !e && <p role="alert" className="text-sm text-red-700">{s.message}</p>}
      <button disabled={pending} className="btn-dark w-full">{pending ? "A criar…" : "Criar conta"}</button>
      <p className="text-sm text-stone">Já tem conta? <Link href="/conta/entrar" className="link-u text-ink">Entrar</Link></p>
    </form>
  );
}

export function ResetRequestForm() {
  const [s, action, pending] = useActionState(requestReset, null);
  if (s?.ok) return <p role="status" className="border border-ink p-6">{s.message}</p>;
  return (
    <form onSubmit={keep(action)} className="space-y-5">
      <Field label="E-mail" name="email"><Input name="email" type="email" autoComplete="email" required /></Field>
      {s && <p role="alert" className="text-sm text-red-700">{s.message}</p>}
      <button disabled={pending} className="btn-dark w-full">Enviar instruções</button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [s, action, pending] = useActionState(resetPassword, null);
  if (s?.ok) return <div className="space-y-5"><p role="status">{s.message}</p><Link href="/conta/entrar" className="btn-dark">Entrar</Link></div>;
  return (
    <form onSubmit={keep(action)} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <Field label="Nova palavra-passe" name="password" hint="Mínimo 8 caracteres, com letras e números."><Input name="password" type="password" autoComplete="new-password" required /></Field>
      {s && <p role="alert" className="text-sm text-red-700">{s.message}</p>}
      <button disabled={pending} className="btn-dark w-full">Guardar</button>
    </form>
  );
}
