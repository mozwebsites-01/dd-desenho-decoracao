"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/guard";
import { slugify } from "@/lib/format";
import { RESOURCES, type FieldDef } from "@/admin/resources";
import { CONTENT_DEFAULTS } from "@/lib/content";
import { DEFAULT_SETTINGS } from "@/lib/site";
import { saveImage, type FormState } from "./public-actions";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const delegate = (model: string) => (db as any)[model] as { create: (a: unknown) => Promise<unknown>; update: (a: unknown) => Promise<unknown>; delete: (a: unknown) => Promise<unknown> };

function coerce(f: FieldDef, raw: FormDataEntryValue | null) {
  const s = typeof raw === "string" ? raw.trim() : "";
  switch (f.type) {
    case "bool": return raw === "on";
    case "number": case "money": return s === "" ? null : Number(s);
    case "date": return s ? new Date(s) : null;
    case "select": return s === "" ? null : s;
    default: return s === "" ? null : s;
  }
}

export async function saveResource(key: string, id: string | null, _: FormState, fd: FormData): Promise<FormState> {
  const r = RESOURCES[key];
  if (!r) return { ok: false, message: "Recurso inválido" };
  await requireStaff(r.adminOnly);
  const data: Record<string, unknown> = {};
  const errors: Record<string, string[]> = {};
  for (const f of r.fields) {
    let v = coerce(f, fd.get(f.name));
    if (f.type === "image") {
      const file = fd.get(`${f.name}__file`);
      if (file instanceof File && file.size > 0) {
        try { v = await saveImage(file, key); } catch { errors[f.name] = ["Imagem inválida (JPG, PNG ou WebP até 5 MB)."]; }
      }
    }
    if ((f.type === "number" || f.type === "money") && v !== null && (!Number.isFinite(v as number) || (v as number) < 0)) errors[f.name] = ["Número inválido."];
    if (f.required && (v === null || v === "")) errors[f.name] = ["Campo obrigatório."];
    if (typeof v === "string" && v.length > 20000) errors[f.name] = ["Texto demasiado longo."];
    if (f.type === "image" && typeof v === "string" && !/^(\/|https:\/\/)/.test(v)) errors[f.name] = ["Use um caminho local (/images/…) ou URL https."];
    data[f.name] = v;
  }
  if (r.slugFrom) data.slug = slugify(String(data.slug || data[r.slugFrom] || ""));
  if (key === "cupoes" && typeof data.code === "string") data.code = data.code.toUpperCase().replace(/\s/g, "");
  if (key === "categorias" && id && data.parentId === id) errors.parentId = ["Uma categoria não pode ser filha de si própria."];
  for (const f of r.fields) if ((f.type === "number" || f.type === "money") && data[f.name] === null && ["sortOrder", "readMinutes", "minTotal"].includes(f.name)) data[f.name] = 0;
  for (const f of r.fields) if (["lines", "textarea"].includes(f.type) && data[f.name] === null && ["gallery", "benefits", "faqs"].includes(f.name)) data[f.name] = "";
  if (key === "artigos" && !data.publishedAt) data.publishedAt = new Date();
  if (Object.keys(errors).length) return { ok: false, message: "Verifique os campos assinalados.", errors };
  try {
    if (id) await delegate(r.model).update({ where: { id }, data });
    else await delegate(r.model).create({ data });
  } catch (e) {
    const msg = String(e).includes("Unique constraint") ? "Já existe um registo com este slug/código." : "Não foi possível guardar.";
    return { ok: false, message: msg };
  }
  r.revalidate.forEach((p) => revalidatePath(p, "layout"));
  redirect(`/admin/r/${key}?ok=1`);
}

export async function deleteResource(key: string, id: string) {
  const r = RESOURCES[key];
  if (!r) return;
  await requireStaff(true);
  try { await delegate(r.model).delete({ where: { id } }); } catch { redirect(`/admin/r/${key}?erro=1`); }
  r.revalidate.forEach((p) => revalidatePath(p, "layout"));
  redirect(`/admin/r/${key}?ok=1`);
}

// ── Produtos ─────────────────────────────────────────────
const productSchema = z.object({
  name: z.string().trim().min(2).max(160), slug: z.string().trim().max(160).optional(),
  description: z.string().trim().min(10).max(10000), price: z.coerce.number().int().min(0), comparePrice: z.coerce.number().int().min(0).optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0), sku: z.string().trim().max(60).optional(), material: z.string().trim().max(160).optional(),
  color: z.string().trim().max(80).optional(), colors: z.string().trim().max(240).optional(), dimensions: z.string().trim().max(160).optional(),
  categoryId: z.string().min(1, "Escolha a categoria"),
});

