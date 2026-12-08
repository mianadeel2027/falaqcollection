import Link from "next/link";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { ORDER_STATUSES, STATUS_LABELS, PAYMENT_LABELS, type PaymentMethodValue } from "@/lib/constants";
import { formatDateTime, formatPKR } from "@/lib/format";
import { AdminPagination, Empty, PageHeader, StatusBadge, Table, qs } from "@/components/admin/ui";

const PER = 30;

export default async function OrdersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const status = ORDER_STATUSES.includes(sp.status as never) ? (sp.status as (typeof ORDER_STATUSES)[number]) : undefined;
  const q = sp.q?.trim();
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ orderNumber: { contains: q, mode: "insensitive" } }, { fullName: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/\D/g, "") || q } }, { city: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const [orders, total, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { _count: { select: { items: true } } } }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const tab = (s: string | undefined, label: string, n: number) => (
    <Link key={s ?? "all"} href={`/admin/orders${qs({ q }, { status: s })}`} className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${status === s ? "bg-plum text-ivory" : "bg-white text-charcoal hover:bg-rose-soft"}`}>{label} <span className="opacity-70">{n}</span></Link>
  );
  return (
    <>
      <PageHeader title="Orders" />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {tab(undefined, "All", counts.reduce((n, c) => n + c._count, 0))}
        {ORDER_STATUSES.map((s) => tab(s, STATUS_LABELS[s], countOf(s)))}
      </div>
      <form className="mb-4 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Order number, name, phone or city" className="input max-w-sm" />
        <button className="btn-outline">Search</button>
      </form>
      {orders.length ? (
        <Table>
          <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`} className="font-medium text-plum hover:underline">{o.orderNumber}</Link></td>
                <td className="whitespace-nowrap text-muted">{formatDateTime(o.createdAt)}</td>
                <td>{o.fullName}<span className="block text-xs text-muted">{o.phone} · {o.city}</span></td>
                <td>{o._count.items}</td>
                <td className="whitespace-nowrap">{formatPKR(o.total)}</td>
                <td><span className="block text-xs">{PAYMENT_LABELS[o.paymentMethod as PaymentMethodValue]}</span><StatusBadge value={o.paymentStatus} /></td>
                <td><StatusBadge value={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No orders found.</Empty>
      )}
      <AdminPagination page={page} pages={Math.ceil(total / PER)} href={(p) => `/admin/orders${qs({ q, status }, { page: p })}`} />
    </>
  );
}
