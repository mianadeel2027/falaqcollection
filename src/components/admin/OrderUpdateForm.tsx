"use client";
import { submitTo } from "@/lib/submit";
import { useActionState } from "react";
import { updateOrder, type AdminState } from "@/app/admin/actions";
import { ORDER_STATUSES, PAYMENT_STATUSES, STATUS_LABELS } from "@/lib/constants";

export default function OrderUpdateForm({ id, status, paymentStatus, paymentRef }: { id: string; status: string; paymentStatus: string; paymentRef: string | null }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(updateOrder, {});
  const quick = [
    { to: "CONFIRMED", label: "Confirm order" },
    { to: "PROCESSING", label: "Mark processing" },
    { to: "SHIPPED", label: "Mark shipped" },
    { to: "DELIVERED", label: "Mark delivered" },
  ];
  const next = quick.find((q) => ORDER_STATUSES.indexOf(q.to as never) === ORDER_STATUSES.indexOf(status as never) + 1);
  return (
    <div className="space-y-4">
      {next && status !== "CANCELLED" && (
        <form onSubmit={submitTo(action)}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={next.to} />
          <input type="hidden" name="paymentStatus" value={next.to === "DELIVERED" && paymentStatus === "UNPAID" ? "PAID" : paymentStatus} />
          <input type="hidden" name="paymentRef" value={paymentRef ?? ""} />
          <button disabled={pending} className="btn-primary w-full">{next.label}</button>
          {next.to === "DELIVERED" && paymentStatus === "UNPAID" && <p className="mt-1 text-xs text-muted">Also marks a cash on delivery payment as paid.</p>}
        </form>
      )}
      <form onSubmit={submitTo(action)} className="space-y-3 border-t border-line pt-4">
        <input type="hidden" name="id" value={id} />
        <div>
          <label htmlFor="status" className="label">Order status</label>
          <select key={status} id="status" name="status" defaultValue={status} className="input">{ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select>
        </div>
        <div>
          <label htmlFor="paymentStatus" className="label">Payment status</label>
          <select key={paymentStatus} id="paymentStatus" name="paymentStatus" defaultValue={paymentStatus} className="input">{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}</select>
        </div>
        <div>
          <label htmlFor="paymentRef" className="label">Payment reference</label>
          <input key={paymentRef ?? ""} id="paymentRef" name="paymentRef" defaultValue={paymentRef ?? ""} className="input" placeholder="Transaction ID" />
        </div>
        <div>
          <label htmlFor="note" className="label">Note for history <span className="font-normal text-muted">(optional)</span></label>
          <input id="note" name="note" className="input" placeholder="e.g. Confirmed on WhatsApp, TCS tracking 123…" />
        </div>
        <button disabled={pending} className="btn-outline w-full">{pending ? "Saving…" : "Update order"}</button>
        {state.message && <p className={`text-sm ${state.ok ? "text-success" : "text-danger"}`} role="status">{state.message}</p>}
      </form>
    </div>
  );
}
