import Link from "next/link";
import { notFound } from "next/navigation";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { formatDateTime, formatPKR, toWaNumber } from "@/lib/format";
import { PAYMENT_LABELS, STATUS_LABELS, type PaymentMethodValue } from "@/lib/constants";
import { Card, PageHeader, StatusBadge } from "@/components/admin/ui";
import OrderUpdateForm from "@/components/admin/OrderUpdateForm";
import { siteUrl } from "@/lib/settings";
import { Printer, WhatsAppIcon, Phone } from "@/components/ui/icons";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, history: { orderBy: { createdAt: "desc" } }, customer: { include: { _count: { select: { orders: true } } } } } });
  if (!o) notFound();
  const wa = toWaNumber(o.whatsapp ?? o.phone);
  const link = `${siteUrl()}/order/${o.orderNumber}?key=${o.accessKey}`;
  const confirmText = `Assalam o Alaikum ${o.fullName}! Thank you for your Falaq Collection order ${o.orderNumber} (total ${formatPKR(o.total)}). Please reply YES to confirm delivery to: ${o.address}, ${o.city}. Track it here: ${link}`;
  return (
    <>
      <PageHeader
        title={`Order ${o.orderNumber}`}
        description={`Placed ${formatDateTime(o.createdAt)}`}
        actions={<><Link href={`/admin/invoice/${o.id}`} target="_blank" className="btn-outline"><Printer className="size-4" /> Print invoice</Link></>}
      />
      <div className="mb-6 flex flex-wrap gap-2"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /></div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Items">
            <ul className="divide-y divide-line">
              {o.items.map((i) => (
                <li key={i.id} className="flex gap-4 py-3">
                  <span className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-sm bg-rose-soft">{i.image && <Img src={i.image} alt="" fill sizes="48px" className="object-cover" />}</span>
                  <div className="flex-1 text-sm">
                    {i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:text-plum">{i.name}</Link> : <span className="font-medium">{i.name}</span>}
                    <p className="text-muted">{[i.size, i.color].filter(Boolean).join(" · ")} · {i.quantity} × {formatPKR(i.unitPrice)}</p>
                  </div>
                  <p className="text-sm font-medium">{formatPKR(i.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPKR(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{formatPKR(o.deliveryFee)}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd className="text-plum">{formatPKR(o.total)}</dd></div>
            </dl>
          </Card>
          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Customer">
              <p className="font-medium"><Link href={`/admin/customers/${o.customerId}`} className="hover:text-plum">{o.fullName}</Link></p>
              <p className="text-sm text-muted">{o.customer._count.orders} order(s) in total</p>
              <p className="mt-2 text-sm">{o.phone}{o.whatsapp && <span className="text-muted"> · WhatsApp {o.whatsapp}</span>}</p>
              {o.email && <p className="text-sm">{o.email}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={`tel:${o.phone}`} className="btn-outline min-h-9 px-3 text-xs"><Phone className="size-4" /> Call</a>
                {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(confirmText)}`} target="_blank" rel="noopener noreferrer" className="btn min-h-9 border border-[#25D366]/50 bg-white px-3 text-xs"><WhatsAppIcon className="size-4 text-[#25D366]" /> Send confirmation</a>}
              </div>
            </Card>
            <Card title="Delivery address">
              <p className="text-sm leading-relaxed">{o.address}<br />{o.city}, {o.province}{o.postalCode && ` ${o.postalCode}`}</p>
              {o.notes && <p className="mt-3 rounded-sm bg-ivory p-2 text-sm"><span className="font-medium">Note:</span> {o.notes}</p>}
            </Card>
          </div>
          <Card title="Payment">
            <p className="text-sm">{PAYMENT_LABELS[o.paymentMethod as PaymentMethodValue]} · {STATUS_LABELS[o.paymentStatus]}</p>
            {o.paymentRef && <p className="mt-1 text-sm">Reference: <span className="font-mono">{o.paymentRef}</span></p>}
          </Card>
          <Card title="History">
            <ol className="space-y-3 text-sm">
              {o.history.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                  <div><p><span className="font-medium">{STATUS_LABELS[h.status]}</span>{h.note && <span className="text-muted"> · {h.note}</span>}</p><p className="text-xs text-muted">{formatDateTime(h.createdAt)}{h.by && ` · ${h.by}`}</p></div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div><Card title="Update order"><OrderUpdateForm id={o.id} status={o.status} paymentStatus={o.paymentStatus} paymentRef={o.paymentRef} /></Card></div>
      </div>
    </>
  );
}
