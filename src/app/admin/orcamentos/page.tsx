import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { lines } from "@/lib/format";
import { updateQuoteStatus } from "@/server/admin-actions";
import { waLink } from "@/lib/site";
import { AdminTitle, Card } from "@/components/admin/ui";

const ST: Record<string, string> = { NEW: "Novo", CONTACTED: "Contactado", CLOSED: "Fechado" };
export default async function Quotes() {
  const qs = await db.quoteRequest.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <AdminTitle title="Pedidos de orçamento" sub={`${qs.length} pedido(s)`} />
      {qs.length === 0 && <Card><p className="text-sm text-stone">Ainda não existem pedidos.</p></Card>}
      <div className="space-y-4">
        {qs.map((q) => (
          <Card key={q.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{q.name} <span className={`ml-2 border px-2 py-0.5 text-[11px] font-normal ${q.status === "NEW" ? "border-ink bg-ink text-white" : "border-mist"}`}>{ST[q.status]}</span></p>
                <p className="mt-1 text-sm text-stone">{q.service} · {q.propertyType} · {q.location}{q.budget && ` · ${q.budget}`} · {formatDate(q.createdAt)}</p>
                <p className="mt-1 text-sm"><a href={`tel:${q.phone}`} className="hover:underline">{q.phone}</a> · <a href={`mailto:${q.email}`} className="hover:underline">{q.email}</a> · <a href={waLink(q.phone, `Olá ${q.name.split(" ")[0]}, daqui fala a D&D sobre o seu pedido de orçamento.`)} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a></p>
              </div>
              <form action={updateQuoteStatus.bind(null, q.id)} className="flex gap-2">
                <select name="status" defaultValue={q.status} aria-label="Estado" className="border border-mist px-2 py-1 text-xs">{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <button className="text-[13px]">Guardar</button>
              </form>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm">{q.description}</p>
            {lines(q.attachments).length > 0 && <div className="mt-4 flex flex-wrap gap-3">{lines(q.attachments).map((a) => <a key={a} href={a} target="_blank" rel="noopener noreferrer" className="text-xs underline">Ver fotografia</a>)}</div>}
          </Card>
        ))}
      </div>
    </>
  );
}
