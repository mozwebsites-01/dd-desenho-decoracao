import Link from "next/link";

export function AdminTitle({ title, action, sub }: { title: string; sub?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-mist pb-6">
      <div><h1 className="font-display text-[2rem] font-medium tracking-[-0.035em]">{title}</h1>{sub && <p className="mt-1 text-sm text-stone">{sub}</p>}</div>
      {action && <Link href={action.href} className="btn-dark min-h-10 px-5">{action.label}</Link>}
    </div>
  );
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`border border-mist bg-white p-6 ${className}`}>{children}</div>;
}
export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (ok) return <p role="status" className="mb-6 border border-ink bg-white px-4 py-3 text-sm">Alterações guardadas com sucesso.</p>;
  if (err) return <p role="alert" className="mb-6 border border-red-700 bg-white px-4 py-3 text-sm text-red-700">Não foi possível concluir a operação (o registo pode estar em uso).</p>;
  return null;
}
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-mist bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-mist bg-paper text-[12px] text-stone"><tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-mist">{children}</tbody>
      </table>
    </div>
  );
}
export function ConfirmDelete({ action, label = "Eliminar" }: { action: () => Promise<void>; label?: string }) {
  return (
    <form action={action}>
      <details className="relative">
        <summary className="cursor-pointer list-none text-[13px] text-red-700">{label}</summary>
        <div className="absolute right-0 z-10 mt-2 w-56 border border-mist bg-white p-4 text-left shadow-lg">
          <p className="text-xs text-stone">Esta ação é permanente. Confirmar?</p>
          <button className="mt-3 w-full bg-red-800 py-2 text-[13px] text-white">Sim, eliminar</button>
        </div>
      </details>
    </form>
  );
}
