import Link from "next/link";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";
import type { StoreSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/settings";
import { FacebookIcon, InstagramIcon, TiktokIcon, YoutubeIcon, WhatsAppIcon, Mail, Phone, MapPin } from "@/components/ui/icons";

export default function Footer({ s, categories }: { s: StoreSettings; categories: { name: string; slug: string }[] }) {
  const wa = whatsappLink(s, "Assalam o Alaikum! I have a question about Falaq Collection.");
  const socials = [
    { href: s.facebookUrl, label: "Facebook", Icon: FacebookIcon },
    { href: s.instagramUrl, label: "Instagram", Icon: InstagramIcon },
    { href: s.youtubeUrl, label: "YouTube", Icon: YoutubeIcon },
    { href: s.tiktokUrl, label: "TikTok", Icon: TiktokIcon },
  ].filter((x): x is typeof x & { href: string } => Boolean(x.href));
  const heading = "mb-4 font-display text-xl font-semibold text-gold";
  const link = "text-sm text-ivory/80 transition-colors hover:text-gold";

  return (
    <footer className="text-ivory">
      {/* Newsletter band */}
      <div className="bg-plum">
        <div className="container-x grid gap-5 py-8 md:grid-cols-[1fr_minmax(0,1.1fr)] md:items-center md:gap-10">
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold/20 text-gold"><Mail className="size-6" strokeWidth={1.5} /></span>
            <div>
              <h2 className="font-display text-2xl font-semibold">Subscribe to our newsletter</h2>
              <p className="text-sm text-ivory/75">Get exclusive offers and the latest updates.</p>
            </div>
          </div>
          <NewsletterForm tone="dark" id="footer-newsletter" />
        </div>
      </div>

      <div className="bg-plum-deep">
        <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr_1.1fr]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo variant="dark" className="h-14 w-auto" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/70">
              {s.aboutText ? s.aboutText.split("\n")[0].slice(0, 200) : "Fashion and home textiles chosen with care, delivered across Pakistan."}
            </p>
            <p className="urdu mt-2 text-lg text-gold" lang="ur">ہر دھاگے میں نفاست</p>
          </div>

          <div>
            <h3 className={heading}>Quick Links</h3>
            <ul className="space-y-2.5">
              <li><Link href="/" className={link}>Home</Link></li>
              <li><Link href="/pages/about" className={link}>About Us</Link></li>
              <li><Link href="/pages/contact" className={link}>Contact Us</Link></li>
              <li><Link href="/account" className={link}>Track Order</Link></li>
              <li><Link href="/new-arrivals" className={link}>New Arrivals</Link></li>
              <li><Link href="/sale" className={link}>Sale</Link></li>
            </ul>
          </div>

          <div>
            <h3 className={heading}>Our Collections</h3>
            <ul className="space-y-2.5">
              {categories.map((c) => (
                <li key={c.slug}><Link href={`/collections/${c.slug}`} className={link}>{c.name}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={heading}>Customer Care</h3>
            <ul className="space-y-2.5">
              <li><Link href="/pages/shipping-policy" className={link}>Shipping Info</Link></li>
              <li><Link href="/pages/return-policy" className={link}>Return Policy</Link></li>
              <li><Link href="/pages/privacy-policy" className={link}>Privacy Policy</Link></li>
              <li><Link href="/pages/terms" className={link}>Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h3 className={heading}>{socials.length ? "Follow Us" : "Get in Touch"}</h3>
            {socials.length > 0 && (
              <ul className="mb-5 flex gap-2" aria-label="Social media">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full border border-ivory/40 text-ivory transition-colors hover:border-gold hover:text-gold">
                      <Icon />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <ul className="space-y-3 text-sm text-ivory/80">
              {wa && (
                <li><a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold"><WhatsAppIcon className="size-4 text-gold" /> WhatsApp us</a></li>
              )}
              {s.phone && (
                <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-gold"><Phone className="size-4 text-gold" /> {s.phone}</a></li>
              )}
              {s.email && (
                <li><a href={`mailto:${s.email}`} className="inline-flex items-center gap-2 break-all hover:text-gold"><Mail className="size-4 shrink-0 text-gold" /> {s.email}</a></li>
              )}
              {s.address && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {s.address}</li>}
              {!wa && !s.phone && !s.email && !socials.length && <li><Link href="/pages/contact" className="hover:text-gold">Contact us</Link></li>}
            </ul>
          </div>
        </div>

        <div className="border-t border-ivory/15">
          <div className="container-x flex flex-col items-center gap-2 py-5 text-xs text-ivory/65 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} {s.storeName}. All rights reserved.</p>
            <span aria-hidden="true" className="hidden text-gold sm:block">✦</span>
            <p>Cash on Delivery available across Pakistan</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
