import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/ui";
import ImportRunner from "@/components/admin/ImportRunner";
import catalog from "@/data/import-catalog.json";

export const metadata = { title: "Import products" };

export default async function ImportPage() {
  const skus = catalog.products.map((p) => p.sku);
  const existing = await db.product.findMany({ where: { sku: { in: skus } }, select: { sku: true } });
  const done = new Set(existing.map((e) => e.sku));
  const items = catalog.products.map((p) => ({
    sku: p.sku,
    name: p.name,
    category: catalog.categories.find((c) => c.slug === p.category)?.name ?? p.category,
    colours: p.variants.length,
    images: p.images.length,
    imported: done.has(p.sku),
  }));
  return (
    <>
      <PageHeader
        title="Import products"
        description={`${items.length} products in ${catalog.categories.length} categories, ready to add to the store.`}
      />
      <div className="card mb-6 space-y-2 p-5 text-sm">
        <p>Each product is added as a <strong>hidden draft</strong> with its title, description, photos and colours. Every colour gets a stock of 10.</p>
        <p>Prices are not set. After the import, open each product under <strong>Products</strong>, enter its price, tick <strong>Active</strong> and save to put it on the store.</p>
        <p className="text-muted">Photos are uploaded to Cloudinary during the import. Keep this page open until it finishes. You can run it again safely: products already imported are skipped.</p>
      </div>
      <ImportRunner items={items} />
    </>
  );
}
