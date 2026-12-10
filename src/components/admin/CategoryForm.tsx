"use client";
import { submitTo } from "@/lib/submit";
import { useActionState } from "react";
import { saveCategory, type AdminState } from "@/app/admin/actions";
import { CATEGORY_KIND_LABELS } from "@/lib/constants";

type Cat = { id: string; name: string; slug: string; kind: string; description: string | null; seoTitle: string | null; seoDesc: string | null; sortOrder: number; isActive: boolean; showOnHome?: boolean; image: string | null };

export default function CategoryForm({ c }: { c?: Cat }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveCategory, {});
  const e = state.errors ?? {};
  return (
    <form onSubmit={submitTo(action)} className="grid gap-3 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div><label className="label" htmlFor={`n-${c?.id}`}>Name</label><input id={`n-${c?.id}`} name="name" defaultValue={c?.name} className="input" />{e.name && <p className="text-sm text-danger">{e.name}</p>}</div>
      <div><label className="label" htmlFor={`s-${c?.id}`}>URL slug</label><input id={`s-${c?.id}`} name="slug" defaultValue={c?.slug} placeholder="auto from name" className="input" />{e.slug && <p className="text-sm text-danger">{e.slug}</p>}</div>
      <div><label className="label" htmlFor={`k-${c?.id}`}>Product type</label>
        <select id={`k-${c?.id}`} name="kind" defaultValue={c?.kind ?? "LADIES"} className="input">{Object.entries(CATEGORY_KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <div><label className="label" htmlFor={`o-${c?.id}`}>Menu order</label><input id={`o-${c?.id}`} name="sortOrder" type="number" min={0} defaultValue={c?.sortOrder ?? 0} className="input" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor={`d-${c?.id}`}>Description</label><textarea id={`d-${c?.id}`} name="description" rows={2} defaultValue={c?.description ?? ""} className="input py-2" /></div>
      <div><label className="label" htmlFor={`st-${c?.id}`}>SEO title</label><input id={`st-${c?.id}`} name="seoTitle" maxLength={70} defaultValue={c?.seoTitle ?? ""} className="input" /></div>
      <div><label className="label" htmlFor={`sd-${c?.id}`}>SEO description</label><input id={`sd-${c?.id}`} name="seoDesc" maxLength={170} defaultValue={c?.seoDesc ?? ""} className="input" /></div>
      <div><label className="label" htmlFor={`i-${c?.id}`}>Category image {c?.image && <span className="font-normal text-muted">(replace)</span>}</label><input id={`i-${c?.id}`} type="file" name="image" accept="image/jpeg,image/png,image/webp" className="text-sm" /></div>
      <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="size-4 accent-plum" /> Visible in store menu</label>
      <label className="flex items-center gap-2 text-sm sm:col-start-2"><input type="checkbox" name="showOnHome" defaultChecked={c?.showOnHome ?? true} className="size-4 accent-plum" /> Show on homepage</label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button disabled={pending} className="btn-primary">{pending ? "Saving…" : c ? "Save" : "Add category"}</button>
        {state.message && <span className={`text-sm ${state.ok ? "text-success" : "text-danger"}`}>{state.message}</span>}
      </div>
    </form>
  );
}
