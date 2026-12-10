"use client";
import { useActionState, useState } from "react";
import { submitTo } from "@/lib/submit";
import Img from "@/components/ui/Img";
import { saveHomeSettings, saveHomeCategories, type AdminState } from "@/app/admin/actions";
import { BRAND_THEME } from "@/lib/theme";

function Msg({ s }: { s: AdminState }) {
  if (!s.message && !s.errors) return null;
  const err = s.errors ? Object.values(s.errors)[0] : null;
  return <span className={`text-sm ${s.ok ? "text-success" : "text-danger"}`} role="status">{err ?? s.message}</span>;
}

type HomeSettings = {
  logoUrl: string | null;
  themePrimary: string; themeAccent: string; themeBackground: string; themeText: string;
  homeFeaturedOn: boolean; homeFeaturedTitle: string;
  homeSaleOn: boolean; homeSaleTitle: string;
  homeNewOn: boolean; homeNewTitle: string;
  homeSectionCount: number;
};

const COLORS = [
  { name: "themePrimary", label: "Main colour", hint: "Buttons, top bar, headings" },
  { name: "themeAccent", label: "Accent colour", hint: "Gold lines, stars, highlights" },
  { name: "themeBackground", label: "Background", hint: "Page background" },
  { name: "themeText", label: "Text colour", hint: "Body text" },
] as const;

export function HomeLookForm({ s }: { s: HomeSettings }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveHomeSettings, {});
  const [colors, setColors] = useState({ themePrimary: s.themePrimary, themeAccent: s.themeAccent, themeBackground: s.themeBackground, themeText: s.themeText });
  const [reset, setReset] = useState(false);
  const shown = reset ? BRAND_THEME : colors;
  const sections = [
    { on: "homeFeaturedOn", title: "homeFeaturedTitle", label: "Featured products", help: "Products ticked “Featured on homepage” come first, then a mix from every category.", v: s.homeFeaturedOn, t: s.homeFeaturedTitle },
    { on: "homeSaleOn", title: "homeSaleTitle", label: "Top Sale", help: "Products with a sale price, or ticked “Best seller”. Hidden when there are none.", v: s.homeSaleOn, t: s.homeSaleTitle },
    { on: "homeNewOn", title: "homeNewTitle", label: "New Arrivals", help: "Newest products, added automatically.", v: s.homeNewOn, t: s.homeNewTitle },
  ] as const;

  return (
    <form onSubmit={submitTo(action)} className="space-y-8">
      <fieldset>
        <legend className="mb-3 font-medium">Logo</legend>
        <div className="flex flex-wrap items-end gap-5">
          <div className="grid h-20 w-52 place-items-center rounded-sm border border-line bg-ivory p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.logoUrl ?? "/brand/falaq-horizontal-light.svg"} alt="Current logo" className="max-h-full max-w-full object-contain" />
          </div>
          <div>
            <label htmlFor="home-logo" className="label">Upload a new logo</label>
            <input id="home-logo" type="file" name="logo" accept="image/png,image/webp,image/jpeg" className="text-sm" />
            <p className="mt-1 text-xs text-muted">Transparent PNG, about 600×180.</p>
          </div>
          {s.logoUrl && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeLogo" className="size-4 accent-plum" /> Go back to the built-in logo</label>}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-medium">Theme colours</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLORS.map((c) => (
            <div key={c.name}>
              <label htmlFor={`c-${c.name}`} className="label">{c.label}</label>
              <div className="flex items-center gap-2">
                <input id={`c-${c.name}`} type="color" name={c.name} value={shown[c.name]} disabled={reset} onChange={(e) => setColors((x) => ({ ...x, [c.name]: e.target.value }))} className="h-11 w-14 cursor-pointer rounded-sm border border-line bg-white p-1" />
                <code className="text-sm text-muted uppercase">{shown[c.name]}</code>
              </div>
              <p className="mt-1 text-xs text-muted">{c.hint}</p>
              {reset && <input type="hidden" name={c.name} value={BRAND_THEME[c.name]} />}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex overflow-hidden rounded-sm border border-line text-xs">
            <span className="px-3 py-2" style={{ background: shown.themeBackground, color: shown.themeText }}>Preview text</span>
            <span className="px-3 py-2" style={{ background: shown.themePrimary, color: shown.themeBackground }}>Button</span>
            <span className="px-3 py-2" style={{ background: shown.themeAccent, color: shown.themeText }}>Accent</span>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="resetTheme" checked={reset} onChange={(e) => setReset(e.target.checked)} className="size-4 accent-plum" /> Reset to Falaq brand colours</label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-medium">Product sections</legend>
        <div className="space-y-4">
          {sections.map((x) => (
            <div key={x.on} className="grid gap-3 rounded-sm border border-line p-4 sm:grid-cols-[180px_1fr]">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name={x.on} defaultChecked={x.v} className="size-4 accent-plum" /> Show {x.label}</label>
              <div>
                <label htmlFor={`t-${x.title}`} className="sr-only">{x.label} title</label>
                <input id={`t-${x.title}`} name={x.title} defaultValue={x.t} className="input" />
                <p className="mt-1 text-xs text-muted">{x.help}</p>
              </div>
            </div>
          ))}
          <div className="max-w-xs">
            <label htmlFor="home-count" className="label">Products per section</label>
            <select id="home-count" name="homeSectionCount" defaultValue={String(s.homeSectionCount)} className="input">
              {[4, 8, 12, 16].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </fieldset>

      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save homepage settings"}</button>
        <Msg s={state} />
      </div>
    </form>
  );
}

export function HomeCategoriesForm({ cats }: { cats: { id: string; name: string; image: string | null; isActive: boolean; showOnHome: boolean }[] }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveHomeCategories, {});
  return (
    <form onSubmit={submitTo(action)}>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <li key={c.id}>
            <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-sm border border-line p-2 has-checked:border-plum has-checked:bg-rose-soft/40">
              <input type="checkbox" name="show" value={c.id} defaultChecked={c.showOnHome} className="size-4 accent-plum" />
              <span className="relative size-10 shrink-0 overflow-hidden rounded-sm bg-rose-soft">{c.image && <Img src={c.image} alt="" fill sizes="40px" className="object-cover" />}</span>
              <span className="text-sm">{c.name}{!c.isActive && <span className="block text-xs text-muted">Hidden in store</span>}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Order and photos are set on the Categories page.</p>
      <div className="mt-4 flex items-center gap-3">
        <button disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save categories"}</button>
        <Msg s={state} />
      </div>
    </form>
  );
}
