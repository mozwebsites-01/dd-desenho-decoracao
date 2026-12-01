import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { markMessageRead } from "@/server/admin-actions";
import { AdminTitle, Card } from "@/components/admin/ui";

export default async function Messages() {
  const ms = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <AdminTitle title="Mensagens de contacto" sub={`${ms.filter((m) => !m.read).length} por ler`} />
      {ms.length === 0 && <Card><p className="text-sm text-stone">Sem mensagens.</p></Card>}
      <div className="space-y-4">
        {ms.map((m) => (
          <Card key={m.id} className={m.read ? "opacity-70" : ""}>
            <div className="flex flex-wrap justify-between gap-4">
              <div><p className="font-semibold">{m.subject}</p><p className="text-sm text-stone">{m.name} · <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a>{m.phone && ` · ${m.phone}`} · {formatDate(m.createdAt)}</p></div>
              {!m.read && <form action={markMessageRead.bind(null, m.id)}><button className="text-[13px]">Marcar como lida</button></form>}
            </div>
            <p className="mt-4 whitespace-pre-line text-sm">{m.message}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
