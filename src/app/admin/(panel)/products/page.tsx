import Link from "next/link";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { formatPKR } from "@/lib/format";
import { AdminPagination, Empty, PageHeader, Table, qs } from "@/components/admin/ui";
import { quickUpdateProduct } from "../../actions";

const PER = 25;

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.ProductWhereInput = {
    ...(sp.q ? { OR: [{ name: { contains: sp.q, mode: "insensitive" } }, { sku: { contains: sp.q, mode: "insensitive" } }] } : {}),
    ...(sp.category ? { categoryId: sp.category } : {}),
    ...(sp.stock === "low" ? { stock: { lte: 5 } } : {}),
    ...(sp.status === "hidden" ? { isActive: false } : sp.status === "active" ? { isActive: true } : {}),
  };
  const [products, total, categories] = await Promise.all([
    db.product.findMany({ where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { category: { select: { name: true } }, images: { take: 1, orderBy: { sortOrder: "asc" } }, _count: { select: { variants: true } } } }),
    db.product.count({ where }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const flag = (id: string, field: string, on: boolean, label: string) => (
    <form action={quickUpdateProduct}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <button type="submit" title={`Toggle ${label}`} className={`rounded-full px-2 py-0.5 text-xs ${on ? "bg-plum text-ivory" : "bg-line text-muted"}`}>{label}</button>
    </form>
  );
  return (
    <>
      <PageHeader title="Products" description={`${total} products`} actions={<Link href="/admin/products/new" className="btn-primary">Add product</Link>} />
      {sp.deleted && <p className="mb-4 rounded-sm bg-success/10 p-3 text-sm text-success">Product deleted.</p>}
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search name or SKU" className="input max-w-xs" />
        <select name="category" defaultValue={sp.category ?? ""} className="input w-auto">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="stock" defaultValue={sp.stock ?? ""} className="input w-auto"><option value="">Any stock</option><option value="low">Low stock (≤ 5)</option></select>
        <select name="status" defaultValue={sp.status ?? ""} className="input w-auto"><option value="">Any status</option><option value="active">Visible</option><option value="hidden">Hidden</option></select>
        <button className="btn-outline">Filter</button>
      </form>
      {products.length ? (
        <Table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Flags</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-sm bg-rose-soft">{p.images[0] && <Img src={p.images[0].url} alt="" fill sizes="40px" className="object-cover" />}</span>
                    <span><span className="font-medium text-plum hover:underline">{p.name}</span>{p.sku && <span className="block text-xs text-muted">SKU {p.sku}</span>}</span>
                  </Link>
                </td>
                <td className="text-muted">{p.category.name}</td>
                <td>{p.salePrice ? <><span className="text-plum">{formatPKR(p.salePrice)}</span> <s className="text-xs text-muted">{formatPKR(p.price)}</s></> : formatPKR(p.price)}</td>
                <td className={p.stock === 0 ? "font-semibold text-danger" : p.stock <= 5 ? "font-semibold text-[#7a5a28]" : ""}>{p.stock}{p._count.variants > 0 && <span className="text-xs font-normal text-muted"> · {p._count.variants} options</span>}</td>
                <td><div className="flex flex-wrap gap-1">{flag(p.id, "isActive", p.isActive, p.isActive ? "Visible" : "Hidden")}{flag(p.id, "isFeatured", p.isFeatured, "Featured")}{flag(p.id, "isBestSeller", p.isBestSeller, "Best seller")}</div></td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No products found.</Empty>
      )}
      <AdminPagination page={page} pages={Math.ceil(total / PER)} href={(p) => `/admin/products${qs(sp, { page: p })}`} />
    </>
  );
}
