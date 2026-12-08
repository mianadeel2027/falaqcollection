import Link from "next/link";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { formatDate, formatPKR } from "@/lib/format";
import { AdminPagination, Empty, PageHeader, Table, qs } from "@/components/admin/ui";

const PER = 30;

export default async function CustomersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim();
  const where: Prisma.CustomerWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/\D/g, "") || q } }, { email: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }] }
    : {};
  const [customers, total] = await Promise.all([
    db.customer.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { _count: { select: { orders: true } } } }),
    db.customer.count({ where }),
  ]);
  const spend = await db.order.groupBy({ by: ["customerId"], where: { customerId: { in: customers.map((c) => c.id) }, status: { not: "CANCELLED" } }, _sum: { total: true } });
  const spendOf = (id: string) => spend.find((s) => s.customerId === id)?._sum.total ?? 0;
  return (
    <>
      <PageHeader title="Customers" description={`${total} customers`} />
      <form className="mb-4 flex gap-2"><input name="q" defaultValue={q} placeholder="Name, phone, email or city" className="input max-w-sm" /><button className="btn-outline">Search</button></form>
      {customers.length ? (
        <Table>
          <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>City</th><th>Orders</th><th>Spent</th><th>Since</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/admin/customers/${c.id}`} className="font-medium text-plum hover:underline">{c.name}</Link></td>
                <td>{c.phone}</td>
                <td className="text-muted">{c.email ?? "—"}</td>
                <td>{c.city ?? "—"}</td>
                <td>{c._count.orders}</td>
                <td>{formatPKR(spendOf(c.id))}</td>
                <td className="text-muted">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No customers yet. Customers are added automatically when they place an order.</Empty>
      )}
      <AdminPagination page={page} pages={Math.ceil(total / PER)} href={(p) => `/admin/customers${qs({ q }, { page: p })}`} />
    </>
  );
}
