import type { Metadata } from "next";
import ListingPage from "@/components/store/ListingPage";

export const metadata: Metadata = {
  title: "Shop All: Suits, Bedding & Home Textiles Online in Pakistan",
  description: "Browse every Falaq Collection product: ladies and gents suits, bedsheets, razai, comforters and bed covers with delivery across Pakistan.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage title="Shop All" basePath="/shop" searchParams={await searchParams} breadcrumbs={[{ name: "Shop All", href: "/shop" }]} />;
}
