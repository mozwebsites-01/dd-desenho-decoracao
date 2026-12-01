"use server";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { signIn, signOut } from "@/auth";
import { registerSchema, PROVINCES } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { notify } from "@/lib/mail";
import { requireUser } from "@/lib/guard";
import { SITE } from "@/lib/site";
import type { FormState } from "./public-actions";

const safeCallback = (u: unknown) => (typeof u === "string" && u.startsWith("/") && !u.startsWith("//") ? u : "/conta");

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`login-ip:${ip}`, 10, 15 * 60_000).ok) return { ok: false, message: "Demasiadas tentativas. Aguarde alguns minutos." };
  try {
    await signIn("credentials", { email: String(fd.get("email") ?? ""), password: String(fd.get("password") ?? ""), redirectTo: safeCallback(fd.get("callbackUrl")) });
  } catch (e) {
    if (e instanceof AuthError) return { ok: false, message: "E-mail ou palavra-passe incorretos." };
    throw e; // redirect
  }
  return null;
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`register:${ip}`, 5, 60 * 60_000).ok) return { ok: false, message: "Demasiados registos a partir desta ligação." };
  const p = registerSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Verifique os campos assinalados.", errors: p.error.flatten().fieldErrors };
  if (await db.user.findUnique({ where: { email: p.data.email } })) return { ok: false, message: "Já existe uma conta com este e-mail.", errors: { email: ["Já existe uma conta com este e-mail."] } };
  await db.user.create({ data: { name: p.data.name, email: p.data.email, phone: p.data.phone || null, passwordHash: await bcrypt.hash(p.data.password, 12) } });
  await signIn("credentials", { email: p.data.email, password: p.data.password, redirectTo: "/conta" });
  return null;
}

export async function logout() { await signOut({ redirectTo: "/" }); }

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`reset:${ip}`, 4, 15 * 60_000).ok) return { ok: false, message: "Demasiados pedidos. Tente mais tarde." };
  const email = z.string().email().safeParse(String(fd.get("email") ?? "").toLowerCase());
  const generic: FormState = { ok: true, message: "Se existir uma conta com este e-mail, receberá instruções para redefinir a palavra-passe." };
  if (!email.success) return generic;
  const user = await db.user.findUnique({ where: { email: email.data } });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    await db.user.update({ where: { id: user.id }, data: { resetToken: hash, resetExpires: new Date(Date.now() + 60 * 60_000) } });
    const link = `${SITE.url}/conta/redefinir?token=${token}`;
    if (process.env.RESEND_API_KEY) await notify("Redefinir palavra-passe — D&D", `Para redefinir a sua palavra-passe aceda a: ${link}\nO link expira em 1 hora.`);
    else if (process.env.NODE_ENV !== "production") console.info(`[dev] Link de redefinição: ${link}`);
  }
  return generic;
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get("token") ?? "");
  const pw = registerSchema.shape.password.safeParse(fd.get("password"));
  if (!pw.success) return { ok: false, message: pw.error.issues[0].message };
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await db.user.findFirst({ where: { resetToken: hash, resetExpires: { gt: new Date() } } });
  if (!user) return { ok: false, message: "Link inválido ou expirado. Peça um novo." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(pw.data, 12), resetToken: null, resetExpires: null } });
  return { ok: true, message: "Palavra-passe atualizada. Já pode entrar." };
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = z.object({ name: z.string().trim().min(2).max(120), phone: z.string().trim().max(20).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Dados inválidos." };
  await db.user.update({ where: { id: u.id }, data: { name: p.data.name, phone: p.data.phone || null } });
  revalidatePath("/conta");
  return { ok: true, message: "Perfil atualizado." };
}

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40), province: z.enum(PROVINCES as [string, ...string[]]),
  city: z.string().trim().min(2).max(120), neighborhood: z.string().trim().min(2).max(120),
  street: z.string().trim().min(3).max(240), reference: z.string().trim().max(240).optional(),
});
export async function addAddress(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requireUser();
  const p = addressSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Verifique os campos da morada.", errors: p.error.flatten().fieldErrors };
  const count = await db.address.count({ where: { userId: u.id } });
  if (count >= 10) return { ok: false, message: "Limite de moradas atingido." };
  await db.address.create({ data: { ...p.data, userId: u.id, isDefault: count === 0 } });
  revalidatePath("/conta");
  return { ok: true, message: "Morada guardada." };
}
export async function deleteAddress(id: string) {
  const u = await requireUser();
  await db.address.deleteMany({ where: { id, userId: u.id } });
  revalidatePath("/conta");
}
