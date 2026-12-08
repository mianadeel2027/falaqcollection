import Link from "next/link";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import type { StoreSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, TiktokIcon, YoutubeIcon, WhatsAppIcon, Mail, Phone, MapPin } from "@/components/ui/icons";

export default function Footer({ s, categories }: { s: StoreSettings; categories: { name: string; slug: string }[] }) {
  const wa = whatsappLink(s, "Assalam o Alaikum! I have a question about Falaq Collection.");
  const socials = [
    { href: s.instagramUrl, label: "Instagram", Icon: InstagramIcon },
    { href: s.facebookUrl, label: "Facebook", Icon: FacebookIcon },
    { href: s.tiktokUrl, label: "TikTok", Icon: TiktokIcon },
    { href: s.youtubeUrl, label: "YouTube", Icon: YoutubeIcon },
  ].filter((x): x is typeof x & { href: string } => Boolean(x.href));
  const heading = "mb-4 text-[11px] font-semibold tracking-[0.26em] text-gold uppercase";
  const link = "text-sm text-ivory/80 transition-colors hover:text-ivory";

  return (
    <footer className="bg-charcoal text-ivory">
      <div className="border-b border-ivory/10">
        <div className="container-x grid gap-6 py-10 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Join the Falaq circle</h2>
            <p className="mt-1 text-sm text-ivory/70">New collections, seasonal offers and styling notes, a few times a month.</p>
          </div>
          <NewsletterForm tone="dark" id="footer-newsletter" />
        </div>
      </div>

      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo variant="dark" className="h-12 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/70">
            {s.aboutText ? s.aboutText.split("\n")[0].slice(0, 220) : "Fashion and home textiles chosen with care, delivered across Pakistan."}
          </p>
          <p className="mt-3 font-display text-lg text-gold italic">{s.tagline}</p>
        </div>

        <div>
          <h3 className={heading}>Shop</h3>
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/collections/${c.slug}`} className={link}>{c.name}</Link></li>
            ))}
            <li><Link href="/new-arrivals" className={link}>New Arrivals</Link></li>
            <li><Link href="/sale" className={link}>Sale</Link></li>
          </ul>
        </div>

        <div>
          <h3 className={heading}>Customer care</h3>
          <ul className="space-y-2.5">
            <li><Link href="/pages/about" className={link}>About Falaq Collection</Link></li>
            <li><Link href="/account" className={link}>Track your order</Link></li>
            <li><Link href="/pages/shipping-policy" className={link}>Shipping Policy</Link></li>
            <li><Link href="/pages/return-policy" className={link}>Return &amp; Exchange Policy</Link></li>
            <li><Link href="/pages/privacy-policy" className={link}>Privacy Policy</Link></li>
            <li><Link href="/pages/terms" className={link}>Terms &amp; Conditions</Link></li>
            <li><Link href="/pages/contact" className={link}>Contact us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className={heading}>Get in touch</h3>
          <ul className="space-y-3 text-sm text-ivory/80">
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-ivory">
                  <WhatsAppIcon className="size-4 text-gold" /> WhatsApp us
                </a>
              </li>
            )}
            {s.phone && (
              <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-ivory"><Phone className="size-4 text-gold" /> {s.phone}</a></li>
            )}
            {s.email && (
              <li><a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 hover:text-ivory"><Mail className="size-4 text-gold" /> {s.email}</a></li>
            )}
            {s.address && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {s.address}</li>}
            {!wa && !s.phone && !s.email && <li><Link href="/pages/contact" className="hover:text-ivory">Contact details coming soon</Link></li>}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-2" aria-label="Social media">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-ivory/20 text-ivory/80 transition-colors hover:border-gold hover:text-gold">
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s.storeName}. All rights reserved.</p>
          <p>Secure shopping across Pakistan · Cash on Delivery available</p>
        </div>
      </div>
    </footer>
  );
}
