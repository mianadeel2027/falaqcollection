"use client";
import { useActionState } from "react";
import { subscribeNewsletter, type FormState } from "@/app/actions/store";

export default function NewsletterForm({ tone = "light", id = "newsletter" }: { tone?: "light" | "dark"; id?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeNewsletter, {});
  if (state.ok) return <p className={`text-sm ${tone === "dark" ? "text-rose" : "text-success"}`} role="status">{state.message}</p>;
  return (
    <form action={action} className="flex w-full flex-col gap-2 sm:flex-row" noValidate>
      <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="Your email address"
        aria-invalid={Boolean(state.errors?.email)}
        aria-describedby={`${id}-msg`}
        className={tone === "dark" ? "input border-ivory/30 bg-transparent text-ivory placeholder:text-ivory/60 focus:border-gold focus:ring-gold" : "input"}
      />
      <button type="submit" disabled={pending} className={tone === "dark" ? "btn-gold shrink-0" : "btn-primary shrink-0"}>
        {pending ? "Subscribing…" : "Subscribe"}
      </button>
      <p id={`${id}-msg`} className={`text-sm sm:hidden ${tone === "dark" ? "text-rose" : "text-danger"}`} role="alert">
        {state.errors?.email ?? state.message}
      </p>
      {(state.errors?.email || state.message) && (
        <p className={`hidden text-sm sm:block sm:basis-full ${tone === "dark" ? "text-rose" : "text-danger"}`}>{state.errors?.email ?? state.message}</p>
      )}
    </form>
  );
}
