import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const subs = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  // Prefix cells that start with formula characters so spreadsheets don't execute them.
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const csv = ["email,subscribed_at", ...subs.map((s) => `${cell(s.email)},${s.createdAt.toISOString()}`)].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="falaq-subscribers.csv"' } });
}
