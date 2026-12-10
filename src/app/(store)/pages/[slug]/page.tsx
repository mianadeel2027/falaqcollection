import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSettings, whatsappLink, type StoreSettings } from "@/lib/settings";
import RichText from "@/components/store/RichText";
import Breadcrumbs from "@/components/store/Breadcrumbs";
import { Mail, Phone, MapPin, WhatsAppIcon } from "@/components/ui/icons";
import SocialIcons from "@/components/store/SocialIcons";
import { readSocialLinks } from "@/lib/social";

const PAGES: Record<string, { title: string; field?: keyof StoreSettings; description: string }> = {
  about: { title: "About Falaq Collection", field: "aboutText", description: "The story behind Falaq Collection, a Pakistani online store for fashion and home textiles." },
  "shipping-policy": { title: "Shipping Policy", field: "shippingPolicy", description: "Delivery areas, timelines and charges for Falaq Collection orders across Pakistan." },
  "return-policy": { title: "Return & Exchange Policy", field: "returnPolicy", description: "How to exchange or return a Falaq Collection order." },
  "privacy-policy": { title: "Privacy Policy", field: "privacyPolicy", description: "How Falaq Collection collects and uses your information." },
  terms: { title: "Terms & Conditions", field: "termsText", description: "Terms and conditions for shopping at Falaq Collection." },
  contact: { title: "Contact Us", description: "Contact Falaq Collection customer support by WhatsApp, phone or email." },
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = PAGES[(await params).slug];
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/pages/${(await params).slug}` } };
}

export default async function InfoPage({ params }: Props) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  const s = await getSettings();
  const text = page.field ? String(s[page.field] ?? "") : "";
  const wa = whatsappLink(s, "Assalam o Alaikum! I need some help.");
  return (
    <div className="container-x max-w-3xl py-10 sm:py-14">
      <Breadcrumbs items={[{ name: page.title, href: `/pages/${slug}` }]} />
      <h1 className="mt-5 font-display text-4xl font-semibold text-plum sm:text-5xl">{page.title}</h1>
      <div className="mt-8">
        {slug === "contact" ? (
          <div className="space-y-6">
            <p className="text-muted">We&apos;re happy to help with orders, sizing, exchanges or anything else.</p>
            <ul className="grid gap-4 sm:grid-cols-2">
              {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-3 p-5 hover:shadow-md"><WhatsAppIcon className="size-6 text-[#25D366]" /><span><span className="block font-medium">WhatsApp</span><span className="text-sm text-muted">Fastest response</span></span></a></li>}
              {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="card flex items-center gap-3 p-5 hover:shadow-md"><Phone className="size-6 text-plum" /><span><span className="block font-medium">Call us</span><span className="text-sm text-muted">{s.phone}</span></span></a></li>}
              {s.email && <li><a href={`mailto:${s.email}`} className="card flex items-center gap-3 p-5 hover:shadow-md"><Mail className="size-6 text-plum" /><span><span className="block font-medium">Email</span><span className="text-sm text-muted">{s.email}</span></span></a></li>}
              {s.address && <li className="card flex items-center gap-3 p-5"><MapPin className="size-6 text-plum" /><span className="text-sm">{s.address}</span></li>}
            </ul>
            {!wa && !s.phone && !s.email && <p className="card p-5 text-muted">Contact details will be published here soon.</p>}
            {readSocialLinks(s.socialLinks).length > 0 && (
              <div>
                <h2 className="mb-3 font-display text-2xl font-semibold text-plum">Follow us</h2>
                <SocialIcons links={readSocialLinks(s.socialLinks)} linkClassName="grid size-11 place-items-center rounded-full border border-line text-plum transition-colors hover:border-plum hover:bg-plum hover:text-ivory" />
              </div>
            )}
          </div>
        ) : text ? (
          <RichText text={text} />
        ) : (
          <p className="text-muted">This page is being updated. Please check back soon.</p>
        )}
      </div>
    </div>
  );
}
