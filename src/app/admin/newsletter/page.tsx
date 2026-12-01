import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { AdminTitle, Table } from "@/components/admin/ui";

export default async function Newsletter() {
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <AdminTitle title="Newsletter" sub={`${subs.length} subscritor(es)`} />
      <Table head={["E-mail", "Data"]}>{subs.map((s) => <tr key={s.id}><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3">{formatDate(s.createdAt)}</td></tr>)}</Table>
    </>
  );
}
