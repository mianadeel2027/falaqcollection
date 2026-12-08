import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import type { CheckoutInput, CartLineInput } from "./validation";
import { activePaymentOptions, deliveryFeeFor, getSettings } from "./settings";
import { effectivePrice } from "./format";

export class OrderError extends Error {}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newOrderNumber(): string {
  const now = new Date(Date.now() + 5 * 3600 * 1000); // Pakistan time
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  const bytes = randomBytes(5);
  const rand = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `FC-${date}-${rand}`;
}

export type PricedLine = {
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  image: string | null;
  size: string | null;
  color: string | null;
  unitPrice: number;
  regularPrice: number;
  quantity: number;
  lineTotal: number;
  available: number;
  problem?: string;
};

/** Prices a cart from the database. Never trust prices sent by the browser. */
export async function priceCart(lines: CartLineInput[]) {
  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await db.product.findMany({
    where: { id: { in: ids } },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: true, category: { select: { isActive: true } } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const p = byId.get(line.productId);
    if (!p || !p.isActive || !p.category.isActive) continue;
    const variant = line.variantId ? p.variants.find((v) => v.id === line.variantId) : null;
    if (p.variants.length && !variant) continue;
    const available = variant ? variant.stock : p.stock;
    const unitPrice = effectivePrice(p);
    const quantity = line.quantity;
    priced.push({
      productId: p.id,
      variantId: variant?.id ?? null,
      name: p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      size: variant?.size ?? null,
      color: variant?.color ?? null,
      unitPrice,
      regularPrice: p.price,
      quantity,
      lineTotal: unitPrice * quantity,
      available,
      problem: available <= 0 ? "Out of stock" : line.quantity > available ? `Only ${available} left` : undefined,
    });
  }
  const settings = await getSettings();
  const subtotal = priced.reduce((s, l) => s + l.lineTotal, 0);
  const deliveryFee = deliveryFeeFor(subtotal, settings);
  return { lines: priced, subtotal, deliveryFee, total: subtotal + deliveryFee, freeDeliveryThreshold: settings.freeDeliveryThreshold };
}

export async function placeOrder(input: CheckoutInput) {
  const settings = await getSettings();
  const allowed = activePaymentOptions(settings).map((o) => o.method);
  if (!allowed.includes(input.paymentMethod)) throw new OrderError("That payment method is not available. Please choose another.");

  // Merge duplicate lines so stock checks are correct.
  const merged = new Map<string, CartLineInput>();
  for (const l of input.items) {
    const key = `${l.productId}:${l.variantId ?? ""}`;
    const prev = merged.get(key);
    merged.set(key, { ...l, quantity: (prev?.quantity ?? 0) + l.quantity });
  }
  const cart = await priceCart([...merged.values()]);
  if (cart.lines.length !== merged.size) throw new OrderError("Some items in your cart are no longer available. Please review your cart.");
  const bad = cart.lines.find((l) => l.problem);
  if (bad) throw new OrderError(`${bad.name}${bad.size ? ` (${bad.size})` : ""}: ${bad.problem}. Please update your cart.`);

  const paymentStatus = input.paymentMethod === "COD" ? "UNPAID" : input.paymentRef ? "AWAITING_VERIFICATION" : "UNPAID";

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderNumber = newOrderNumber();
    try {
      return await db.$transaction(async (tx) => {
        for (const l of cart.lines) {
          if (l.variantId) {
            const r = await tx.productVariant.updateMany({ where: { id: l.variantId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } });
            if (r.count !== 1) throw new OrderError(`${l.name} just sold out in that option. Please update your cart.`);
            await tx.product.update({ where: { id: l.productId }, data: { stock: { decrement: l.quantity }, soldCount: { increment: l.quantity } } });
          } else {
            const r = await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity }, soldCount: { increment: l.quantity } } });
            if (r.count !== 1) throw new OrderError(`${l.name} just sold out. Please update your cart.`);
          }
        }
        const customer = await tx.customer.upsert({
          where: { phone: input.phone },
          create: { name: input.fullName, phone: input.phone, whatsapp: input.whatsapp, email: input.email, city: input.city },
          update: { name: input.fullName, whatsapp: input.whatsapp ?? undefined, email: input.email ?? undefined, city: input.city },
        });
        return tx.order.create({
          data: {
            orderNumber,
            accessKey: randomBytes(16).toString("hex"),
            customerId: customer.id,
            fullName: input.fullName,
            phone: input.phone,
            whatsapp: input.whatsapp,
            email: input.email,
            address: input.address,
            city: input.city,
            province: input.province,
            postalCode: input.postalCode,
            notes: input.notes,
            subtotal: cart.subtotal,
            deliveryFee: cart.deliveryFee,
            total: cart.total,
            paymentMethod: input.paymentMethod,
            paymentStatus,
            paymentRef: input.paymentRef,
            items: {
              create: cart.lines.map((l) => ({
                productId: l.productId,
                variantId: l.variantId,
                name: l.name,
                image: l.image,
                size: l.size,
                color: l.color,
                unitPrice: l.unitPrice,
                quantity: l.quantity,
                lineTotal: l.lineTotal,
              })),
            },
            history: { create: { status: "PENDING", note: "Order placed by customer" } },
          },
          include: { items: true },
        });
      });
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "P2002" && attempt < 2) continue; // order number collision, retry
      throw err;
    }
  }
  throw new OrderError("Could not place the order. Please try again.");
}

/** Puts stock back when an order is cancelled. */
export async function restockOrder(orderId: string) {
  await db.$transaction(async (tx) => {
    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const i of items) {
      if (!i.productId) continue;
      if (i.variantId) await tx.productVariant.updateMany({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
      await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity }, soldCount: { decrement: i.quantity } } });
    }
  });
}
