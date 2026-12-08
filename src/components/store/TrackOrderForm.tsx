"use client";
import { useActionState, startTransition } from "react";
import { trackOrder, type FormState } from "@/app/actions/store";

export default function TrackOrderForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(trackOrder, {});
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); startTransition(() => action(fd)); }} className="mt-5 space-y-4">
      <div>
        <label htmlFor="t-num" className="label">Order number</label>
        <input id="t-num" name="orderNumber" required placeholder="FC-261208-XXXXX" className="input uppercase" autoCapitalize="characters" />
      </div>
      <div>
        <label htmlFor="t-phone" className="label">Mobile number used at checkout</label>
        <input id="t-phone" name="phone" type="tel" inputMode="tel" required placeholder="03XX XXXXXXX" className="input" />
      </div>
      {state.message && <p className="text-sm text-danger" role="alert">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">{pending ? "Finding…" : "Track order"}</button>
    </form>
  );
}
