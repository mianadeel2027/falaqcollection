import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatPKR, toWaNumber } from "@/lib/format";
import { Card, PageHeader, StatusBadge, Table } from "@/components/admin/ui";

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await db.customer.findUnique({ where: { id }, include: { orders: { orderBy: { createdAt: "desc" } } } });
  if (!c) notFound();
  const spent = c.orders.filter((o) => o.status !== "CANCELLED").reduce((n, o) => n + o.total, 0);
  const wa = toWaNumber(c.whatsapp ?? c.phone);
  return (
    <>
      <PageHeader title={c.name} description={`Customer since ${formatDate(c.createdAt)}`} />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card title="Contact">
          <dl className="space-y-2 text-sm">
            <div><dt className="text-muted">Phone</dt><dd><a href={`tel:${c.phone}`} className="text-plum">{c.phone}</a></dd></div>
            {wa && <div><dt className="text-muted">WhatsApp</dt><dd><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="text-plum">{c.whatsapp ?? c.phone}</a></dd></div>}
            {c.email && <div><dt className="text-muted">Email</dt><dd><a href={`mailto:${c.email}`} className="text-plum">{c.email}</a></dd></div>}
            {c.city && <div><dt className="text-muted">City</dt><dd>{c.city}</dd></div>}
            <div><dt className="text-muted">Orders / spent</dt><dd>{c.orders.length} · {formatPKR(spent)}</dd></div>
          </dl>
        </Card>
        <div>
          <h2 className="mb-3 text-sm font-semibold tracking-[0.15em] uppercase">Order history</h2>
          <Table>
            <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {c.orders.map((o) => (
                <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-medium text-plum hover:underline">{o.orderNumber}</Link></td><td className="text-muted">{formatDateTime(o.createdAt)}</td><td>{formatPKR(o.total)}</td><td><StatusBadge value={o.status} /></td></tr>
              ))}
            </tbody>
          </Table>
        </div>
      </div>
    </>
  );
}
