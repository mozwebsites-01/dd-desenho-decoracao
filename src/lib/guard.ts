import { auth } from "@/auth";
import { redirect } from "next/navigation";

/** Verificação no servidor (complementa o middleware) para páginas e server actions administrativas. */
export async function requireStaff(adminOnly = false) {
  const s = await auth();
  const role = s?.user?.role;
  if (!s?.user || !(role === "ADMIN" || (!adminOnly && role === "EDITOR"))) redirect("/conta/entrar?callbackUrl=/admin");
  return s.user;
}
export async function requireUser() {
  const s = await auth();
  if (!s?.user) redirect("/conta/entrar");
  return s.user;
}
