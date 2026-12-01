import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";

const one = z.object({ productId: z.string().min(1).max(40) });

async function list(userId: string) {
  return (await db.favorite.findMany({ where: { userId }, select: { productId: true } })).map((f) => f.productId);
}

/** POST: une favoritos locais com os da conta e devolve a lista final. */
export async function POST(req: Request) {
  const s = await auth();
  if (!s?.user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const body = z.object({ merge: z.array(z.string().max(40)).max(200) }).safeParse(await req.json().catch(() => ({})));
  if (body.success && body.data.merge.length) {
    const valid = await db.product.findMany({ where: { id: { in: body.data.merge } }, select: { id: true } });
    for (const p of valid) await db.favorite.upsert({ where: { userId_productId: { userId: s.user.id, productId: p.id } }, update: {}, create: { userId: s.user.id, productId: p.id } });
  }
  return NextResponse.json({ ids: await list(s.user.id) });
}
export async function PUT(req: Request) {
  const s = await auth();
  if (!s?.user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const b = one.safeParse(await req.json().catch(() => ({})));
  if (!b.success || !(await db.product.findUnique({ where: { id: b.data.productId } }))) return NextResponse.json({ error: "Inválido" }, { status: 400 });
  await db.favorite.upsert({ where: { userId_productId: { userId: s.user.id, productId: b.data.productId } }, update: {}, create: { userId: s.user.id, productId: b.data.productId } });
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request) {
  const s = await auth();
  if (!s?.user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const b = one.safeParse(await req.json().catch(() => ({})));
  if (!b.success) return NextResponse.json({ error: "Inválido" }, { status: 400 });
  await db.favorite.deleteMany({ where: { userId: s.user.id, productId: b.data.productId } });
  return NextResponse.json({ ok: true });
}
