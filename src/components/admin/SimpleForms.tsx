"use client";
import { submitTo } from "@/lib/submit";
import { useActionState, useEffect, useRef } from "react";
import { saveBanner, addInstagramPost, saveTestimonial, type AdminState } from "@/app/admin/actions";

function Msg({ s }: { s: AdminState }) {
  if (!s.message && !s.errors) return null;
  const err = s.errors ? Object.values(s.errors)[0] : null;
  return <span className={`text-sm ${s.ok ? "text-success" : "text-danger"}`} role="status">{err ?? s.message}</span>;
}

type Banner = { id: string; placement: string; title: string; subtitle: string | null; ctaLabel: string | null; ctaHref: string | null; cta2Label?: string | null; cta2Href?: string | null; sortOrder: number; isActive: boolean };

/** Edit a hero slide / promo banner, or add a new one when `b` is not given. */
export function BannerForm({ b, placement = "HERO" }: { b?: Banner; placement?: "HERO" | "PROMO" }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(saveBanner, {});
  const form = useRef<HTMLFormElement>(null);
  const key = b?.id ?? `new-${placement}`;
  const id = (n: string) => `${key}-${n}`;
  const kind = (b?.placement ?? placement) as "HERO" | "PROMO";
  useEffect(() => {
    if (s.ok && !b) form.current?.reset();
  }, [s, b]);
  return (
    <form ref={form} onSubmit={submitTo(action)} className="grid gap-3 sm:grid-cols-2">
      {b && <input type="hidden" name="id" value={b.id} />}
      <input type="hidden" name="placement" value={kind} />
      <div className="sm:col-span-2"><label className="label" htmlFor={id("t")}>Headline</label><input id={id("t")} name="title" defaultValue={b?.title ?? ""} placeholder={kind === "HERO" ? "Elegance in Every Thread" : "A little luxury for every home"} className="input" />{s.errors?.title && <p className="text-sm text-danger">{s.errors.title}</p>}</div>
      <div className="sm:col-span-2"><label className="label" htmlFor={id("s")}>Subheading</label><textarea id={id("s")} name="subtitle" rows={2} defaultValue={b?.subtitle ?? ""} placeholder={kind === "HERO" ? "Discover timeless fashion & comfort" : ""} className="input py-2" /></div>
      <div><label className="label" htmlFor={id("cl")}>Button text</label><input id={id("cl")} name="ctaLabel" defaultValue={b?.ctaLabel ?? ""} placeholder="Shop the collection" className="input" /></div>
      <div><label className="label" htmlFor={id("ch")}>Button link</label><input id={id("ch")} name="ctaHref" defaultValue={b?.ctaHref ?? ""} placeholder="/shop or /collections/curtains" className="input" />{s.errors?.ctaHref && <p className="text-sm text-danger">{s.errors.ctaHref}</p>}</div>
      <div>
        <label className="label" htmlFor={id("img")}>Photo {b && <span className="font-normal text-muted">(choose to replace)</span>}</label>
        <input id={id("img")} type="file" name="image" accept="image/jpeg,image/png,image/webp" className="text-sm" />
        <p className="mt-1 text-xs text-muted">{kind === "HERO" ? "Portrait photo works best (shown in an arch), at least 800×1000." : "Wide photo, at least 1200×750."}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {kind === "HERO" && <div><label className="label" htmlFor={id("o")}>Slide order</label><input id={id("o")} name="sortOrder" type="number" min={0} max={99} defaultValue={b?.sortOrder ?? 0} className="input" /></div>}
        <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} className="size-4 accent-plum" /> Show on homepage</label>
      </div>
      <div className="flex items-center gap-3 sm:col-span-2"><button disabled={pending} className="btn-primary">{pending ? "Saving…" : b ? "Save" : kind === "HERO" ? "Add slide" : "Add banner"}</button><Msg s={s} /></div>
    </form>
  );
}

export function InstagramForm() {
  const [s, action, pending] = useActionState<AdminState, FormData>(addInstagramPost, {});
  return (
    <form onSubmit={submitTo(action)} className="flex flex-wrap items-end gap-3">
      <div><label className="label" htmlFor="ig-img">Image</label><input id="ig-img" type="file" name="image" accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
      <div className="min-w-60 flex-1"><label className="label" htmlFor="ig-link">Post link (optional)</label><input id="ig-link" name="link" placeholder="https://www.instagram.com/p/…" className="input" /></div>
      <button disabled={pending} className="btn-primary">{pending ? "Uploading…" : "Add"}</button>
      <Msg s={s} />
    </form>
  );
}

type T = { id: string; name: string; city: string | null; rating: number; text: string; sortOrder: number; isActive: boolean };
export function TestimonialForm({ t }: { t?: T }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(saveTestimonial, {});
  const id = (n: string) => `${t?.id ?? "new"}-${n}`;
  return (
    <form onSubmit={submitTo(action)} className="grid gap-3 sm:grid-cols-4">
      {t && <input type="hidden" name="id" value={t.id} />}
      <div><label className="label" htmlFor={id("n")}>Name</label><input id={id("n")} name="name" defaultValue={t?.name} className="input" /></div>
      <div><label className="label" htmlFor={id("c")}>City</label><input id={id("c")} name="city" defaultValue={t?.city ?? ""} className="input" /></div>
      <div><label className="label" htmlFor={id("r")}>Rating</label><select id={id("r")} name="rating" defaultValue={t?.rating ?? 5} className="input">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></div>
      <div><label className="label" htmlFor={id("o")}>Order</label><input id={id("o")} name="sortOrder" type="number" min={0} defaultValue={t?.sortOrder ?? 0} className="input" /></div>
      <div className="sm:col-span-4"><label className="label" htmlFor={id("t")}>Testimonial</label><textarea id={id("t")} name="text" rows={2} defaultValue={t?.text} className="input py-2" /></div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="isActive" defaultChecked={t?.isActive ?? true} className="size-4 accent-plum" /> Show on homepage</label>
      <div className="flex items-center gap-3 sm:col-span-2 sm:justify-end"><Msg s={s} /><button disabled={pending} className="btn-primary">{pending ? "Saving…" : t ? "Save" : "Add testimonial"}</button></div>
    </form>
  );
}
