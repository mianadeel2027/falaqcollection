"use client";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "@/components/ui/icons";

type Facets = { sizes: string[]; colors: string[]; fabrics: string[]; categories: { name: string; slug: string }[]; minPrice: number; maxPrice: number };
type Props = { children: React.ReactNode; facets: Facets; hide?: { category?: boolean; newOnly?: boolean; bestOnly?: boolean }; sortOptions: { key: string; label: string }[]; defaultSort: string; total: number };

export default function ListingControls({ children, facets, hide = {}, sortOptions, defaultSort, total }: Props) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const selected = (k: string) => sp.getAll(k).flatMap((v) => v.split(","));
  const activeCount = ["size", "color", "fabric", "category"].reduce((n, k) => n + selected(k).length, 0) + ["stock", "new", "best"].filter((k) => sp.get(k) === "1").length + (sp.get("min") || sp.get("max") ? 1 : 0);

  function apply(form: HTMLFormElement) {
    const fd = new FormData(form);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (String(v).trim()) params.append(k, String(v));
    const q = sp.get("q");
    if (q) params.set("q", q);
    const sort = sp.get("sort");
    if (sort) params.set("sort", sort);
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
    setOpen(false);
  }

  function setSort(value: string) {
    const params = new URLSearchParams(sp.toString());
    params.delete("page");
    if (value === defaultSort) params.delete("sort");
    else params.set("sort", value);
    router.push(`${pathname}${params.size ? `?${params}` : ""}`, { scroll: false });
  }

  const group = (title: string, name: string, values: { value: string; label: string }[]) =>
    values.length > 0 && (
      <fieldset className="border-b border-line py-5">
        <legend className="mb-3 text-xs font-semibold tracking-[0.2em] uppercase">{title}</legend>
        <div className="flex flex-wrap gap-2">
          {values.map((v) => (
            <label key={v.value} className="chip cursor-pointer has-[:checked]:border-plum has-[:checked]:bg-plum has-[:checked]:text-ivory">
              <input type="checkbox" name={name} value={v.value} defaultChecked={selected(name).includes(v.value)} className="sr-only" onChange={(e) => window.matchMedia("(min-width: 1024px)").matches && apply(e.currentTarget.form!)} />
              {v.label}
            </label>
          ))}
        </div>
      </fieldset>
    );

  const toggle = (name: string, label: string) => (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" name={name} value="1" defaultChecked={sp.get(name) === "1"} className="size-4 accent-plum" onChange={(e) => window.matchMedia("(min-width: 1024px)").matches && apply(e.currentTarget.form!)} />
      {label}
    </label>
  );

  const filters = (
    <form
      key={sp.toString()}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      aria-label="Product filters"
    >
      {!hide.category && group("Category", "category", facets.categories.map((c) => ({ value: c.slug, label: c.name })))}
      <fieldset className="border-b border-line py-5">
        <legend className="mb-3 text-xs font-semibold tracking-[0.2em] uppercase">Price range (Rs.)</legend>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="f-min">Minimum price</label>
          <input id="f-min" name="min" type="number" inputMode="numeric" min={0} placeholder={String(facets.minPrice)} defaultValue={sp.get("min") ?? ""} className="input" />
          <span className="text-muted">–</span>
          <label className="sr-only" htmlFor="f-max">Maximum price</label>
          <input id="f-max" name="max" type="number" inputMode="numeric" min={0} placeholder={String(facets.maxPrice)} defaultValue={sp.get("max") ?? ""} className="input" />
        </div>
        <button type="submit" className="mt-3 hidden text-sm font-medium text-plum underline underline-offset-4 lg:inline">Apply price</button>
      </fieldset>
      {group("Size", "size", facets.sizes.map((v) => ({ value: v, label: v })))}
      {group("Colour", "color", facets.colors.map((v) => ({ value: v, label: v })))}
      {group("Fabric", "fabric", facets.fabrics.map((v) => ({ value: v, label: v })))}
      <fieldset className="py-5">
        <legend className="mb-2 text-xs font-semibold tracking-[0.2em] uppercase">Show</legend>
        {toggle("stock", "In stock only")}
        {!hide.newOnly && toggle("new", "New arrivals")}
        {!hide.bestOnly && toggle("best", "Best sellers")}
      </fieldset>
      <div className="sticky bottom-0 flex gap-2 border-t border-line bg-ivory py-4 lg:hidden">
        <button type="button" className="btn-outline flex-1" onClick={() => { router.push(pathname + (sp.get("q") ? `?q=${encodeURIComponent(sp.get("q")!)}` : "")); setOpen(false); }}>Clear all</button>
        <button type="submit" className="btn-primary flex-1">Show results</button>
      </div>
    </form>
  );

  return (
    <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">
      <aside className="hidden lg:block">
        <div className="flex items-center justify-between border-y border-line py-3">
          <h2 className="text-sm font-semibold tracking-[0.2em] uppercase">Filters</h2>
          {activeCount > 0 && <button type="button" className="text-sm text-plum underline underline-offset-4" onClick={() => router.push(pathname + (sp.get("q") ? `?q=${encodeURIComponent(sp.get("q")!)}` : ""))}>Clear all</button>}
        </div>
        {!open && filters}
      </aside>

      <div>
        <div className="mb-6 flex items-center justify-between gap-3 border-y border-line py-3">
          <button type="button" onClick={() => setOpen(true)} className="btn min-h-10 border border-line bg-white px-4 lg:hidden" aria-expanded={open}>
            <SlidersHorizontal className="size-4" /> Filters{activeCount ? ` (${activeCount})` : ""}
          </button>
          <p className="hidden text-sm text-muted lg:block" aria-live="polite">{total} {total === 1 ? "product" : "products"}</p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="hidden text-sm text-muted sm:block">Sort by</label>
            <select id="sort" className="input min-h-10 w-auto py-0 pr-8 text-sm" value={sp.get("sort") ?? defaultSort} onChange={(e) => setSort(e.target.value)}>
              {sortOptions.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>
          </div>
        </div>
        {children}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" className="absolute inset-0 bg-charcoal/40" aria-label="Close filters" onClick={() => setOpen(false)} />
          <div className="animate-fade-in absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-ivory px-5">
            <div className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-ivory">
              <h2 className="font-display text-2xl font-semibold text-plum">Filters</h2>
              <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center" aria-label="Close filters"><X className="size-6" /></button>
            </div>
            {filters}
          </div>
        </div>
      )}
    </div>
  );
}
