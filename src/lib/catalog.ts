import "server-only";
import { cache } from "react";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { PAGE_SIZE } from "./constants";

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  salePrice: true,
  finalPrice: true,
  stock: true,
  rating: true,
  reviewCount: true,
  isBestSeller: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 2 },
  variants: { select: { id: true, size: true, color: true, stock: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export const SORTS = {
  popular: { label: "Popularity", orderBy: [{ soldCount: "desc" }, { rating: "desc" }] },
  latest: { label: "Latest", orderBy: [{ createdAt: "desc" }] },
  price_asc: { label: "Price: Low to High", orderBy: [{ finalPrice: "asc" }] },
  price_desc: { label: "Price: High to Low", orderBy: [{ finalPrice: "desc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.ProductOrderByWithRelationInput[] }>;
export type SortKey = keyof typeof SORTS;

import { NEW_ARRIVAL_DAYS } from "./format";
export { NEW_ARRIVAL_DAYS };
export const newArrivalSince = () => new Date(Date.now() - NEW_ARRIVAL_DAYS * 86400000);

export type ListingFilters = {
  category?: string[];
  q?: string;
  min?: number;
  max?: number;
  size?: string[];
  color?: string[];
  fabric?: string[];
  inStock?: boolean;
  newOnly?: boolean;
  bestOnly?: boolean;
  saleOnly?: boolean;
  sort: SortKey;
  page: number;
};

type SP = Record<string, string | string[] | undefined>;
const arr = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean).slice(0, 20);
const num = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
};

export function parseFilters(sp: SP, preset: Partial<ListingFilters> = {}): ListingFilters {
  const sortRaw = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) as SortKey | undefined;
  const qRaw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  return {
    category: arr(sp.category),
    q: qRaw?.trim().slice(0, 80) || undefined,
    min: num(sp.min),
    max: num(sp.max),
    size: arr(sp.size),
    color: arr(sp.color),
    fabric: arr(sp.fabric),
    inStock: sp.stock === "1",
    newOnly: sp.new === "1",
    bestOnly: sp.best === "1",
    saleOnly: sp.sale === "1",
    sort: sortRaw && sortRaw in SORTS ? sortRaw : "popular",
    page: Math.max(1, num(sp.page) ?? 1),
    ...preset,
  };
}

function whereFor(f: ListingFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ isActive: true, category: { isActive: true } }];
  if (f.category?.length) and.push({ category: { slug: { in: f.category } } });
  if (f.q) {
    and.push({
      OR: [
        { name: { contains: f.q, mode: "insensitive" } },
        { description: { contains: f.q, mode: "insensitive" } },
        { fabric: { contains: f.q, mode: "insensitive" } },
        { category: { name: { contains: f.q, mode: "insensitive" } } },
      ],
    });
  }
  if (f.min !== undefined || f.max !== undefined) and.push({ finalPrice: { gte: f.min, lte: f.max } });
  if (f.size?.length) and.push({ variants: { some: { size: { in: f.size } } } });
  if (f.color?.length) and.push({ variants: { some: { color: { in: f.color } } } });
  if (f.fabric?.length) and.push({ fabric: { in: f.fabric } });
  if (f.inStock) and.push({ stock: { gt: 0 } });
  if (f.newOnly) and.push({ createdAt: { gte: new Date(Date.now() - NEW_ARRIVAL_DAYS * 86400000) } });
  if (f.bestOnly) and.push({ isBestSeller: true });
  if (f.saleOnly) and.push({ salePrice: { not: null } }, { finalPrice: { lt: db.product.fields.price } });
  return { AND: and };
}

export async function listProducts(f: ListingFilters) {
  const where = whereFor(f);
  const [total, items] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      select: productCardSelect,
      orderBy: [...SORTS[f.sort].orderBy, { id: "asc" }],
      skip: (f.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  return { total, items, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** Filter options available within the current base scope (category / preset), ignoring other filters. */
export async function getFacets(base: Pick<ListingFilters, "category" | "newOnly" | "bestOnly" | "saleOnly" | "q">) {
  const where = whereFor({ ...base, sort: "popular", page: 1 });
  const [variants, fabrics, categories, range] = await Promise.all([
    db.productVariant.findMany({ where: { product: where }, select: { size: true, color: true }, distinct: ["size", "color"] }),
    db.product.findMany({ where: { ...where, fabric: { not: null } }, select: { fabric: true }, distinct: ["fabric"] }),
    db.category.findMany({ where: { isActive: true }, select: { name: true, slug: true }, orderBy: { sortOrder: "asc" } }),
    db.product.aggregate({ where, _min: { finalPrice: true }, _max: { finalPrice: true } }),
  ]);
  const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => Boolean(x)))].sort();
  return {
    sizes: uniq(variants.map((v) => v.size)),
    colors: uniq(variants.map((v) => v.color)),
    fabrics: uniq(fabrics.map((p) => p.fabric)),
    categories,
    minPrice: range._min.finalPrice ?? 0,
    maxPrice: range._max.finalPrice ?? 0,
  };
}

export const getNavCategories = cache(() =>
  db.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true, kind: true, image: true, description: true, showOnHome: true } }),
);

export const getProductBySlug = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: [{ size: "asc" }, { color: "asc" }] },
      reviews: { where: { approved: true }, orderBy: { createdAt: "desc" }, take: 20 },
    },
  }),
);

export async function productsFor(where: Prisma.ProductWhereInput, take = 8, orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ createdAt: "desc" }]) {
  return db.product.findMany({
    where: { AND: [{ isActive: true, category: { isActive: true } }, where] },
    select: productCardSelect,
    orderBy,
    take,
  });
}


/** Recompute a product's total stock and final price after any change. */
export async function syncProductDerived(productId: string, tx: Prisma.TransactionClient | typeof db = db) {
  const p = await tx.product.findUniqueOrThrow({ where: { id: productId }, select: { price: true, salePrice: true, stock: true, variants: { select: { stock: true } } } });
  const finalPrice = p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
  const stock = p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock;
  await tx.product.update({ where: { id: productId }, data: { finalPrice, stock } });
}

export async function recomputeRating(productId: string) {
  const agg = await db.review.aggregate({ where: { productId, approved: true }, _avg: { rating: true }, _count: true });
  await db.product.update({ where: { id: productId }, data: { rating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count } });
}