export async function saveProduct(id: string | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireStaff();
  const p = productSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Verifique os campos assinalados.", errors: p.error.flatten().fieldErrors };
  const d = p.data;
  const images = String(fd.get("images") ?? "").split("\n").map((s) => s.trim()).filter((s) => /^(\/|https:\/\/)/.test(s));
  try {
    for (const f of fd.getAll("imageFiles")) if (f instanceof File && f.size > 0) images.push(await saveImage(f, "produtos"));
  } catch { return { ok: false, message: "Imagem inválida (JPG, PNG ou WebP até 5 MB)." }; }
  const variants = String(fd.get("variants") ?? "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((v) => v[0])
    .map(([name, stock, price]) => ({ name: name.slice(0, 80), stock: Math.max(0, parseInt(stock) || 0), price: price ? Math.max(0, parseInt(price) || 0) : null }));
  const base = {
    name: d.name, slug: slugify(d.slug || d.name), description: d.description, price: d.price,
    comparePrice: d.comparePrice === "" || d.comparePrice === undefined || d.comparePrice === 0 ? null : d.comparePrice,
    stock: variants.length ? variants.reduce((s, v) => s + v.stock, 0) : d.stock,
    sku: d.sku || null, material: d.material || null, color: d.color || null, colors: d.colors || null, dimensions: d.dimensions || null,
    categoryId: d.categoryId, featured: fd.get("featured") === "on", published: fd.get("published") === "on", isDemo: fd.get("isDemo") === "on",
  };
  try {
    await db.$transaction(async (tx) => {
      const prod = id ? await tx.product.update({ where: { id }, data: base }) : await tx.product.create({ data: base });
      await tx.productImage.deleteMany({ where: { productId: prod.id } });
      if (images.length) await tx.productImage.createMany({ data: images.map((url, i) => ({ url, alt: `${d.name} — imagem ${i + 1}`, sortOrder: i, productId: prod.id })) });
      // Variações: atualiza por nome para preservar ids existentes (carrinhos ativos).
      const existing = await tx.productVariant.findMany({ where: { productId: prod.id } });
      for (const v of variants) {
        const ex = existing.find((e) => e.name === v.name);
        if (ex) await tx.productVariant.update({ where: { id: ex.id }, data: v });
        else await tx.productVariant.create({ data: { ...v, productId: prod.id } });
      }
      await tx.productVariant.deleteMany({ where: { productId: prod.id, name: { notIn: variants.map((v) => v.name) } } });
    });
  } catch (e) {
    return { ok: false, message: String(e).includes("Unique constraint") ? "Slug ou referência já existem." : "Não foi possível guardar o produto." };
  }
  revalidatePath("/", "layout");
  redirect("/admin/produtos?ok=1");
}

export async function deleteProduct(id: string) {
  await requireStaff(true);
  await db.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/produtos?ok=1");
}

// ── Encomendas, pedidos e clientes ───────────────────────
const ORDER = ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PAY = ["PENDING", "AWAITING_CONFIRMATION", "PAID", "FAILED", "REFUNDED"] as const;
export async function updateOrder(id: string, fd: FormData) {
  await requireStaff();
  const s = z.object({ status: z.enum(ORDER), paymentStatus: z.enum(PAY) }).parse(Object.fromEntries(fd));
  const prev = await db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
  await db.$transaction(async (tx) => {
    // Repõe stock ao cancelar (uma única vez).
    if (s.status === "CANCELLED" && prev.status !== "CANCELLED") {
      for (const it of prev.items) {
        if (!it.productId) continue;
        const v = it.variant ? await tx.productVariant.findFirst({ where: { productId: it.productId, name: it.variant } }) : null;
        if (v) await tx.productVariant.update({ where: { id: v.id }, data: { stock: { increment: it.quantity } } });
        else await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity } } });
      }
    }
    await tx.order.update({ where: { id }, data: s });
  });
  revalidatePath(`/admin/encomendas/${id}`);
  redirect(`/admin/encomendas/${id}?ok=1`);
}

export async function updateQuoteStatus(id: string, fd: FormData) {
  await requireStaff();
  const status = z.enum(["NEW", "CONTACTED", "CLOSED"]).parse(fd.get("status"));
  await db.quoteRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/orcamentos");
}
export async function markMessageRead(id: string) {
  await requireStaff();
  await db.contactMessage.update({ where: { id }, data: { read: true } });
  revalidatePath("/admin/mensagens");
}
export async function setUserRole(id: string, fd: FormData) {
  const me = await requireStaff(true);
  if (me.id === id) return; // não pode alterar o próprio papel
  const role = z.enum(["CUSTOMER", "EDITOR", "ADMIN"]).parse(fd.get("role"));
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/clientes");
}

// ── Definições e conteúdos ───────────────────────────────
export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff(String(fd.get("__scope")) !== "content");
  const keys = [...Object.keys(DEFAULT_SETTINGS).map((k) => k), ...Object.keys(CONTENT_DEFAULTS).map((k) => `content.${k}`)];
  const bools = ["pickupEnabled", "paymentsMpesa", "paymentsEmola", "paymentsBank", "paymentsCod"];
  const scope = String(fd.get("__scope") ?? "settings");
  for (const k of keys) {
    if (scope === "content" ? !k.startsWith("content.") : k.startsWith("content.")) continue;
    let v = bools.includes(k) ? (fd.get(k) === "on" ? "true" : "false") : String(fd.get(k) ?? "").slice(0, 5000);
    if (["instagram", "facebook", "linkedin", "pinterest"].includes(k) && v && !/^https:\/\//.test(v)) return { ok: false, message: `O link de ${k} deve começar por https://` };
    if (k === "whatsapp") v = v.replace(/[^\d+]/g, "");
    if (k === "heroImage") {
      const f = fd.get("heroImage__file");
      if (f instanceof File && f.size > 0) { try { v = await saveImage(f, "hero"); } catch { return { ok: false, message: "Imagem inválida." }; } }
    }
    await db.setting.upsert({ where: { key: k }, update: { value: v }, create: { key: k, value: v } });
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Alterações guardadas." };
}
