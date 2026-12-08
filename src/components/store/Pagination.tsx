import Link from "next/link";
import { ChevronLeft, ChevronRight } from "@/components/ui/icons";

export default function Pagination({ page, pages, basePath, searchParams }: { page: number; pages: number; basePath: string; searchParams: Record<string, string | string[] | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (k === "page" || v === undefined) continue;
      for (const x of Array.isArray(v) ? v : [v]) params.append(k, x);
    }
    if (p > 1) params.set("page", String(p));
    return `${basePath}${params.size ? `?${params}` : ""}`;
  };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  const cell = "grid size-11 place-items-center rounded-sm border text-sm";
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? <Link href={href(page - 1)} className={`${cell} border-line bg-white hover:border-plum`} aria-label="Previous page" rel="prev"><ChevronLeft className="size-4" /></Link> : <span className={`${cell} border-line text-muted/40`} aria-hidden="true"><ChevronLeft className="size-4" /></span>}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          {n === page ? <span className={`${cell} border-plum bg-plum text-ivory`} aria-current="page">{n}</span> : <Link href={href(n)} className={`${cell} border-line bg-white hover:border-plum`}>{n}</Link>}
        </span>
      ))}
      {page < pages ? <Link href={href(page + 1)} className={`${cell} border-line bg-white hover:border-plum`} aria-label="Next page" rel="next"><ChevronRight className="size-4" /></Link> : <span className={`${cell} border-line text-muted/40`} aria-hidden="true"><ChevronRight className="size-4" /></span>}
    </nav>
  );
}
