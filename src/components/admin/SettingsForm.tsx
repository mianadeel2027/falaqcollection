"use client";
import { useActionState, startTransition } from "react";
import { saveSettings, type AdminState } from "@/app/admin/actions";
import type { StoreSettings } from "@/lib/settings";
import { readSocialLinks } from "@/lib/social";
import SocialLinksEditor from "./SocialLinksEditor";

type S = Omit<StoreSettings, "updatedAt">;

function Section({ title, children, desc }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="card space-y-4 p-5 sm:p-6">
      <div><h2 className="text-sm font-semibold tracking-[0.15em] uppercase">{title}</h2>{desc && <p className="mt-1 text-xs text-muted">{desc}</p>}</div>
      {children}
    </section>
  );
}


export default function SettingsForm({ s, gatewayConfigured, siteUrl }: { s: S; gatewayConfigured: boolean; siteUrl: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveSettings, {});
  const e = state.errors ?? {};
  const T = ({ name, label, hint, type = "text", placeholder }: { name: keyof S; label: string; hint?: string; type?: string; placeholder?: string }) => (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} type={type} defaultValue={(s[name] as string | number | null) ?? ""} placeholder={placeholder} className="input" aria-invalid={Boolean(e[name])} />
      {e[name] ? <p className="mt-1 text-sm text-danger">{e[name]}</p> : hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
  const A = ({ name, label, rows = 6, hint }: { name: keyof S; label: string; rows?: number; hint?: string }) => (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <textarea id={name} name={name} rows={rows} defaultValue={(s[name] as string) ?? ""} className="input py-3 font-mono text-[13px]" />
      {e[name] ? <p className="mt-1 text-sm text-danger">{e[name]}</p> : hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
  const C = ({ name, label }: { name: keyof S; label: string }) => (
    <label className="flex min-h-9 items-center gap-3 text-sm font-medium"><input type="checkbox" name={name} defaultChecked={Boolean(s[name])} className="size-4 accent-plum" /> {label}</label>
  );

  return (
    <form onSubmit={(ev) => { ev.preventDefault(); const fd = new FormData(ev.currentTarget); startTransition(() => action(fd)); }} className="space-y-6" noValidate>
      <Section title="Store">
        <div className="grid gap-4 sm:grid-cols-2">{T({ name: "storeName", label: "Store name" })}{T({ name: "tagline", label: "Tagline" })}</div>
        <div>
          <label htmlFor="announcements" className="label">Announcement bar messages</label>
          <textarea id="announcements" name="announcements" rows={3} defaultValue={s.announcements.join("\n")} className="input py-3" />
          <p className="mt-1 text-xs text-muted">One message per line. They rotate at the top of every page. Leave empty to hide the bar.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="logo" className="label">Website logo</label>
            <input id="logo" type="file" name="logo" accept="image/png,image/webp,image/jpeg" className="text-sm" />
            <p className="mt-1 text-xs text-muted">{s.logoUrl ? "A custom logo is set." : "Using the built-in Falaq Collection logo."} Transparent PNG, about 600×180.</p>
          </div>
          {s.logoUrl && <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="removeLogo" className="size-4 accent-plum" /> Remove custom logo</label>}
        </div>
      </Section>

      <Section title="Contact & WhatsApp" desc="Shown in the footer and contact page. The WhatsApp button appears on every page only when a number is set.">
        <div className="grid gap-4 sm:grid-cols-2">
          {T({ name: "whatsappNumber", label: "WhatsApp business number", placeholder: "0300 1234567", hint: "Customers' messages go to this number. Leave empty to hide the WhatsApp chat button." })}
          {T({ name: "whatsappGreeting", label: "WhatsApp first message", placeholder: "Assalam o Alaikum! I'd like some help with shopping at Falaq Collection.", hint: "Pre-filled when a customer taps the chat button. On product pages the product name and link are added." })}
          {T({ name: "phone", label: "Phone" })}
          {T({ name: "email", label: "Email", type: "email" })}
          {T({ name: "address", label: "Address" })}
        </div>
      </Section>

      <Section title="Social media" desc="Add or remove any platform. Icons appear in this order on the website.">
        <SocialLinksEditor initial={readSocialLinks(s.socialLinks)} error={e.socialLinks} />
      </Section>

      <Section title="Delivery">
        <div className="grid gap-4 sm:grid-cols-2">
          {T({ name: "deliveryFee", label: "Delivery charge (Rs.)", type: "number" })}
          {T({ name: "freeDeliveryThreshold", label: "Free delivery on orders over (Rs.)", type: "number", hint: "Leave empty to always charge delivery." })}
          {T({ name: "deliveryInfo", label: "Delivery note on product pages" })}
          {T({ name: "returnInfo", label: "Return note on product pages" })}
        </div>
      </Section>

      <Section title="Payment methods" desc="A method appears at checkout only when it is switched on and its account details are filled in.">
        <div className="space-y-3 rounded-sm border border-line p-4">{C({ name: "codEnabled", label: "Cash on Delivery" })}</div>
        <div className="space-y-3 rounded-sm border border-line p-4">
          {C({ name: "bankEnabled", label: "Bank transfer" })}
          <div className="grid gap-4 sm:grid-cols-2">{T({ name: "bankName", label: "Bank name" })}{T({ name: "bankAccountTitle", label: "Account title" })}{T({ name: "bankAccountNumber", label: "Account number" })}{T({ name: "bankIban", label: "IBAN" })}</div>
        </div>
        <div className="space-y-3 rounded-sm border border-line p-4">
          {C({ name: "easypaisaEnabled", label: "Easypaisa (manual transfer)" })}
          <div className="grid gap-4 sm:grid-cols-2">{T({ name: "easypaisaTitle", label: "Account title" })}{T({ name: "easypaisaNumber", label: "Easypaisa number" })}</div>
        </div>
        <div className="space-y-3 rounded-sm border border-line p-4">
          {C({ name: "jazzcashEnabled", label: "JazzCash (manual transfer)" })}
          <div className="grid gap-4 sm:grid-cols-2">{T({ name: "jazzcashTitle", label: "Account title" })}{T({ name: "jazzcashNumber", label: "JazzCash number" })}</div>
        </div>
        <p className="rounded-sm bg-ivory p-3 text-xs text-muted">Online card payment: {gatewayConfigured ? "a payment gateway is configured on the server." : "not configured. It stays hidden until gateway credentials are added to the server environment (see README)."}</p>
      </Section>

      <Section title="Website content" desc="Use “## ” at the start of a line for a heading and a blank line between paragraphs.">
        {A({ name: "aboutText", label: "About Falaq Collection" })}
        {A({ name: "shippingPolicy", label: "Shipping policy" })}
        {A({ name: "returnPolicy", label: "Return & exchange policy" })}
        {A({ name: "privacyPolicy", label: "Privacy policy" })}
        {A({ name: "termsText", label: "Terms & conditions" })}
      </Section>

      <Section title="Analytics & search" desc="Tracking loads only after an ID is entered here. Verification codes are the content value of each site's HTML meta tag method.">
        <div className="grid gap-4 sm:grid-cols-3">
          {T({ name: "gaMeasurementId", label: "Google Analytics 4 ID", placeholder: "G-XXXXXXXXXX" })}
          {T({ name: "metaPixelId", label: "Meta (Facebook) Pixel ID", placeholder: "123456789012345" })}
          {T({ name: "gscVerification", label: "Google Search Console code" })}
          {T({ name: "bingVerification", label: "Bing Webmaster code", hint: "From the msvalidate.01 meta tag." })}
          {T({ name: "facebookDomainVerification", label: "Facebook domain verification", hint: "From Meta Business Settings > Brand safety > Domains." })}
          {T({ name: "pinterestVerification", label: "Pinterest verification code", hint: "From the p:domain_verify meta tag." })}
        </div>
        <div className="space-y-1 rounded-sm bg-ivory p-3 text-xs text-muted">
          <p><span className="font-semibold text-charcoal">Sitemap</span> (submit in Google Search Console and Bing): <a href={`${siteUrl}/sitemap.xml`} target="_blank" rel="noopener noreferrer" className="underline">{siteUrl}/sitemap.xml</a></p>
          <p><span className="font-semibold text-charcoal">Product feed</span> (for Google Merchant Center free listings and Facebook/Instagram Shop catalog): <a href={`${siteUrl}/feed.xml`} target="_blank" rel="noopener noreferrer" className="underline">{siteUrl}/feed.xml</a></p>
          <p><span className="font-semibold text-charcoal">Robots</span>: <a href={`${siteUrl}/robots.txt`} target="_blank" rel="noopener noreferrer" className="underline">{siteUrl}/robots.txt</a></p>
        </div>
      </Section>

      <div className="card sticky bottom-4 flex items-center gap-4 p-4">
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save settings"}</button>
        {state.message && <p className={`text-sm ${state.ok ? "text-success" : "text-danger"}`} role="status">{state.message}</p>}
        {!state.message && Object.keys(e).length > 0 && <p className="text-sm text-danger">{Object.values(e)[0]}</p>}
      </div>
    </form>
  );
}
