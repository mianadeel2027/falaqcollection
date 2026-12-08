import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { Empty, PageHeader, Table } from "@/components/admin/ui";

export default async function Subscribers() {
  const [subs, total] = await Promise.all([db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 200 }), db.newsletterSubscriber.count()]);
  return (
    <>
      <PageHeader title="Newsletter subscribers" description={`${total} subscribers`} actions={<a href="/api/admin/subscribers" className="btn-outline">Download CSV</a>} />
      {subs.length ? (
        <Table><thead><tr><th>Email</th><th>Subscribed</th></tr></thead><tbody>{subs.map((s) => <tr key={s.id}><td>{s.email}</td><td className="text-muted">{formatDate(s.createdAt)}</td></tr>)}</tbody></Table>
      ) : (
        <Empty>No subscribers yet.</Empty>
      )}
    </>
  );
}
