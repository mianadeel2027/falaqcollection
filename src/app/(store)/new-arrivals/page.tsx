import type { Metadata } from "next";
import ListingPage from "@/components/store/ListingPage";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "The latest ladies suits, gents suits, bedding and razai at Falaq Collection, delivered across Pakistan.",
  alternates: { canonical: "/new-arrivals" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <ListingPage title="New Arrivals" intro="Fresh in: the newest pieces across fashion and home." basePath="/new-arrivals" searchParams={await searchParams} preset={{ newOnly: true }} defaultSort="latest" hide={{ newOnly: true }} breadcrumbs={[{ name: "New Arrivals", href: "/new-arrivals" }]} />;
}
