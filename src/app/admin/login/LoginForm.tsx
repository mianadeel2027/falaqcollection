"use client";
import { submitTo } from "@/lib/submit";
import { useActionState } from "react";
import { login } from "../auth-actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form onSubmit={submitTo(action)} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      {state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
