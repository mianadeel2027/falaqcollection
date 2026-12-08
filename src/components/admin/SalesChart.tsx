"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));

/** Single-series sales bars: one hue (brand plum), recessive grid, hover tooltip, table fallback for screen readers. */
export default function SalesChart({ data, label = "Sales" }: { data: { label: string; sales: number; orders: number }[]; label?: string }) {
  return (
    <figure>
      <div className="h-64 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#e7ddd2" />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#e7ddd2" }} tick={{ fill: "#6e6260", fontSize: 12 }} interval="preserveStartEnd" />
            <YAxis tickFormatter={fmt} tickLine={false} axisLine={false} tick={{ fill: "#6e6260", fontSize: 12 }} width={48} />
            <Tooltip
              cursor={{ fill: "#efe2dd", opacity: 0.6 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as { label: string; sales: number; orders: number };
                return (
                  <div className="rounded-sm border border-line bg-white px-3 py-2 text-xs shadow-soft">
                    <p className="font-semibold text-charcoal">{d.label}</p>
                    <p className="text-charcoal">{label}: Rs. {d.sales.toLocaleString("en-PK")}</p>
                    <p className="text-muted">{d.orders} orders</p>
                  </div>
                );
              }}
            />
            <Bar dataKey="sales" fill="#753E50" radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{label} by period</caption>
        <thead><tr><th>Period</th><th>{label} (PKR)</th><th>Orders</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td>{d.sales}</td><td>{d.orders}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
