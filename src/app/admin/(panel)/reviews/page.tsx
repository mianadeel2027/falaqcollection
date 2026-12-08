import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import Rating from "@/components/store/Rating";
import { Empty, PageHeader } from "@/components/admin/ui";
import { moderateReview } from "../../actions";

export default async function ReviewsAdmin({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const sp = await searchParams;
  const pendingOnly = sp.show !== "all";
  const reviews = await db.review.findMany({ where: pendingOnly ? { approved: false } : {}, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } } } });
  const btn = (id: string, op: string, label: string, cls: string) => (
    <form action={moderateReview}><input type="hidden" name="id" value={id} /><input type="hidden" name="op" value={op} /><button className={cls}>{label}</button></form>
  );
  return (
    <>
      <PageHeader title="Product reviews" description="Reviews appear on product pages only after you approve them." actions={<Link href={pendingOnly ? "/admin/reviews?show=all" : "/admin/reviews"} className="btn-outline">{pendingOnly ? "Show all" : "Show pending only"}</Link>} />
      {reviews.length ? (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3"><Rating value={r.rating} /><span className="text-sm font-medium">{r.name}</span>{r.city && <span className="text-sm text-muted">{r.city}</span>}</div>
                <span className="text-xs text-muted">{formatDate(r.createdAt)} · <Link href={`/products/${r.product.slug}`} target="_blank" className="text-plum underline">{r.product.name}</Link></span>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{r.comment}</p>
              <div className="mt-3 flex gap-2">
                {r.approved ? btn(r.id, "hide", "Hide", "btn-outline min-h-9 px-3 text-xs") : btn(r.id, "approve", "Approve", "btn-primary min-h-9 px-3 text-xs")}
                {btn(r.id, "delete", "Delete", "btn min-h-9 border border-danger px-3 text-xs text-danger")}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{pendingOnly ? "No reviews waiting for approval." : "No reviews yet."}</Empty>
      )}
    </>
  );
}
