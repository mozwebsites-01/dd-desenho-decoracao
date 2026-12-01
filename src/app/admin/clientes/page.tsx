import { db } from "@/lib/db";
import { requireStaff } from "@/lib/guard";
import { formatDate } from "@/lib/format";
import { setUserRole } from "@/server/admin-actions";
import { AdminTitle, Table } from "@/components/admin/ui";

export default async function Customers() {
  const me = await requireStaff(true);
  const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } } } });
  return (
    <>
      <AdminTitle title="Clientes e utilizadores" sub={`${users.length} conta(s)`} />
      <Table head={["Nome", "E-mail", "Telefone", "Registo", "Encomendas", "Função"]}>
        {users.map((u) => (
          <tr key={u.id}>
            <td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3">{u.email}</td><td className="px-4 py-3">{u.phone ?? "—"}</td>
            <td className="px-4 py-3">{formatDate(u.createdAt)}</td><td className="px-4 py-3">{u._count.orders}</td>
            <td className="px-4 py-3">
              {u.id === me.id ? <span className="text-xs text-stone">Você ({u.role})</span> : (
                <form action={setUserRole.bind(null, u.id)} className="flex gap-2">
                  <select name="role" defaultValue={u.role} aria-label={`Função de ${u.name}`} className="border border-mist px-2 py-1 text-xs"><option value="CUSTOMER">Cliente</option><option value="EDITOR">Editor</option><option value="ADMIN">Administrador</option></select>
                  <button className="text-[13px]">OK</button>
                </form>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
