import type { Metadata } from "next";
import ListingPage from "@/components/store/ListingPage";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  return (
    <>
      <div className="container-x pt-8">
        <form action="/search" role="search" className="flex max-w-xl gap-2">
          <label htmlFor="search-page-q" className="sr-only">Search products</label>
          <input id="search-page-q" name="q" type="search" defaultValue={q} placeholder="Search suits, bedsheets, razai…" className="input" />
          <button className="btn-primary">Search</button>
        </form>
      </div>
      <ListingPage title={q ? `Results for “${q}”` : "Search our collection"} basePath="/search" searchParams={sp} breadcrumbs={[{ name: "Search", href: "/search" }]} />
    </>
  );
}
