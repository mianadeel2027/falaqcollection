"use client";
import { useActionState, useState, startTransition } from "react";
import { submitReview, type FormState } from "@/app/actions/store";
import { Star } from "@/components/ui/icons";

export default function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, {});
  const [rating, setRating] = useState(5);
  const [open, setOpen] = useState(false);
  if (state.ok) return <p className="card p-5 text-sm text-success" role="status">{state.message}</p>;
  if (!open) return <button type="button" className="btn-outline" onClick={() => setOpen(true)}>Write a review</button>;
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); startTransition(() => action(fd)); }} className="card space-y-4 p-5 sm:p-6" noValidate>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} star${i > 1 ? "s" : ""}`} aria-pressed={rating === i} className="p-1">
              <Star className={`size-7 ${i <= rating ? "fill-gold text-gold" : "text-line"}`} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="rv-name" className="label">Name</label>
          <input id="rv-name" name="name" className="input" required maxLength={60} aria-invalid={Boolean(state.errors?.name)} />
          {state.errors?.name && <p className="mt-1 text-sm text-danger">{state.errors.name}</p>}
        </div>
        <div>
          <label htmlFor="rv-city" className="label">City <span className="font-normal text-muted">(optional)</span></label>
          <input id="rv-city" name="city" className="input" maxLength={60} />
        </div>
      </div>
      <div>
        <label htmlFor="rv-comment" className="label">Your review</label>
        <textarea id="rv-comment" name="comment" rows={4} className="input py-3" required maxLength={1000} aria-invalid={Boolean(state.errors?.comment)} />
        {state.errors?.comment && <p className="mt-1 text-sm text-danger">{state.errors.comment}</p>}
      </div>
      {state.message && <p className="text-sm text-danger" role="alert">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-primary">{pending ? "Sending…" : "Submit review"}</button>
    </form>
  );
}
