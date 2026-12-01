"use client";
import { useActionState } from "react";
import { addAddress, updateProfile } from "@/server/account-actions";
import { PROVINCES } from "@/lib/validation";
import { Field, Input, keep } from "./fields";

export function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const [s, action, pending] = useActionState(updateProfile, null);
  return (
    <form onSubmit={keep(action)} className="grid gap-5 sm:grid-cols-2">
      <Field label="Nome" name="name"><Input name="name" defaultValue={name} required /></Field>
      <Field label="Telefone" name="phone"><Input name="phone" defaultValue={phone} type="tel" /></Field>
      <div className="flex items-center gap-4 sm:col-span-2"><button disabled={pending} className="btn-outline">Guardar</button>{s && <p role="status" className="text-sm text-stone">{s.message}</p>}</div>
    </form>
  );
}

export function AddressForm() {
  const [s, action, pending] = useActionState(addAddress, null);
  return (
    <form onSubmit={keep(action)} className="grid gap-5 sm:grid-cols-2" key={s?.ok ? Date.now() : "f"}>
      <Field label="Nome da morada" name="label"><Input name="label" defaultValue="Casa" required /></Field>
      <Field label="Província" name="province"><select id="province" name="province" className="field" defaultValue="Maputo Província">{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></Field>
      <Field label="Cidade ou distrito" name="city"><Input name="city" required /></Field>
      <Field label="Bairro" name="neighborhood"><Input name="neighborhood" required /></Field>
      <Field label="Endereço" name="street"><Input name="street" required /></Field>
      <Field label="Referência" name="reference"><Input name="reference" /></Field>
      <div className="flex items-center gap-4 sm:col-span-2"><button disabled={pending} className="btn-outline">Adicionar morada</button>{s && <p role="status" className={`text-sm ${s.ok ? "text-stone" : "text-red-700"}`}>{s.message}</p>}</div>
    </form>
  );
}
