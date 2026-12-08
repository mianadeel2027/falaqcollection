import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";

export default async function NewProduct() {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true, kind: true } });
  return (
    <>
      <PageHeader title="Add product" />
      <ProductForm categories={categories} />
    </>
  );
}
