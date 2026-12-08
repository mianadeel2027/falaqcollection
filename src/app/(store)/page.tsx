import Link from "next/link";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { getNavCategories, productsFor, newArrivalSince } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import SectionHeading from "@/components/store/SectionHeading";
import ProductGrid from "@/components/store/ProductGrid";
import ProductCard from "@/components/store/ProductCard";
import Rating from "@/components/store/Rating";
import NewsletterForm from "@/components/store/NewsletterForm";
import { BadgeCheck, Wallet, ShieldCheck, Truck, Headphones, InstagramIcon } from "@/components/ui/icons";

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const recent = newArrivalSince();
  const [s, categories, hero, promo, newArrivals, ladies, gents, bedroom, bestSellers, testimonials, insta] = await Promise.all([
    getSettings(),
    getNavCategories(),
    db.banner.findFirst({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.banner.findFirst({ where: { placement: "PROMO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    productsFor({ createdAt: { gte: recent } }, 8),
    productsFor({ category: { kind: "LADIES" } }, 4, [{ isFeatured: "desc" }, { createdAt: "desc" }]),
    productsFor({ category: { kind: "GENTS" } }, 4, [{ isFeatured: "desc" }, { createdAt: "desc" }]),
    productsFor({ category: { kind: { in: ["BEDDING", "RAZAI", "BED_COVER", "HOME"] } } }, 4, [{ isFeatured: "desc" }, { createdAt: "desc" }]),
    productsFor({ isBestSeller: true }, 8, [{ soldCount: "desc" }]),
    db.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    db.instagramPost.findMany({ orderBy: { sortOrder: "asc" }, take: 6 }),
  ]);
  const catHref = (kind: string) => {
    const c = categories.find((x) => x.slug.startsWith(kind));
    return c ? `/collections/${c.slug}` : "/shop";
  };

  return (
    <>
      {/* C. Hero */}
      {hero && (
        <section className="relative isolate overflow-hidden bg-plum text-ivory" aria-labelledby="hero-title">
          {hero.image && <Img src={hero.image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-60" />}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal/70 via-charcoal/35 to-transparent" />
          <div className="container-x flex min-h-[78svh] items-end pb-14 sm:min-h-[70vh] sm:items-center sm:pb-0 lg:min-h-[620px]">
            <div className="max-w-xl animate-fade-in">
              <p className="eyebrow mb-4 text-gold">Falaq Collection · {s.tagline}</p>
              <h1 id="hero-title" className="font-display text-[2.6rem] leading-[1.05] font-semibold sm:text-6xl lg:text-7xl">{hero.title}</h1>
              {hero.subtitle && <p className="mt-5 max-w-md text-base leading-relaxed text-ivory/85 sm:text-lg">{hero.subtitle}</p>}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {hero.ctaLabel && hero.ctaHref && <Link href={hero.ctaHref} className="btn-light">{hero.ctaLabel}</Link>}
                {hero.cta2Label && hero.cta2Href && <Link href={hero.cta2Href} className="btn-ghost-light">{hero.cta2Label}</Link>}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* D. Shop by category */}
      <section className="container-x py-16 sm:py-20" aria-labelledby="cats-title">
        <SectionHeading eyebrow="Shop by category" title="Find what you love" center id="cats-title" />
        <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-5">
          {categories.map((c) => (
            <li key={c.id} className="w-[62%] shrink-0 snap-start sm:w-auto">
              <Link href={`/collections/${c.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-rose-soft">
                  {c.image && <Img src={c.image} alt={c.name} fill sizes="(max-width: 640px) 62vw, (max-width: 1024px) 33vw, 20vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-4 pt-16">
                    <h3 className="font-display text-2xl font-semibold text-ivory">{c.name}</h3>
                    <span className="mt-1 inline-block text-xs tracking-[0.2em] text-ivory/85 uppercase">Shop now</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* E. New arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-white py-16 sm:py-20" aria-labelledby="new-title">
          <div className="container-x">
            <SectionHeading eyebrow="Just landed" title="New Arrivals" href="/new-arrivals" id="new-title" />
            <ProductGrid products={newArrivals} />
          </div>
        </section>
      )}

      {/* F. Featured collections */}
      <section className="container-x space-y-20 py-16 sm:py-20" aria-label="Featured collections">
        {[
          { title: "Ladies Collection", eyebrow: "For her", items: ladies, href: catHref("ladies") },
          { title: "Gents Collection", eyebrow: "For him", items: gents, href: catHref("gents") },
          { title: "Bedroom Collection", eyebrow: "For your home", items: bedroom, href: catHref("bed") },
        ]
          .filter((x) => x.items.length)
          .map((col) => (
            <div key={col.title}>
              <SectionHeading eyebrow={col.eyebrow} title={col.title} href={col.href} linkLabel="Shop the collection" />
              <ProductGrid products={col.items} />
            </div>
          ))}
      </section>

      {/* G. Promotional banner */}
      {promo && (
        <section className="relative isolate overflow-hidden bg-plum-deep text-ivory" aria-labelledby="promo-title">
          {promo.image && <Img src={promo.image} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-60" />}
          <div className="container-x py-20 text-center sm:py-28">
            <p className="eyebrow text-gold">Limited time</p>
            <h2 id="promo-title" className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{promo.title}</h2>
            {promo.subtitle && <p className="mx-auto mt-4 max-w-lg text-ivory/85">{promo.subtitle}</p>}
            {promo.ctaLabel && promo.ctaHref && <Link href={promo.ctaHref} className="btn-gold mt-8">{promo.ctaLabel}</Link>}
          </div>
        </section>
      )}

      {/* H. Best sellers */}
      {bestSellers.length > 0 && (
        <section className="container-x py-16 sm:py-20" aria-labelledby="best-title">
          <SectionHeading eyebrow="Customer favourites" title="Best Sellers" href="/best-sellers" id="best-title" />
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {bestSellers.map((p) => (
              <li key={p.id} className="w-[64%] shrink-0 snap-start sm:w-auto"><ProductCard p={p} /></li>
            ))}
          </ul>
        </section>
      )}

      {/* I. Why shop with us */}
      <section className="border-y border-line bg-white py-14" aria-labelledby="why-title">
        <div className="container-x">
          <h2 id="why-title" className="sr-only">Why shop with us</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 text-center sm:grid-cols-3 lg:grid-cols-5">
            {[
              { Icon: BadgeCheck, t: "Quality Products", d: "Fabrics checked piece by piece" },
              { Icon: Wallet, t: "Affordable Prices", d: "Premium feel, fair prices" },
              { Icon: ShieldCheck, t: "Secure Payments", d: "Cash on delivery available" },
              { Icon: Truck, t: "Nationwide Delivery", d: "To your door across Pakistan" },
              { Icon: Headphones, t: "Customer Support", d: "Real people on WhatsApp" },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="flex flex-col items-center gap-2 last:col-span-2 sm:last:col-span-1">
                <span className="grid size-14 place-items-center rounded-full bg-rose-soft text-plum"><Icon className="size-6" strokeWidth={1.5} /></span>
                <h3 className="font-display text-lg font-semibold text-plum">{t}</h3>
                <p className="text-sm text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* J. Customer reviews */}
      {testimonials.length > 0 && (
        <section className="container-x py-16 sm:py-20" aria-labelledby="reviews-title">
          <SectionHeading eyebrow="Kind words" title="What our customers say" center id="reviews-title" />
          <ul className="grid gap-5 md:grid-cols-3">
            {testimonials.map((t) => (
              <li key={t.id} className="card flex flex-col p-7">
                <Rating value={t.rating} />
                <blockquote className="mt-4 flex-1 font-display text-xl leading-snug text-charcoal italic">“{t.text}”</blockquote>
                <p className="mt-5 text-sm font-medium">{t.name}{t.city && <span className="font-normal text-muted"> · {t.city}</span>}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* K. Instagram */}
      {insta.length > 0 && (
        <section className="bg-white py-16 sm:py-20" aria-labelledby="insta-title">
          <div className="container-x">
            <SectionHeading eyebrow="@falaqcollection" title="Follow our story" center id="insta-title" />
            <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-3">
              {insta.map((p) => {
                const inner = (
                  <div className="relative aspect-square overflow-hidden rounded-card bg-rose-soft">
                    <Img src={p.image} alt={p.alt ?? "Falaq Collection on Instagram"} fill sizes="(max-width: 640px) 33vw, 16vw" className="object-cover transition-transform duration-500 hover:scale-105" />
                  </div>
                );
                const href = p.link || s.instagramUrl;
                return <li key={p.id}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}</li>;
              })}
            </ul>
            {s.instagramUrl && (
              <div className="mt-8 text-center">
                <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline"><InstagramIcon /> Follow Us</a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* L. Newsletter */}
      <section className="container-x py-16 sm:py-20" aria-labelledby="nl-title">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Stay in touch</p>
          <h2 id="nl-title" className="section-title mt-2">Be the first to see new collections</h2>
          <p className="mt-3 text-muted">Subscribe for new arrivals, seasonal sales and exclusive offers.</p>
          <div className="mx-auto mt-7 max-w-lg"><NewsletterForm id="home-newsletter" /></div>
          <p className="urdu mt-6 text-lg text-plum" lang="ur">ہر دھاگے میں نفاست</p>
        </div>
      </section>
    </>
  );
}
