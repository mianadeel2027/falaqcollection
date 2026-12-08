import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { deleteProduct } from "../../../actions";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [p, categories, sold] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: [{ size: "asc" }, { color: "asc" }] } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, kind: true } }),
    db.orderItem.aggregate({ where: { productId: id, order: { status: { not: "CANCELLED" } } }, _sum: { quantity: true, lineTotal: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={p.name}
        description={`Sold ${sold._sum.quantity ?? 0} units · Rs. ${(sold._sum.lineTotal ?? 0).toLocaleString("en-PK")} revenue`}
        actions={<Link href={`/products/${p.slug}`} target="_blank" className="btn-outline">View in store</Link>}
      />
      {sp.saved && <p className="mb-4 rounded-sm bg-success/10 p-3 text-sm text-success">Product created.</p>}
      <ProductForm
        categories={categories}
        product={{
          id: p.id, name: p.name, slug: p.slug, description: p.description, categoryId: p.categoryId, price: p.price, salePrice: p.salePrice, sku: p.sku, fabric: p.fabric, stock: p.stock,
          isActive: p.isActive, isFeatured: p.isFeatured, isBestSeller: p.isBestSeller, seoTitle: p.seoTitle, seoDesc: p.seoDesc,
          attributes: (p.attributes ?? {}) as Record<string, string>,
          images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
          variants: p.variants.map((v) => ({ id: v.id, size: v.size ?? "", color: v.color ?? "", stock: v.stock })),
        }}
      />
      <form action={deleteProduct} className="mt-10 border-t border-line pt-6">
        <input type="hidden" name="id" value={p.id} />
        <p className="mb-2 text-sm text-muted">Deleting removes the product from the store. Past orders keep their item details. To hide it temporarily, untick “Visible in store” instead.</p>
        <button type="submit" className="btn border border-danger text-danger hover:bg-danger hover:text-white">Delete product</button>
      </form>
    </>
  );
}
