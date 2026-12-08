import Link from "next/link";
import { Suspense } from "react";
import { getFacets, listProducts, parseFilters, SORTS, type ListingFilters, type SortKey } from "@/lib/catalog";
import ProductGrid from "./ProductGrid";
import ListingControls from "./ListingControls";
import Pagination from "./Pagination";
import Breadcrumbs from "./Breadcrumbs";

type SP = Record<string, string | string[] | undefined>;

export default async function ListingPage({
  title,
  intro,
  basePath,
  searchParams,
  preset = {},
  defaultSort = "popular",
  breadcrumbs,
  hide,
}: {
  title: string;
  intro?: string | null;
  basePath: string;
  searchParams: SP;
  preset?: Partial<ListingFilters>;
  defaultSort?: SortKey;
  breadcrumbs: { name: string; href: string }[];
  hide?: { category?: boolean; newOnly?: boolean; bestOnly?: boolean };
}) {
  const f = parseFilters(searchParams, preset);
  if (!searchParams.sort) f.sort = defaultSort;
  const [{ items, total, pages }, facets] = await Promise.all([
    listProducts(f),
    getFacets({ category: preset.category, newOnly: preset.newOnly, bestOnly: preset.bestOnly, saleOnly: preset.saleOnly, q: f.q }),
  ]);

  return (
    <div className="container-x py-8 sm:py-12">
      <Breadcrumbs items={breadcrumbs} />
      <header className="mt-5 mb-8 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold text-plum sm:text-5xl">{title}</h1>
        {intro && <p className="mt-3 leading-relaxed text-muted">{intro}</p>}
      </header>
      <Suspense>
        <ListingControls
          facets={facets}
          hide={hide}
          total={total}
          defaultSort={defaultSort}
          sortOptions={Object.entries(SORTS).map(([key, v]) => ({ key, label: v.label }))}
        >
          {items.length ? (
            <>
              <ProductGrid products={items} priorityCount={4} />
              <Pagination page={f.page} pages={pages} basePath={basePath} searchParams={searchParams} />
            </>
          ) : (
            <div className="card px-6 py-16 text-center">
              <h2 className="font-display text-2xl text-plum">No products match these filters</h2>
              <p className="mt-2 text-muted">Try removing a filter or browse all products.</p>
              <Link href="/shop" className="btn-primary mt-6">Browse all products</Link>
            </div>
          )}
        </ListingControls>
      </Suspense>
    </div>
  );
}
