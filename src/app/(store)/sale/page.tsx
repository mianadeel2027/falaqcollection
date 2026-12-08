import type { Metadata } from "next";
import ListingPage from "@/components/store/ListingPage";

export const metadata: Metadata = {
  title: "Sale: Discounts on Suits, Bedsheets & Razai",
  description: "Shop discounted ladies suits, gents suits, bedsheets, razai and bed covers online in Pakistan at Falaq Collection.",
  alternates: { canonical: "/sale" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage title="Sale" intro="Seasonal savings on pieces we love. While stocks last." basePath="/sale" searchParams={await searchParams} preset={{ saleOnly: true }} breadcrumbs={[{ name: "Sale", href: "/sale" }]} />;
}
