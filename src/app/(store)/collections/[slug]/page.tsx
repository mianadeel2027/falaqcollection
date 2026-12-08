import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ListingPage from "@/components/store/ListingPage";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function getCategory(slug: string) {
  return db.category.findFirst({ where: { slug, isActive: true } });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  if (!c) return {};
  return {
    title: c.seoTitle ?? `${c.name} Online in Pakistan`,
    description: c.seoDesc ?? c.description ?? undefined,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { title: c.seoTitle ?? c.name, description: c.seoDesc ?? c.description ?? undefined, url: `/collections/${c.slug}`, images: c.image && !c.image.endsWith(".svg") ? [c.image] : ["/brand/og-default.png"] },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  return (
    <ListingPage
      title={c.name}
      intro={c.description}
      basePath={`/collections/${c.slug}`}
      searchParams={await searchParams}
      preset={{ category: [c.slug] }}
      hide={{ category: true }}
      breadcrumbs={[{ name: c.name, href: `/collections/${c.slug}` }]}
    />
  );
}
