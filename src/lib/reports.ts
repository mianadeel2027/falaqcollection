import "server-only";
import { db } from "./db";

export type Period = "day" | "week" | "month" | "year";

/** Sales grouped by period in Pakistan time. Cancelled orders are excluded. */
export async function salesByPeriod(period: Period, from: Date, to: Date) {
  if (!["day", "week", "month", "year"].includes(period)) throw new Error("Invalid period");
  const rows = await db.$queryRawUnsafe<{ bucket: Date; sales: bigint; orders: bigint }[]>(
    `SELECT date_trunc('${period}', "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi') AS bucket,
            COALESCE(SUM(total), 0)::bigint AS sales, COUNT(*)::bigint AS orders
       FROM "Order"
      WHERE status <> 'CANCELLED' AND "createdAt" >= $1 AND "createdAt" < $2
      GROUP BY 1 ORDER BY 1`,
    from,
    to,
  );
  return rows.map((r) => ({ bucket: r.bucket, sales: Number(r.sales), orders: Number(r.orders) }));
}

export function bucketLabel(d: Date, period: Period) {
  const opts: Intl.DateTimeFormatOptions =
    period === "year" ? { year: "numeric" } : period === "month" ? { month: "short", year: "2-digit" } : { day: "numeric", month: "short" };
  return new Date(d).toLocaleDateString("en-PK", { ...opts, timeZone: "UTC" });
}

/** Fills empty periods with zeros so the chart has an even time axis. */
export function fillBuckets(rows: { bucket: Date; sales: number; orders: number }[], period: Period, from: Date, to: Date) {
  const key = (d: Date) => d.toISOString().slice(0, period === "year" ? 4 : period === "month" ? 7 : 10);
  const map = new Map(rows.map((r) => [key(new Date(r.bucket)), r]));
  const out: { label: string; sales: number; orders: number }[] = [];
  // Work in Pakistan local dates represented as UTC midnight.
  const pk = (d: Date) => new Date(d.getTime() + 5 * 3600 * 1000);
  const cur = pk(from);
  cur.setUTCHours(0, 0, 0, 0);
  if (period === "month") cur.setUTCDate(1);
  if (period === "year") cur.setUTCMonth(0, 1);
  if (period === "week") cur.setUTCDate(cur.getUTCDate() - ((cur.getUTCDay() + 6) % 7));
  const end = pk(to);
  let guard = 0;
  while (cur < end && guard++ < 400) {
    const r = map.get(key(cur));
    out.push({ label: bucketLabel(cur, period), sales: r?.sales ?? 0, orders: r?.orders ?? 0 });
    if (period === "day") cur.setUTCDate(cur.getUTCDate() + 1);
    else if (period === "week") cur.setUTCDate(cur.getUTCDate() + 7);
    else if (period === "month") cur.setUTCMonth(cur.getUTCMonth() + 1);
    else cur.setUTCFullYear(cur.getUTCFullYear() + 1);
  }
  return out;
}
