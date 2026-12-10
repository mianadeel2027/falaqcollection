"use client";
import Link from "next/link";
import { useActionState, useState, startTransition } from "react";
import Img from "@/components/ui/Img";
import { placeOrderAction, type FormState } from "@/app/actions/store";
import type { PaymentOption } from "@/lib/settings";
import { useStore } from "./StoreProvider";
import { useCartPricing } from "./useCartPricing";
import { Totals } from "./CartView";
import { formatPKR } from "@/lib/format";
import { ShieldCheck } from "@/components/ui/icons";

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label} {optional && <span className="font-normal text-muted">(optional)</span>}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

export default function CheckoutForm({ paymentOptions, provinces }: { paymentOptions: PaymentOption[]; provinces: string[] }) {
  const { cart, ready } = useStore();
  const { data, loading } = useCartPricing();
  const [state, action, pending] = useActionState<FormState, FormData>(placeOrderAction, {});
  const [method, setMethod] = useState(paymentOptions[0]?.method);
  const e = state.errors ?? {};
  const selected = paymentOptions.find((o) => o.method === method);
  const inv = (k: string) => ({ "aria-invalid": Boolean(e[k]), "aria-describedby": e[k] ? `${k}-error` : undefined });

  if (ready && cart.length === 0) {
    return (
      <div className="card mt-8 px-6 py-14 text-center">
        <h2 className="font-display text-2xl text-plum">Your cart is empty</h2>
        <Link href="/shop" className="btn-primary mt-6">Continue shopping</Link>
      </div>
    );
  }
  const problem = data?.lines.find((l) => l.problem);

  return (
    <form onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); startTransition(() => action(fd)); }} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]" noValidate>
      <input type="hidden" name="items" value={JSON.stringify(cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })))} />
      <div className="space-y-8">
        <section className="card space-y-4 p-5 sm:p-7" aria-labelledby="contact-h">
          <h2 id="contact-h" className="font-display text-2xl font-semibold text-plum">Contact details</h2>
          <Field id="fullName" label="Full name" error={e.fullName}><input id="fullName" name="fullName" autoComplete="name" required className="input" {...inv("fullName")} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="phone" label="Mobile number" error={e.phone}><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" required className="input" {...inv("phone")} /></Field>
            <Field id="whatsapp" label="WhatsApp number" optional error={e.whatsapp}><input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" placeholder="If different from mobile" className="input" {...inv("whatsapp")} /></Field>
          </div>
          <Field id="email" label="Email" optional error={e.email}><input id="email" name="email" type="email" autoComplete="email" className="input" {...inv("email")} /></Field>
        </section>

        <section className="card space-y-4 p-5 sm:p-7" aria-labelledby="addr-h">
          <h2 id="addr-h" className="font-display text-2xl font-semibold text-plum">Delivery address</h2>
          <Field id="address" label="Complete address" error={e.address}><textarea id="address" name="address" rows={3} autoComplete="street-address" placeholder="House no., street, block, area, landmark" required className="input py-3" {...inv("address")} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="city" label="City" error={e.city}><input id="city" name="city" autoComplete="address-level2" required className="input" {...inv("city")} /></Field>
            <Field id="province" label="Province" error={e.province}>
              <select id="province" name="province" required defaultValue="" className="input" {...inv("province")}>
                <option value="" disabled>Select</option>
                {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field id="postalCode" label="Postal code" optional error={e.postalCode}><input id="postalCode" name="postalCode" inputMode="numeric" autoComplete="postal-code" maxLength={5} className="input" {...inv("postalCode")} /></Field>
          </div>
          <Field id="notes" label="Order notes" optional error={e.notes}><textarea id="notes" name="notes" rows={2} placeholder="Delivery instructions, preferred time…" className="input py-3" /></Field>
        </section>

        <section className="card space-y-4 p-5 sm:p-7" aria-labelledby="pay-h">
          <h2 id="pay-h" className="font-display text-2xl font-semibold text-plum">Payment method</h2>
          <fieldset className="space-y-3">
            <legend className="sr-only">Choose a payment method</legend>
            {paymentOptions.map((o) => (
              <label key={o.method} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-4 py-3 transition-colors ${method === o.method ? "border-plum bg-rose-soft/50" : "border-line bg-white"}`}>
                <input type="radio" name="paymentMethod" value={o.method} checked={method === o.method} onChange={() => setMethod(o.method)} className="size-4 accent-plum" />
                <span className="font-medium">{o.label}</span>
              </label>
            ))}
          </fieldset>
          {e.paymentMethod && <p className="text-sm text-danger">{e.paymentMethod}</p>}
          {selected?.instructions && (
            <div className="rounded-sm bg-ivory p-4 text-sm leading-relaxed">
              {selected.instructions.map((line) => <p key={line}>{line}</p>)}
            </div>
          )}
          {selected && selected.method !== "COD" && selected.method !== "ONLINE" && (
            <Field id="paymentRef" label="Transaction ID / reference" optional error={e.paymentRef}>
              <input id="paymentRef" name="paymentRef" className="input" placeholder="You can also send it later on WhatsApp" />
            </Field>
          )}
        </section>
      </div>

      <aside className="card h-fit p-5 sm:p-6 lg:sticky lg:top-44">
        <h2 className="font-display text-2xl font-semibold text-plum">Your order</h2>
        <ul className="mt-4 max-h-80 space-y-4 overflow-y-auto">
          {(data?.lines ?? []).map((l) => (
            <li key={`${l.productId}:${l.variantId}`} className="flex gap-3">
              <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded-sm bg-rose-soft">
                {l.image && <Img src={l.image} alt="" fill sizes="56px" className="object-cover" />}
                <span className="absolute -top-0 -right-0 grid size-5 place-items-center rounded-bl-sm bg-plum text-[10px] text-ivory">{l.quantity}</span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="line-clamp-2 font-medium">{l.name}</p>
                {(l.size || l.color) && <p className="text-muted">{[l.size, l.color].filter(Boolean).join(" · ")}</p>}
                {l.problem && <p className="text-danger">{l.problem}</p>}
              </div>
              <p className="text-sm font-medium">{formatPKR(l.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 border-t border-line pt-5">{data && <Totals subtotal={data.subtotal} deliveryFee={data.deliveryFee} total={data.total} threshold={data.freeDeliveryThreshold} />}</div>
        {(state.message || e.items) && <p className="mt-4 rounded-sm bg-danger/10 p-3 text-sm text-danger" role="alert">{e.items ?? state.message}</p>}
        {problem && <p className="mt-4 text-sm text-danger">Please <Link href="/cart" className="underline">update your cart</Link> before placing the order.</p>}
        <button type="submit" disabled={pending || loading || Boolean(problem)} className="btn-primary mt-5 w-full">
          {pending ? "Placing your order…" : `Place Order${data ? ` · ${formatPKR(data.total)}` : ""}`}
        </button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck className="size-4" /> Your details are only used to deliver your order.</p>
      </aside>
    </form>
  );
}
