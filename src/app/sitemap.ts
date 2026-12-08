import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.product.findMany({ where: { isActive: true, category: { isActive: true } }, select: { slug: true, updatedAt: true, images: { select: { url: true }, take: 1, orderBy: { sortOrder: "asc" } } } }),
  ]);
  const abs = (u: string) => (u.startsWith("http") ? u : `${base}${u}`);
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    ...["/shop", "/new-arrivals", "/sale", "/best-sellers"].map((p) => ({ url: `${base}${p}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...categories.map((c) => ({ url: `${base}/collections/${c.slug}`, lastModified: c.updatedAt, changeFrequency: "daily" as const, priority: 0.9 })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7, images: p.images.map((i) => abs(i.url)) })),
    ...["about", "contact", "shipping-policy", "return-policy", "privacy-policy", "terms"].map((p) => ({ url: `${base}/pages/${p}`, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
