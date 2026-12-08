import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { timingSafeEqual } from "node:crypto";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { activePaymentOptions, getSettings, whatsappLink } from "@/lib/settings";
import { PAYMENT_LABELS, STATUS_LABELS, type PaymentMethodValue } from "@/lib/constants";
import { formatDateTime, formatPKR } from "@/lib/format";
import ClearCartOnMount from "@/components/store/ClearCartOnMount";
import { Check, WhatsAppIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Your Order", robots: { index: false, follow: false } };

const STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export default async function OrderPage({ params, searchParams }: { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ key?: string; placed?: string }> }) {
  const [{ orderNumber }, sp] = await Promise.all([params, searchParams]);
  const order = await db.order.findUnique({ where: { orderNumber: decodeURIComponent(orderNumber) }, include: { items: true, history: { orderBy: { createdAt: "asc" } } } });
  if (!order || !sp.key || !safeEqual(order.accessKey, sp.key)) notFound();
  const s = await getSettings();
  const payInfo = activePaymentOptions(s).find((o) => o.method === order.paymentMethod);
  const wa = whatsappLink(s, `Assalam o Alaikum! I have a question about my order ${order.orderNumber}.`);
  const stepIndex = STEPS.indexOf(order.status);
  const placed = sp.placed === "1";

  return (
    <div className="container-x max-w-4xl py-10 sm:py-14">
      {placed && <ClearCartOnMount />}
      <div className="text-center">
        {placed && <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><Check className="size-7" /></span>}
        <p className="eyebrow mt-4">{placed ? "Thank you for your order" : "Order details"}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-plum">Order {order.orderNumber}</h1>
        <p className="mt-2 text-muted">Placed on {formatDateTime(order.createdAt)}</p>
        {placed && <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed">We&apos;ve received your order. Our team will confirm it with you on <strong>{order.phone}</strong> shortly. Save this page or note your order number to track it later.</p>}
      </div>

      {order.status === "CANCELLED" ? (
        <p className="card mt-8 p-5 text-center text-danger">This order has been cancelled.</p>
      ) : (
        <ol className="mt-10 grid grid-cols-5 gap-1 text-center text-[11px] sm:text-xs" aria-label="Order progress">
          {STEPS.map((st, i) => (
            <li key={st} className="flex flex-col items-center gap-2">
              <span className={`h-1.5 w-full rounded-full ${i <= stepIndex ? "bg-plum" : "bg-line"}`} />
              <span className={i <= stepIndex ? "font-medium text-plum" : "text-muted"} aria-current={i === stepIndex ? "step" : undefined}>{STATUS_LABELS[st]}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">Delivery address</h2>
          <p className="mt-3 font-medium">{order.fullName}</p>
          <p className="text-sm leading-relaxed text-muted">{order.address}<br />{order.city}, {order.province}{order.postalCode ? ` ${order.postalCode}` : ""}<br />{order.phone}</p>
        </section>
        <section className="card p-6">
          <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">Payment</h2>
          <p className="mt-3 font-medium">{PAYMENT_LABELS[order.paymentMethod as PaymentMethodValue]}</p>
          <p className="text-sm text-muted">Status: {STATUS_LABELS[order.paymentStatus]}</p>
          {order.paymentMethod !== "COD" && order.paymentStatus !== "PAID" && payInfo?.instructions && (
            <div className="mt-3 rounded-sm bg-ivory p-3 text-sm leading-relaxed">
              <p className="font-medium">Amount to pay: {formatPKR(order.total)}</p>
              {payInfo.instructions.map((l) => <p key={l}>{l}</p>)}
              <p className="mt-1">Please use <strong>{order.orderNumber}</strong> as the payment reference.</p>
            </div>
          )}
        </section>
      </div>

      <section className="card mt-6 p-6">
        <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">Items</h2>
        <ul className="mt-4 divide-y divide-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex gap-4 py-4">
              <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-sm bg-rose-soft">{i.image && <Img src={i.image} alt="" fill sizes="64px" className="object-cover" />}</div>
              <div className="flex-1 text-sm">
                <p className="font-medium">{i.name}</p>
                <p className="text-muted">{[i.size, i.color].filter(Boolean).join(" · ")}{(i.size || i.color) && " · "}Qty {i.quantity} × {formatPKR(i.unitPrice)}</p>
              </div>
              <p className="text-sm font-medium">{formatPKR(i.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPKR(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.deliveryFee ? formatPKR(order.deliveryFee) : "Free"}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd className="text-plum">{formatPKR(order.total)}</dd></div>
        </dl>
      </section>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn border border-[#25D366]/50 bg-white"><WhatsAppIcon className="size-5 text-[#25D366]" /> Ask about this order</a>}
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
      </div>
    </div>
  );
}
