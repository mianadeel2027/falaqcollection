import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPKR } from "@/lib/format";
import { PAYMENT_LABELS, STATUS_LABELS, type PaymentMethodValue } from "@/lib/constants";
import Logo from "@/components/store/Logo";
import PrintButton from "./PrintButton";

export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [o, s] = await Promise.all([db.order.findUnique({ where: { id }, include: { items: true } }), getSettings()]);
  if (!o) notFound();
  return (
    <div className="mx-auto max-w-3xl bg-white p-8 text-sm print:max-w-none print:p-0">
      <div className="mb-6 flex justify-end print:hidden"><PrintButton /></div>
      <header className="flex items-start justify-between border-b border-line pb-6">
        <div>
          <Logo className="h-14 w-auto" logoUrl={s.logoUrl} />
          <p className="mt-2 max-w-xs text-xs text-muted">{[s.address, s.phone, s.email].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="text-right">
          <h1 className="font-display text-3xl font-semibold text-plum">Invoice</h1>
          <p className="mt-1 font-medium">{o.orderNumber}</p>
          <p className="text-muted">{formatDate(o.createdAt)}</p>
        </div>
      </header>
      <section className="grid grid-cols-2 gap-6 py-6">
        <div>
          <h2 className="text-xs font-semibold tracking-[0.15em] text-muted uppercase">Bill &amp; ship to</h2>
          <p className="mt-2 font-medium">{o.fullName}</p>
          <p>{o.address}</p>
          <p>{o.city}, {o.province}{o.postalCode && ` ${o.postalCode}`}</p>
          <p>{o.phone}</p>
        </div>
        <div className="text-right">
          <h2 className="text-xs font-semibold tracking-[0.15em] text-muted uppercase">Payment</h2>
          <p className="mt-2">{PAYMENT_LABELS[o.paymentMethod as PaymentMethodValue]}</p>
          <p>{STATUS_LABELS[o.paymentStatus]}</p>
          {o.paymentMethod === "COD" && o.paymentStatus !== "PAID" && <p className="mt-2 text-lg font-semibold">Collect: {formatPKR(o.total)}</p>}
        </div>
      </section>
      <table className="w-full border-collapse">
        <thead><tr className="border-y border-line text-left text-xs text-muted uppercase"><th className="py-2">Item</th><th className="py-2 text-center">Qty</th><th className="py-2 text-right">Price</th><th className="py-2 text-right">Total</th></tr></thead>
        <tbody>
          {o.items.map((i) => (
            <tr key={i.id} className="border-b border-line/60">
              <td className="py-2">{i.name}{(i.size || i.color) && <span className="block text-xs text-muted">{[i.size, i.color].filter(Boolean).join(" · ")}</span>}</td>
              <td className="py-2 text-center">{i.quantity}</td>
              <td className="py-2 text-right">{formatPKR(i.unitPrice)}</td>
              <td className="py-2 text-right">{formatPKR(i.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto mt-4 w-64 space-y-1">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPKR(o.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{formatPKR(o.deliveryFee)}</dd></div>
        <div className="flex justify-between border-t border-line pt-1 text-base font-semibold"><dt>Total</dt><dd>{formatPKR(o.total)}</dd></div>
      </dl>
      <footer className="mt-10 border-t border-line pt-4 text-center text-xs text-muted">
        <p className="font-display text-base text-plum italic">{s.tagline}</p>
        <p>Thank you for shopping with {s.storeName}.</p>
      </footer>
    </div>
  );
}
