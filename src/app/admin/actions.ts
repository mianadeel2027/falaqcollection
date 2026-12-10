"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { storeImage } from "@/lib/storage";
import { slugify } from "@/lib/format";
import { syncProductDerived, recomputeRating } from "@/lib/catalog";
import { restockOrder } from "@/lib/orders";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { fieldErrors } from "@/lib/validation";
import { BRAND_THEME, HEX } from "@/lib/theme";
import { SOCIAL_PLATFORMS, MAX_SOCIAL_LINKS, type SocialLink } from "@/lib/social";

export type AdminState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  saved?: { images: { url: string; alt: string | null }[]; variants: { id: string; size: string; color: string; stock: number }[]; at: number };
};

const str = (max = 200) => z.string().trim().max(max);
const optStr = (max = 200) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));
const money = z.coerce.number().int("Use whole rupees").min(0).max(10_000_000);
const optMoney = z
  .union([z.literal(""), z.coerce.number().int().min(0).max(10_000_000)])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));
const bool = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const url = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => v || null)
  .refine((v) => !v || /^https?:\/\//.test(v) || v.startsWith("/"), "Use a full link starting with https://");

async function uploadAll(files: FormDataEntryValue[], folder: string) {
  const out: string[] = [];
  for (const f of files) if (f instanceof File && f.size > 0) out.push(await storeImage(f, folder));
  return out;
}

/* ---------------- Products ---------------- */

const productSchema = z
  .object({
    name: str(120).min(3, "Name is required"),
    slug: z.string().trim().max(90).optional(),
    description: str(5000).min(10, "Add a short description"),
    categoryId: z.string().min(1, "Choose a category"),
    price: money.refine((v) => v > 0, "Price is required"),
    salePrice: optMoney,
    sku: optStr(60),
    fabric: optStr(80),
    stock: z.coerce.number().int().min(0).max(100000).default(0),
    isActive: bool,
    isFeatured: bool,
    isBestSeller: bool,
    seoTitle: optStr(70),
    seoDesc: optStr(170),
  })
  .refine((d) => d.salePrice === null || d.salePrice < d.price, { path: ["salePrice"], message: "Sale price must be lower than the regular price" });

const variantSchema = z.array(
  z.object({ id: z.string().optional(), size: optStr(60), color: optStr(60), stock: z.coerce.number().int().min(0).max(100000) }),
).max(200);
const imagesSchema = z.array(z.object({ url: z.string().min(1).max(500), alt: z.string().max(200).nullish() })).max(12);
const attrsSchema = z.record(z.string().max(40), z.string().max(200));

export async function saveProduct(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "") || null;
  const parsed = productSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };
  const d = parsed.data;
  let variants, images, attributes;
  try {
    variants = variantSchema.parse(JSON.parse(String(fd.get("variants") ?? "[]"))).filter((v) => v.size || v.color);
    images = imagesSchema.parse(JSON.parse(String(fd.get("images") ?? "[]")));
    attributes = attrsSchema.parse(JSON.parse(String(fd.get("attributes") ?? "{}")));
  } catch {
    return { message: "Variants, images or attributes are invalid." };
  }
  const dupes = new Set<string>();
  for (const v of variants) {
    const k = `${v.size ?? ""}|${v.color ?? ""}`;
    if (dupes.has(k)) return { message: `The option ${[v.size, v.color].filter(Boolean).join(" / ")} is listed twice.` };
    dupes.add(k);
  }
  let uploaded: string[] = [];
  try {
    uploaded = await uploadAll(fd.getAll("newImages"), "products");
  } catch (e) {
    return { message: (e as Error).message };
  }
  const allImages = [...images, ...uploaded.map((u) => ({ url: u, alt: d.name }))].slice(0, 12);
  const slug = slugify(d.slug || d.name);
  if (!slug) return { errors: { slug: "Enter a valid URL slug" } };
  const clash = await db.product.findFirst({ where: { slug, NOT: id ? { id } : undefined }, select: { id: true } });
  if (clash) return { errors: { slug: "Another product already uses this URL" } };
  if (d.sku) {
    const skuClash = await db.product.findFirst({ where: { sku: d.sku, NOT: id ? { id } : undefined }, select: { id: true } });
    if (skuClash) return { errors: { sku: "Another product already uses this SKU" } };
  }
  const cleanAttrs = Object.fromEntries(Object.entries(attributes).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
  const data = { ...d, slug, attributes: cleanAttrs, finalPrice: d.salePrice ?? d.price };

  const productId = await db.$transaction(async (tx) => {
    const p = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data });
    await tx.productImage.deleteMany({ where: { productId: p.id } });
    if (allImages.length) await tx.productImage.createMany({ data: allImages.map((im, i) => ({ productId: p.id, url: im.url, alt: im.alt || d.name, sortOrder: i })) });
    const keep = variants.filter((v) => v.id).map((v) => v.id!);
    await tx.productVariant.deleteMany({ where: { productId: p.id, id: { notIn: keep } } });
    for (const v of variants) {
      if (v.id) await tx.productVariant.update({ where: { id: v.id }, data: { size: v.size, color: v.color, stock: v.stock } });
      else await tx.productVariant.create({ data: { productId: p.id, size: v.size, color: v.color, stock: v.stock } });
    }
    await syncProductDerived(p.id, tx);
    return p.id;
  });
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${productId}?saved=1`);
  const fresh = await db.product.findUniqueOrThrow({ where: { id: productId }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: [{ size: "asc" }, { color: "asc" }] } } });
  return {
    ok: true,
    message: "Product saved.",
    saved: {
      images: fresh.images.map((i) => ({ url: i.url, alt: i.alt })),
      variants: fresh.variants.map((v) => ({ id: v.id, size: v.size ?? "", color: v.color ?? "", stock: v.stock })),
      at: Date.now(),
    },
  };
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  await db.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products?deleted=1");
}

export async function quickUpdateProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const field = String(fd.get("field"));
  if (!["isActive", "isFeatured", "isBestSeller"].includes(field)) return;
  const p = await db.product.findUniqueOrThrow({ where: { id }, select: { isActive: true, isFeatured: true, isBestSeller: true } });
  await db.product.update({ where: { id }, data: { [field]: !p[field as keyof typeof p] } });
  revalidatePath("/", "layout");
}

/* ---------------- Categories ---------------- */

const categorySchema = z.object({
  name: str(80).min(2, "Name is required"),
  slug: z.string().trim().max(80).optional(),
  kind: z.enum(["LADIES", "GENTS", "BEDDING", "RAZAI", "BED_COVER", "HOME"]),
  description: optStr(400),
  seoTitle: optStr(70),
  seoDesc: optStr(170),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: bool,
  showOnHome: bool,
});

export async function saveCategory(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "") || null;
  const parsed = categorySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const slug = slugify(parsed.data.slug || parsed.data.name);
  const clash = await db.category.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) return { errors: { slug: "Another category already uses this URL" } };
  let image: string | undefined;
  try {
    image = (await uploadAll(fd.getAll("image"), "categories"))[0];
  } catch (e) {
    return { message: (e as Error).message };
  }
  const data = { ...parsed.data, slug, ...(image ? { image } : {}) };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Category saved." };
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const count = await db.product.count({ where: { categoryId: id } });
  if (count) redirect(`/admin/categories?error=${encodeURIComponent("Move or delete this category's products first.")}`);
  await db.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/categories");
}

/* ---------------- Orders ---------------- */

export async function updateOrder(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const admin = await requireAdmin();
  const parsed = z
    .object({
      id: z.string().min(1),
      status: z.enum(ORDER_STATUSES),
      paymentStatus: z.enum(PAYMENT_STATUSES),
      paymentRef: optStr(80),
      note: optStr(300),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { message: "Invalid update." };
  const { id, status, paymentStatus, paymentRef, note } = parsed.data;
  const order = await db.order.findUniqueOrThrow({ where: { id } });
  if (order.status === "CANCELLED" && status !== "CANCELLED") return { message: "A cancelled order can't be reopened. Ask the customer to place a new order." };
  if (status === "CANCELLED" && order.status !== "CANCELLED") await restockOrder(id);
  await db.order.update({
    where: { id },
    data: {
      status,
      paymentStatus,
      paymentRef,
      ...(status !== order.status || note ? { history: { create: { status, note: note ?? (status !== order.status ? `Status changed to ${status.toLowerCase()}` : null), by: admin.email } } } : {}),
    },
  });
  revalidatePath(`/admin/orders/${id}`);
  return { ok: true, message: status === "CANCELLED" && order.status !== "CANCELLED" ? "Order cancelled and stock returned." : "Order updated." };
}

/* ---------------- Reviews ---------------- */

export async function moderateReview(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const op = String(fd.get("op"));
  const r = await db.review.findUniqueOrThrow({ where: { id } });
  if (op === "approve") await db.review.update({ where: { id }, data: { approved: true } });
  else if (op === "hide") await db.review.update({ where: { id }, data: { approved: false } });
  else if (op === "delete") await db.review.delete({ where: { id } });
  await recomputeRating(r.productId);
  revalidatePath("/admin/reviews");
}

/* ---------------- Banners & Instagram ---------------- */

const bannerSchema = z.object({
  id: z.string().optional().transform((v) => v || null),
  placement: z.enum(["HERO", "PROMO"]).default("HERO"),
  title: str(120).min(2, "Write a headline"),
  subtitle: optStr(300),
  ctaLabel: optStr(40),
  ctaHref: url,
  cta2Label: optStr(40),
  cta2Href: url,
  sortOrder: z.coerce.number().int().min(0).max(99).default(0),
  isActive: bool,
});

/** Creates (no id) or updates a hero slide / promo banner. */
export async function saveBanner(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = bannerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  let image: string | undefined;
  try {
    image = (await uploadAll(fd.getAll("image"), "banners"))[0];
  } catch (e) {
    return { message: (e as Error).message };
  }
  const { id, placement, ...data } = parsed.data;
  if (id) await db.banner.update({ where: { id }, data: { ...data, ...(image ? { image } : {}) } });
  else await db.banner.create({ data: { ...data, placement, ...(image ? { image } : {}) } });
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Saved." : "Added." };
}

export async function deleteBanner(fd: FormData) {
  await requireAdmin();
  await db.banner.delete({ where: { id: String(fd.get("id")) } });
  revalidatePath("/", "layout");
}

const hex = z.string().trim().regex(HEX, "Pick a colour");
const homeSchema = z.object({
  themePrimary: hex,
  themeAccent: hex,
  themeBackground: hex,
  themeText: hex,
  homeFeaturedOn: bool,
  homeFeaturedTitle: str(60).min(2, "Write a title"),
  homeSaleOn: bool,
  homeSaleTitle: str(60).min(2, "Write a title"),
  homeNewOn: bool,
  homeNewTitle: str(60).min(2, "Write a title"),
  homeSectionCount: z.coerce.number().int().min(4).max(16),
});

/** Homepage look: logo, theme colours and product sections. */
export async function saveHomeSettings(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const resetTheme = fd.get("resetTheme") === "on";
  const parsed = homeSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };
  let logoUrl: string | undefined;
  try {
    logoUrl = (await uploadAll(fd.getAll("logo"), "brand"))[0];
  } catch (e) {
    return { message: (e as Error).message };
  }
  const removeLogo = fd.get("removeLogo") === "on";
  const data = { ...parsed.data, ...(resetTheme ? BRAND_THEME : {}), ...(logoUrl ? { logoUrl } : removeLogo ? { logoUrl: null } : {}) };
  await db.setting.update({ where: { id: "store" }, data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Homepage settings saved." };
}

/** Which categories appear as tiles on the homepage. */
export async function saveHomeCategories(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const on = new Set(fd.getAll("show").map(String));
  const all = await db.category.findMany({ select: { id: true } });
  await db.$transaction(all.map((c) => db.category.update({ where: { id: c.id }, data: { showOnHome: on.has(c.id) } })));
  revalidatePath("/", "layout");
  return { ok: true, message: "Homepage categories saved." };
}

export async function addInstagramPost(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const link = url.safeParse(fd.get("link") ?? "");
  if (!link.success) return { message: "Enter a valid post link." };
  let image: string | undefined;
  try {
    image = (await uploadAll(fd.getAll("image"), "instagram"))[0];
  } catch (e) {
    return { message: (e as Error).message };
  }
  if (!image) return { message: "Choose an image." };
  const count = await db.instagramPost.count();
  await db.instagramPost.create({ data: { image, link: link.data, alt: "Falaq Collection on Instagram", sortOrder: count + 1 } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Image added." };
}

export async function deleteInstagramPost(fd: FormData) {
  await requireAdmin();
  await db.instagramPost.delete({ where: { id: String(fd.get("id")) } });
  revalidatePath("/", "layout");
}

/* ---------------- Testimonials ---------------- */

const testimonialSchema = z.object({
  name: str(60).min(2, "Name is required"),
  city: optStr(60),
  rating: z.coerce.number().int().min(1).max(5),
  text: str(500).min(10, "Write the testimonial"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: bool,
});

export async function saveTestimonial(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "") || null;
  const parsed = testimonialSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  if (id) await db.testimonial.update({ where: { id }, data: parsed.data });
  else await db.testimonial.create({ data: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true, message: "Testimonial saved." };
}

export async function deleteTestimonial(fd: FormData) {
  await requireAdmin();
  await db.testimonial.delete({ where: { id: String(fd.get("id")) } });
  revalidatePath("/", "layout");
}

/* ---------------- Settings ---------------- */

const settingsSchema = z.object({
  storeName: str(60).min(2),
  tagline: str(80),
  announcements: z.string().max(1000).transform((v) => v.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 6)),
  phone: optStr(30),
  email: z.string().trim().max(120).optional().transform((v) => v || null).refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email"),
  address: optStr(300),
  whatsappNumber: z
    .string()
    .trim()
    .max(20)
    .optional()
    .transform((v) => v || null)
    .refine((v) => !v || /^\+?\d[\d\s-]{9,18}$/.test(v), "Enter the full WhatsApp number, e.g. 0300 1234567 or +92 300 1234567"),
  whatsappGreeting: optStr(300),
  socialLinks: z
    .string()
    .optional()
    .transform((v, ctx) => {
      try {
        return v ? (JSON.parse(v) as unknown) : [];
      } catch {
        ctx.addIssue({ code: "custom", message: "Could not read the social links" });
        return z.NEVER;
      }
    })
    .pipe(
      z
        .array(
          z.object({
            platform: z.enum(SOCIAL_PLATFORMS.map((p) => p.id) as [SocialLink["platform"], ...SocialLink["platform"][]]),
            url: z.string().trim().max(500),
          }),
        )
        .transform((rows) => rows.filter((r) => r.url !== ""))
        .refine((rows) => rows.every((r) => /^https?:\/\/[^\s]+\.[^\s]+/.test(r.url)), "Each social link must be a full link starting with https://")
        .refine((rows) => rows.length <= MAX_SOCIAL_LINKS, `Up to ${MAX_SOCIAL_LINKS} social links`),
    ),
  deliveryFee: money,
  freeDeliveryThreshold: optMoney,
  deliveryInfo: str(300),
  returnInfo: str(300),
  codEnabled: bool,
  bankEnabled: bool,
  bankName: optStr(80),
  bankAccountTitle: optStr(80),
  bankAccountNumber: optStr(40),
  bankIban: optStr(40),
  easypaisaEnabled: bool,
  easypaisaTitle: optStr(80),
  easypaisaNumber: optStr(20),
  jazzcashEnabled: bool,
  jazzcashTitle: optStr(80),
  jazzcashNumber: optStr(20),
  aboutText: str(5000),
  shippingPolicy: str(10000),
  returnPolicy: str(10000),
  privacyPolicy: str(10000),
  termsText: str(10000),
  gaMeasurementId: optStr(30).refine((v) => !v || /^G-[A-Z0-9]{4,20}$/.test(v), "Format: G-XXXXXXX"),
  gscVerification: optStr(100),
  bingVerification: optStr(100),
  facebookDomainVerification: optStr(100),
  pinterestVerification: optStr(100),
  metaPixelId: optStr(20).refine((v) => !v || /^\d{6,20}$/.test(v), "Digits only"),
});

export async function saveSettings(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };
  const d = parsed.data;
  if (d.bankEnabled && (!d.bankName || !d.bankAccountTitle || !(d.bankAccountNumber || d.bankIban))) return { errors: { bankName: "Bank name, account title and account number or IBAN are required to enable bank transfer" } };
  if (d.easypaisaEnabled && (!d.easypaisaNumber || !d.easypaisaTitle)) return { errors: { easypaisaNumber: "Account title and number are required to enable Easypaisa" } };
  if (d.jazzcashEnabled && (!d.jazzcashNumber || !d.jazzcashTitle)) return { errors: { jazzcashNumber: "Account title and number are required to enable JazzCash" } };
  let logoUrl: string | undefined;
  try {
    logoUrl = (await uploadAll(fd.getAll("logo"), "brand"))[0];
  } catch (e) {
    return { message: (e as Error).message };
  }
  const removeLogo = fd.get("removeLogo") === "on";
  // Keep the older single-platform columns in sync for code that still reads them.
  const first = (platform: SocialLink["platform"]) => d.socialLinks.find((l) => l.platform === platform)?.url ?? null;
  const legacySocial = { instagramUrl: first("instagram"), facebookUrl: first("facebook"), tiktokUrl: first("tiktok"), youtubeUrl: first("youtube") };
  await db.setting.update({ where: { id: "store" }, data: { ...d, ...legacySocial, ...(logoUrl ? { logoUrl } : removeLogo ? { logoUrl: null } : {}) } });
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}
