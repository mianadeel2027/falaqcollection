import Link from "next/link";
import { db } from "@/lib/db";
import { formatPKR, formatDateTime } from "@/lib/format";
import { fillBuckets, salesByPeriod } from "@/lib/reports";
import SalesChart from "@/components/admin/SalesChart";
import { Card, PageHeader, StatusBadge, Table } from "@/components/admin/ui";

export default async function Dashboard() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const [sales, totalOrders, pending, completed, customers, lowStock, recent, monthly] = await Promise.all([
    db.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
    db.order.count(),
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { status: "DELIVERED" } }),
    db.customer.count(),
    db.product.findMany({ where: { isActive: true, stock: { lte: 5 } }, orderBy: { stock: "asc" }, take: 8, select: { id: true, name: true, stock: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, fullName: true, city: true, total: true, status: true, createdAt: true } }),
    salesByPeriod("month", from, now),
  ]);
  const chart = fillBuckets(monthly, "month", from, now);
  const stats = [
    { label: "Total sales", value: formatPKR(sales._sum.total ?? 0), href: "/admin/reports" },
    { label: "Total orders", value: totalOrders, href: "/admin/orders" },
    { label: "Pending orders", value: pending, href: "/admin/orders?status=PENDING", highlight: pending > 0 },
    { label: "Completed orders", value: completed, href: "/admin/orders?status=DELIVERED" },
    { label: "Customers", value: customers, href: "/admin/customers" },
    { label: "Low stock products", value: lowStock.length, href: "/admin/products?stock=low", highlight: lowStock.length > 0 },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your store." actions={<Link href="/admin/products/new" className="btn-primary">Add product</Link>} />
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="card block p-4 transition-shadow hover:shadow-md sm:p-5">
              <p className="text-xs text-muted">{s.label}</p>
              <p className={`mt-1 font-display text-2xl font-semibold sm:text-3xl ${s.highlight ? "text-plum" : "text-charcoal"}`}>{s.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card title="Monthly sales (last 12 months)">
          <SalesChart data={chart} />
        </Card>
        <Card title="Low stock" actions={<Link href="/admin/products?stock=low" className="text-sm text-plum underline">View all</Link>}>
          {lowStock.length ? (
            <ul className="divide-y divide-line text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/admin/products/${p.id}`} className="truncate hover:text-plum">{p.name}</Link>
                  <span className={`shrink-0 font-semibold ${p.stock === 0 ? "text-danger" : "text-[#7a5a28]"}`}>{p.stock === 0 ? "Out" : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">All products are well stocked.</p>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-semibold tracking-[0.15em] uppercase">Recent orders</h2><Link href="/admin/orders" className="text-sm text-plum underline">All orders</Link></div>
        <Table>
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`} className="font-medium text-plum hover:underline">{o.orderNumber}</Link></td>
                <td>{o.fullName}<span className="text-muted"> · {o.city}</span></td>
                <td className="text-muted">{formatDateTime(o.createdAt)}</td>
                <td>{formatPKR(o.total)}</td>
                <td><StatusBadge value={o.status} /></td>
              </tr>
            ))}
            {!recent.length && <tr><td colSpan={5} className="text-center text-muted">No orders yet.</td></tr>}
          </tbody>
        </Table>
      </div>
    </>
  );
}
