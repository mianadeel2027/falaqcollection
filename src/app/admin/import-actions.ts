"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { storeImageFromUrl } from "@/lib/storage";
import { slugify } from "@/lib/format";
import { syncProductDerived } from "@/lib/catalog";
import catalog from "@/data/import-catalog.json";
import type { CategoryKind } from "@/generated/prisma/client";

export type ImportResult = { sku: string; status: "created" | "skipped" | "error"; message?: string };

type CatalogProduct = (typeof catalog.products)[number];

/** Public origin of this site, so Cloudinary can fetch the bundled /import/* photos. */
async function siteOrigin() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host && !/^(localhost|127\.)/.test(host)) return `${h.get("x-forwarded-proto") ?? "https"}://${host}`;
  return fromEnv && !/\/\/(localhost|127\.)/.test(fromEnv) ? fromEnv : "";
}

async function ensureCategory(slug: string) {
  const c = catalog.categories.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown category ${slug}`);
  return db.category.upsert({
    where: { slug },
    create: {
      name: c.name,
      slug: c.slug,
      kind: c.kind as CategoryKind,
      description: c.description,
      sortOrder: c.sortOrder,
      seoTitle: `${c.name} Online in Pakistan`.slice(0, 70),
      seoDesc: c.description.slice(0, 170),
    },
    update: {},
  });
}

async function uniqueSlug(name: string, sku: string) {
  const base = slugify(name);
  const clash = await db.product.findUnique({ where: { slug: base }, select: { id: true } });
  return clash ? `${base}-${sku.toLowerCase()}` : base;
}

/**
 * Imports one catalog product as a hidden draft (price 0, stock 10 per colour).
 * Safe to run twice: a product whose SKU already exists is skipped.
 */
export async function importCatalogProduct(sku: string): Promise<ImportResult> {
  await requireAdmin();
  const p = catalog.products.find((x) => x.sku === sku) as CatalogProduct | undefined;
  if (!p) return { sku, status: "error", message: "Not in the import list" };
  try {
    if (await db.product.findUnique({ where: { sku }, select: { id: true } })) return { sku, status: "skipped", message: "Already imported" };
    const category = await ensureCategory(p.category);
    const origin = await siteOrigin();
    const urls = await Promise.all(
      p.images.map((file) => storeImageFromUrl(origin, `/import/${file}`, "products")),
    );
    const product = await db.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name: p.name,
          slug: await uniqueSlug(p.name, sku),
          description: p.description,
          categoryId: category.id,
          price: 0,
          finalPrice: 0,
          sku,
          fabric: p.fabric,
          attributes: p.attributes,
          isActive: false,
          seoTitle: p.name.slice(0, 70),
          seoDesc: p.description.split("\n")[0].slice(0, 170),
          images: { create: urls.map((url, i) => ({ url, alt: p.name, sortOrder: i })) },
          variants: { create: p.variants.map((v) => ({ size: v.size, color: v.color, stock: v.stock })) },
        },
      });
      await syncProductDerived(created.id, tx);
      return created;
    });
    if (!category.image && urls[0]) await db.category.update({ where: { id: category.id }, data: { image: urls[0] } });
    return { sku, status: "created", message: product.name };
  } catch (e) {
    return { sku, status: "error", message: (e as Error).message.slice(0, 200) };
  }
}

/** Removes imported products that are still hidden drafts and have no orders. */
export async function removeImportedDrafts(): Promise<{ removed: number }> {
  await requireAdmin();
  const skus = catalog.products.map((p) => p.sku);
  const { count } = await db.product.deleteMany({ where: { sku: { in: skus }, isActive: false, orderItems: { none: {} } } });
  revalidatePath("/", "layout");
  return { removed: count };
}

export async function finishImport() {
  await requireAdmin();
  revalidatePath("/", "layout");
}
