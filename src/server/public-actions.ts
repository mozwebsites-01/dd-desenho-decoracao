"use server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { contactSchema, newsletterSchema, quoteSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { notify } from "@/lib/mail";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string[] | undefined> } | null;

export async function subscribeNewsletter(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`nl:${ip}`, 5).ok) return { ok: false, message: "Demasiados pedidos. Tente novamente dentro de instantes." };
  const p = newsletterSchema.safeParse({ email: fd.get("email") });
  if (!p.success) return { ok: false, message: "Indique um e-mail válido." };
  await db.newsletterSubscriber.upsert({ where: { email: p.data.email.toLowerCase() }, update: {}, create: { email: p.data.email.toLowerCase() } });
  return { ok: true, message: "Obrigado. Receberá as nossas próximas inspirações." };
}

export async function sendContact(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 4).ok) return { ok: false, message: "Demasiados pedidos. Tente novamente dentro de um minuto." };
  const p = contactSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Verifique os campos assinalados.", errors: p.error.flatten().fieldErrors };
  const data = { ...p.data }; delete data.website;
  await db.contactMessage.create({ data: { ...data, phone: data.phone || null } });
  await notify(`Nova mensagem de contacto: ${data.subject}`, `${data.name} <${data.email}>\n\n${data.message}`);
  return { ok: true, message: "Mensagem enviada. Responderemos com a maior brevidade possível." };
}

const ALLOWED = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);
const MAX_FILE = 5 * 1024 * 1024;

/** Valida pelo tipo declarado E pela assinatura binária. */
export async function saveImage(file: File, dir: string) {
  const ext = ALLOWED.get(file.type);
  if (!ext || file.size > MAX_FILE) throw new Error("Ficheiro inválido");
  const buf = Buffer.from(await file.arrayBuffer());
  const sig = buf.subarray(0, 12);
  const isJpg = sig[0] === 0xff && sig[1] === 0xd8;
  const isPng = sig.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isWebp = sig.subarray(0, 4).toString() === "RIFF" && sig.subarray(8, 12).toString() === "WEBP";
  if (!((ext === "jpg" && isJpg) || (ext === "png" && isPng) || (ext === "webp" && isWebp))) throw new Error("Ficheiro inválido");
  const folder = path.join(process.cwd(), "public", "uploads", dir);
  await mkdir(folder, { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(folder, name), buf);
  return `/uploads/${dir}/${name}`;
}

export async function sendQuote(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`quote:${ip}`, 3).ok) return { ok: false, message: "Demasiados pedidos. Tente novamente dentro de um minuto." };
  const p = quoteSchema.safeParse(Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")));
  if (!p.success) return { ok: false, message: "Verifique os campos assinalados.", errors: p.error.flatten().fieldErrors };
  const files = fd.getAll("attachments").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 5);
  const urls: string[] = [];
  try {
    for (const f of files) urls.push(await saveImage(f, "orcamentos"));
  } catch {
    return { ok: false, message: "As fotografias devem ser JPG, PNG ou WebP, até 5 MB cada (máximo 5)." };
  }
  const data = { ...p.data }; delete data.website;
  await db.quoteRequest.create({ data: { ...data, budget: data.budget || null, attachments: urls.join("\n") } });
  await notify(`Novo pedido de orçamento — ${data.service}`, `${data.name} · ${data.phone} · ${data.email}\n${data.location}\n\n${data.description}`);
  return { ok: true, message: "Pedido recebido. A nossa equipa entrará em contacto para agendar a consulta inicial." };
}
