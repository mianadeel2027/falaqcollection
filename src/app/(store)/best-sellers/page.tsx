import type { Metadata } from "next";
import ListingPage from "@/components/store/ListingPage";

export const metadata: Metadata = {
  title: "Best Sellers",
  description: "Customer favourites at Falaq Collection: our most-loved suits, bedsheets and razai.",
  alternates: { canonical: "/best-sellers" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage title="Best Sellers" intro="The pieces our customers come back for." basePath="/best-sellers" searchParams={await searchParams} preset={{ bestOnly: true }} hide={{ bestOnly: true }} breadcrumbs={[{ name: "Best Sellers", href: "/best-sellers" }]} />;
}
