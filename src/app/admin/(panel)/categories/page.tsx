import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import CategoryForm from "@/components/admin/CategoryForm";
import { Card, PageHeader } from "@/components/admin/ui";
import { deleteCategory } from "../../actions";

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Categories" description="Categories appear in the main menu in this order." />
      {sp.error && <p className="mb-4 rounded-sm bg-danger/10 p-3 text-sm text-danger">{sp.error}</p>}
      <div className="space-y-4">
        {cats.map((c) => (
          <details key={c.id} className="card group p-0">
            <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
              <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-sm bg-rose-soft">{c.image && <Img src={c.image} alt="" fill sizes="48px" className="object-cover" />}</span>
              <span className="flex-1"><span className="font-medium">{c.name}</span> <span className="text-sm text-muted">/collections/{c.slug} · {c._count.products} products{!c.isActive && " · hidden"}</span></span>
              <span className="text-sm text-plum group-open:hidden">Edit</span>
            </summary>
            <div className="border-t border-line p-4">
              <CategoryForm c={c} />
              <form action={deleteCategory} className="mt-4"><input type="hidden" name="id" value={c.id} /><button className="text-sm text-danger underline" disabled={c._count.products > 0} title={c._count.products ? "Remove its products first" : undefined}>Delete category</button></form>
            </div>
          </details>
        ))}
        <Card title="Add a category"><CategoryForm /></Card>
      </div>
    </>
  );
}
