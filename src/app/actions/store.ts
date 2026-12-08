"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkoutSchema, cartLineSchema, fieldErrors, newsletterSchema, reviewSchema } from "@/lib/validation";
import { OrderError, placeOrder, priceCart } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { sendOrderNotifications } from "@/lib/notify";
import { siteUrl } from "@/lib/settings";
import { normalizePkMobile } from "@/lib/format";

async function clientIp() {
  const h = await headers();
  return h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
}

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> };

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(`nl:${await clientIp()}`, 5, 60_000)) return { message: "Too many attempts. Please try again in a minute." };
  const parsed = newsletterSchema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await db.newsletterSubscriber.upsert({ where: { email: parsed.data.email }, create: { email: parsed.data.email }, update: {} });
  return { ok: true, message: "Thank you for subscribing. Look out for new arrivals and offers in your inbox." };
}

export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(`rv:${await clientIp()}`, 3, 10 * 60_000)) return { message: "You've sent several reviews. Please try again later." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const exists = await db.product.findUnique({ where: { id: parsed.data.productId }, select: { id: true } });
  if (!exists) return { message: "Product not found." };
  await db.review.create({ data: { ...parsed.data, approved: false } });
  return { ok: true, message: "Thank you! Your review will appear once our team has checked it." };
}

const cartSchema = z.array(cartLineSchema).max(30);

export async function getCartDetails(items: unknown) {
  const parsed = cartSchema.safeParse(items);
  if (!parsed.success) return { lines: [], subtotal: 0, deliveryFee: 0, total: 0, freeDeliveryThreshold: null };
  return priceCart(parsed.data);
}

export async function placeOrderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(`order:${await clientIp()}`, 8, 10 * 60_000)) return { message: "Too many orders from this connection. Please wait a few minutes or contact us on WhatsApp." };
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { message: "Your cart could not be read. Please refresh and try again." };
  }
  const raw = Object.fromEntries([...formData.entries()].filter(([k]) => k !== "items" && !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const parsed = checkoutSchema.safeParse({ ...raw, items });
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please check the highlighted fields." };

  let order;
  try {
    order = await placeOrder(parsed.data);
  } catch (err) {
    if (err instanceof OrderError) return { message: err.message };
    console.error("placeOrder failed", err);
    return { message: "Something went wrong while placing your order. Please try again or contact us on WhatsApp." };
  }
  const link = `${siteUrl()}/order/${order.orderNumber}?key=${order.accessKey}`;
  await sendOrderNotifications(order, link);
  redirect(`/order/${order.orderNumber}?key=${order.accessKey}&placed=1`);
}

export async function trackOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(`track:${await clientIp()}`, 10, 60_000)) return { message: "Too many attempts. Please wait a minute." };
  const number = String(formData.get("orderNumber") ?? "").trim().toUpperCase();
  const phone = normalizePkMobile(String(formData.get("phone") ?? ""));
  if (!number || !phone) return { message: "Enter your order number and the mobile number used at checkout." };
  const order = await db.order.findUnique({ where: { orderNumber: number }, select: { orderNumber: true, accessKey: true, phone: true } });
  if (!order || order.phone !== phone) return { message: "We couldn't find an order with those details." };
  redirect(`/order/${order.orderNumber}?key=${order.accessKey}`);
}

export async function getWishlistProducts(ids: unknown) {
  const parsed = z.array(z.string().max(40)).max(100).safeParse(ids);
  if (!parsed.success || !parsed.data.length) return [];
  const { productCardSelect } = await import("@/lib/catalog");
  return db.product.findMany({ where: { id: { in: parsed.data }, isActive: true }, select: productCardSelect });
}
