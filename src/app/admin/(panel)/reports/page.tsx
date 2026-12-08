import Link from "next/link";
import { db } from "@/lib/db";
import { fillBuckets, salesByPeriod, type Period } from "@/lib/reports";
import { formatPKR } from "@/lib/format";
import { PAYMENT_LABELS, STATUS_LABELS, type PaymentMethodValue } from "@/lib/constants";
import SalesChart from "@/components/admin/SalesChart";
import { Card, PageHeader, Table } from "@/components/admin/ui";

const RANGES: Record<Period, { label: string; days: number }> = {
  day: { label: "Daily (last 30 days)", days: 30 },
  week: { label: "Weekly (last 12 weeks)", days: 84 },
  month: { label: "Monthly (last 12 months)", days: 365 },
  year: { label: "Yearly (last 5 years)", days: 1826 },
};

export default async function Reports({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const sp = await searchParams;
  const period: Period = (["day", "week", "month", "year"] as const).includes(sp.period as Period) ? (sp.period as Period) : "day";
  const to = new Date();
  const from = new Date(to.getTime() - RANGES[period].days * 86400000);
  const range = { createdAt: { gte: from, lt: to } };
  const [rows, totals, byStatus, byPayment, topProducts] = await Promise.all([
    salesByPeriod(period, from, to),
    db.order.aggregate({ where: { ...range, status: { not: "CANCELLED" } }, _sum: { total: true, subtotal: true, deliveryFee: true }, _count: true, _avg: { total: true } }),
    db.order.groupBy({ by: ["status"], where: range, _count: true, _sum: { total: true } }),
    db.order.groupBy({ by: ["paymentMethod"], where: { ...range, status: { not: "CANCELLED" } }, _count: true, _sum: { total: true } }),
    db.orderItem.groupBy({ by: ["productId", "name"], where: { order: { ...range, status: { not: "CANCELLED" } } }, _sum: { quantity: true, lineTotal: true }, orderBy: { _sum: { lineTotal: "desc" } }, take: 15 }),
  ]);
  const chart = fillBuckets(rows, period, from, to);
  return (
    <>
      <PageHeader title="Reports" description="Cancelled orders are excluded from sales figures. Times are Pakistan time." />
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {(Object.keys(RANGES) as Period[]).map((p) => (
          <Link key={p} href={`/admin/reports?period=${p}`} className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${p === period ? "bg-plum text-ivory" : "bg-white hover:bg-rose-soft"}`}>{RANGES[p].label}</Link>
        ))}
      </div>
      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Sales", formatPKR(totals._sum.total ?? 0)],
          ["Orders", totals._count],
          ["Average order", formatPKR(Math.round(totals._avg.total ?? 0))],
          ["Delivery charges collected", formatPKR(totals._sum.deliveryFee ?? 0)],
        ].map(([l, v]) => (
          <li key={l} className="card p-4"><p className="text-xs text-muted">{l}</p><p className="mt-1 font-display text-2xl font-semibold">{v}</p></li>
        ))}
      </ul>
      <Card title={`Sales: ${RANGES[period].label.toLowerCase()}`}><SalesChart data={chart} /></Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-sm font-semibold tracking-[0.15em] uppercase">Product performance</h2>
          <Table>
            <thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead>
            <tbody>
              {topProducts.map((p) => (
                <tr key={`${p.productId}-${p.name}`}><td>{p.productId ? <Link href={`/admin/products/${p.productId}`} className="text-plum hover:underline">{p.name}</Link> : p.name}</td><td>{p._sum.quantity}</td><td>{formatPKR(p._sum.lineTotal ?? 0)}</td></tr>
              ))}
              {!topProducts.length && <tr><td colSpan={3} className="text-center text-muted">No sales in this period.</td></tr>}
            </tbody>
          </Table>
        </div>
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 text-sm font-semibold tracking-[0.15em] uppercase">Orders by status</h2>
            <Table>
              <thead><tr><th>Status</th><th>Orders</th><th>Value</th></tr></thead>
              <tbody>{byStatus.map((s) => <tr key={s.status}><td>{STATUS_LABELS[s.status]}</td><td>{s._count}</td><td>{formatPKR(s._sum.total ?? 0)}</td></tr>)}</tbody>
            </Table>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold tracking-[0.15em] uppercase">Sales by payment method</h2>
            <Table>
              <thead><tr><th>Method</th><th>Orders</th><th>Value</th></tr></thead>
              <tbody>{byPayment.map((s) => <tr key={s.paymentMethod}><td>{PAYMENT_LABELS[s.paymentMethod as PaymentMethodValue]}</td><td>{s._count}</td><td>{formatPKR(s._sum.total ?? 0)}</td></tr>)}</tbody>
            </Table>
          </div>
        </div>
      </div>
    </>
  );
}
