import Link from "next/link";
import { STATUS_LABELS } from "@/lib/constants";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-semibold text-plum sm:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const tone: Record<string, string> = {
  PENDING: "bg-gold/20 text-[#7a5a28]",
  CONFIRMED: "bg-rose-soft text-plum",
  PROCESSING: "bg-[#e6e0f0] text-[#4b3f6b]",
  SHIPPED: "bg-[#dfe9f2] text-[#2e5170]",
  DELIVERED: "bg-success/15 text-success",
  CANCELLED: "bg-danger/10 text-danger",
  UNPAID: "bg-line text-charcoal",
  AWAITING_VERIFICATION: "bg-gold/20 text-[#7a5a28]",
  PAID: "bg-success/15 text-success",
  REFUNDED: "bg-[#dfe9f2] text-[#2e5170]",
  FAILED: "bg-danger/10 text-danger",
};

export function StatusBadge({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${tone[value] ?? "bg-line"}`}>{STATUS_LABELS[value] ?? value}</span>;
}

export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:tracking-wide [&_th]:text-muted [&_th]:uppercase [&_thead]:border-b [&_thead]:border-line [&_tbody_tr]:border-b [&_tbody_tr]:border-line/60 [&_tbody_tr:last-child]:border-0 [&_tbody_tr:hover]:bg-ivory/60">
        {children}
      </table>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card px-6 py-12 text-center text-muted">{children}</div>;
}

export function AdminPagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-muted">Page {page} of {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link className="btn-outline min-h-9 px-4" href={href(page - 1)}>Previous</Link>}
        {page < pages && <Link className="btn-outline min-h-9 px-4" href={href(page + 1)}>Next</Link>}
      </div>
    </div>
  );
}

export function Card({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-semibold tracking-[0.15em] uppercase">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function qs(base: Record<string, string | undefined>, patch: Record<string, string | number | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v !== undefined && v !== "" && v !== null) p.set(k, String(v));
  return p.size ? `?${p}` : "";
}
