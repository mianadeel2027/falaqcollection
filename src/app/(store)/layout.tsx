import AnnouncementBar from "@/components/store/AnnouncementBar";
import Header from "@/components/store/Header";
import Footer from "@/components/store/Footer";
import WhatsAppFab from "@/components/store/WhatsAppFab";
import Analytics from "@/components/store/Analytics";
import JsonLd from "@/components/store/JsonLd";
import { StoreProvider } from "@/components/store/StoreProvider";
import { getSettings, siteUrl } from "@/lib/settings";
import { getNavCategories } from "@/lib/catalog";
import { toWaNumber } from "@/lib/format";
import { readSocialLinks } from "@/lib/social";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [s, categories] = await Promise.all([getSettings(), getNavCategories()]);
  const nav = [
    { label: "Home", href: "/" },
    ...categories.map((c) => ({ label: c.name, href: `/collections/${c.slug}` })),
    { label: "New Arrivals", href: "/new-arrivals" },
    { label: "Sale", href: "/sale", accent: true },
  ];
  const url = siteUrl();
  const sameAs = readSocialLinks(s.socialLinks).filter((l) => l.platform !== "whatsapp" && l.platform !== "other").map((l) => l.url);
  return (
    <StoreProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <AnnouncementBar messages={s.announcements} />
      <Header nav={nav} logoUrl={s.logoUrl} />
      <main id="main">{children}</main>
      <Footer s={s} categories={categories} />
      <WhatsAppFab number={s.whatsappNumber ? toWaNumber(s.whatsappNumber) : null} siteUrl={url} storeName={s.storeName} greeting={s.whatsappGreeting} />
      <Analytics gaId={s.gaMeasurementId} pixelId={s.metaPixelId} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: s.storeName,
          url,
          logo: `${url}/brand/falaq-icon-light.svg`,
          slogan: s.tagline,
          ...(sameAs.length ? { sameAs } : {}),
          ...(s.phone || s.email
            ? { contactPoint: { "@type": "ContactPoint", contactType: "customer service", areaServed: "PK", availableLanguage: ["en", "ur"], ...(s.phone ? { telephone: s.phone } : {}), ...(s.email ? { email: s.email } : {}) } }
            : {}),
        }}
      />
    </StoreProvider>
  );
}
