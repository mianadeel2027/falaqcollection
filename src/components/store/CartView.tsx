"use client";
import Link from "next/link";
import { useEffect } from "react";
import Img from "@/components/ui/Img";
import { useStore } from "./StoreProvider";
import { useCartPricing } from "./useCartPricing";
import { formatPKR } from "@/lib/format";
import { Minus, Plus, Trash2, ShoppingBag, AlertTriangle } from "@/components/ui/icons";

export function Totals({ subtotal, deliveryFee, total, threshold }: { subtotal: number; deliveryFee: number; total: number; threshold: number | null }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPKR(subtotal)}</dd></div>
      <div className="flex justify-between"><dt className="text-muted">Delivery charges</dt><dd>{deliveryFee === 0 ? <span className="text-success">Free</span> : formatPKR(deliveryFee)}</dd></div>
      {threshold && deliveryFee > 0 && subtotal < threshold && <p className="rounded-sm bg-rose-soft px-3 py-2 text-xs text-plum">Add {formatPKR(threshold - subtotal)} more for free delivery.</p>}
      <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Grand total</dt><dd className="text-plum">{formatPKR(total)}</dd></div>
    </dl>
  );
}

export default function CartView() {
  const { cart, setQuantity, removeFromCart, ready } = useStore();
  const { data, loading } = useCartPricing();

  // Drop items that no longer exist in the catalogue.
  useEffect(() => {
    if (!data || loading) return;
    for (const c of cart) {
      if (!data.lines.some((l) => l.productId === c.productId && (l.variantId ?? null) === (c.variantId ?? null))) removeFromCart(c.productId, c.variantId);
    }
  }, [data, loading, cart, removeFromCart]);

  if (ready && cart.length === 0) {
    return (
      <div className="card mt-8 px-6 py-16 text-center">
        <ShoppingBag className="mx-auto size-10 text-gold" strokeWidth={1.3} />
        <h2 className="mt-4 font-display text-2xl text-plum">Your cart is empty</h2>
        <p className="mt-2 text-muted">Discover our latest suits, bedding and razai.</p>
        <Link href="/new-arrivals" className="btn-primary mt-6">Shop New Arrivals</Link>
      </div>
    );
  }

  const hasProblem = data?.lines.some((l) => l.problem);
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="divide-y divide-line border-y border-line" aria-busy={loading}>
        {(data?.lines ?? []).map((l) => (
          <li key={`${l.productId}:${l.variantId}`} className="flex gap-4 py-5">
            <Link href={`/products/${l.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-sm bg-rose-soft sm:w-28">
              {l.image && <Img src={l.image} alt={l.name} fill sizes="112px" className="object-cover" />}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/products/${l.slug}`} className="font-medium hover:text-plum">{l.name}</Link>
                  {(l.size || l.color) && <p className="mt-0.5 text-sm text-muted">{[l.size, l.color].filter(Boolean).join(" · ")}</p>}
                  <p className="mt-1 text-sm">{formatPKR(l.unitPrice)}{l.regularPrice > l.unitPrice && <s className="ml-2 text-xs text-muted">{formatPKR(l.regularPrice)}</s>}</p>
                </div>
                <p className="shrink-0 font-semibold">{formatPKR(l.lineTotal)}</p>
              </div>
              {l.problem && <p className="mt-2 flex items-center gap-1.5 text-sm text-danger"><AlertTriangle className="size-4" /> {l.problem}</p>}
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-sm border border-line bg-white" role="group" aria-label={`Quantity for ${l.name}`}>
                  <button type="button" className="grid size-10 place-items-center disabled:opacity-40" disabled={l.quantity <= 1} onClick={() => setQuantity(l.productId, l.variantId, l.quantity - 1)} aria-label="Decrease quantity"><Minus className="size-4" /></button>
                  <span className="w-8 text-center text-sm">{l.quantity}</span>
                  <button type="button" className="grid size-10 place-items-center disabled:opacity-40" disabled={l.quantity >= Math.min(20, l.available)} onClick={() => setQuantity(l.productId, l.variantId, l.quantity + 1)} aria-label="Increase quantity"><Plus className="size-4" /></button>
                </div>
                <button type="button" onClick={() => removeFromCart(l.productId, l.variantId)} className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted hover:text-danger"><Trash2 className="size-4" /> Remove</button>
              </div>
            </div>
          </li>
        ))}
        {loading && !data && <li className="py-10 text-center text-muted">Loading your cart…</li>}
      </ul>

      <aside className="card h-fit p-6 lg:sticky lg:top-44">
        <h2 className="font-display text-2xl font-semibold text-plum">Order summary</h2>
        <div className="mt-5">{data && <Totals subtotal={data.subtotal} deliveryFee={data.deliveryFee} total={data.total} threshold={data.freeDeliveryThreshold} />}</div>
        {hasProblem && <p className="mt-4 text-sm text-danger">Please adjust the items marked above before checkout.</p>}
        {hasProblem || loading ? (
          <span className="btn-primary mt-6 w-full opacity-50" aria-disabled="true">Proceed to Checkout</span>
        ) : (
          <Link href="/checkout" className="btn-primary mt-6 w-full">Proceed to Checkout</Link>
        )}
        <Link href="/shop" className="mt-3 block text-center text-sm text-plum underline underline-offset-4">Continue shopping</Link>
      </aside>
    </div>
  );
}
