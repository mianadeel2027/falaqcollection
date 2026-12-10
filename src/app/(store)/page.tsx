import Link from "next/link";
import Img from "@/components/ui/Img";
import { db } from "@/lib/db";
import { getNavCategories, productsFor, productCardSelect, type ProductCardData } from "@/lib/catalog";
import { getSettings, whatsappLink } from "@/lib/settings";
import ProductGrid from "@/components/store/ProductGrid";
import ProductCard from "@/components/store/ProductCard";
import Rating from "@/components/store/Rating";
import HeroSlider, { type HeroSlide } from "@/components/store/HeroSlider";
import { ShieldCheck, Truck, Headphones, Banknote, ArrowRight, WhatsAppIcon } from "@/components/ui/icons";

export const metadata = { alternates: { canonical: "/" } };

/** Section title with gold rules on both sides, as in the brand mockup. */
function RuledTitle({ id, children, sub }: { id: string; children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-8 text-center sm:mb-10">
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <span aria-hidden="true" className="h-px max-w-40 flex-1 bg-gradient-to-r from-transparent to-gold" />
        <h2 id={id} className="font-display text-3xl font-semibold text-plum sm:text-4xl">{children}</h2>
        <span aria-hidden="true" className="h-px max-w-40 flex-1 bg-gradient-to-l from-transparent to-gold" />
      </div>
      {sub && <p className="mt-2 text-sm text-muted">{sub}</p>}
    </div>
  );
}

/** One product from each category in turn, so the home page shows the range rather than one category. */
function mixByCategory(products: ProductCardData[], take: number) {
  const byCat = new Map<string, ProductCardData[]>();
  for (const p of products) byCat.set(p.category.slug, [...(byCat.get(p.category.slug) ?? []), p]);
  const lists = [...byCat.values()];
  const out: ProductCardData[] = [];
  for (let r = 0; out.length < take && lists.some((l) => l[r]); r++) for (const l of lists) if (l[r] && out.length < take) out.push(l[r]);
  return out;
}

export default async function HomePage() {
  const s = await getSettings();
  const count = Math.min(Math.max(s.homeSectionCount, 4), 16);
  const [allCategories, heroBanners, promo, featured, pool, onSale, newArrivals, testimonials, insta] = await Promise.all([
    getNavCategories(),
    db.banner.findMany({ where: { placement: "HERO", isActive: true }, orderBy: { sortOrder: "asc" }, take: 5 }),
    db.banner.findFirst({ where: { placement: "PROMO", isActive: true }, orderBy: { sortOrder: "asc" } }),
    productsFor({ isFeatured: true }, count, [{ updatedAt: "desc" }]),
    db.product.findMany({ where: { isActive: true, category: { isActive: true }, stock: { gt: 0 } }, select: productCardSelect, orderBy: [{ createdAt: "desc" }], take: 80 }),
    s.homeSaleOn
      ? productsFor({ OR: [{ salePrice: { not: null } }, { isBestSeller: true }] }, count, [{ isBestSeller: "desc" }, { soldCount: "desc" }, { updatedAt: "desc" }])
      : Promise.resolve([]),
    s.homeNewOn ? productsFor({}, count * 2, [{ createdAt: "desc" }]) : Promise.resolve([]),
    db.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    db.instagramPost.findMany({ orderBy: { sortOrder: "asc" }, take: 6 }),
  ]);

  const categories = allCategories.filter((c) => c.showOnHome);

  // Featured: products ticked "Featured on homepage" first, topped up with a mix across categories.
  const curated = s.homeFeaturedOn ? [...featured] : [];
  if (s.homeFeaturedOn) for (const p of mixByCategory(pool, count * 2)) if (curated.length < count && !curated.some((x) => x.id === p.id)) curated.push(p);
  // Top sale: products with a sale price or ticked "Best seller". Hidden when there are none.
  const sale = onSale.filter((p) => p.salePrice != null || p.isBestSeller);
  // New arrivals: newest first, skipping ones already shown above.
  const shown = new Set([...curated, ...sale].map((p) => p.id));
  const fresh = [...newArrivals.filter((p) => !shown.has(p.id)), ...newArrivals.filter((p) => shown.has(p.id))].slice(0, Math.min(count, 8));

  // Hero: admin slides when set, otherwise the designed default slides in public/hero.
  const withImg = categories.filter((c) => c.image);
  const linkFor = (re: RegExp) => {
    const slugs = allCategories.filter((c) => re.test(c.slug)).map((c) => c.slug);
    return slugs.length === 1 ? `/collections/${slugs[0]}` : slugs.length ? `/shop?category=${slugs.join(",")}` : null;
  };
  const homeLink = linkFor(/curtain|cushion/);
  const towelLink = linkFor(/towel/);
  const slides: HeroSlide[] = heroBanners.length
    ? heroBanners.map((b, k) => ({ id: b.id, title: b.title, subtitle: b.subtitle, image: b.image ?? withImg[k % Math.max(withImg.length, 1)]?.image, ctaLabel: b.ctaLabel, ctaHref: b.ctaHref }))
    : [
        { id: "tagline", eyebrow: "The new season edition", title: s.tagline, subtitle: "Discover timeless fashion & comfort", image: "/hero/hero-fashion.webp", ctaLabel: "Shop the collection", ctaHref: "/shop" },
        ...(homeLink ? [{ id: "home", eyebrow: "Home & living", title: "Dress Your Home in Elegance", subtitle: "Curtains and cushions chosen with care", image: "/hero/hero-home.webp", ctaLabel: "Shop home", ctaHref: homeLink }] : []),
        ...(towelLink ? [{ id: "towels", eyebrow: "Everyday comfort", title: "Soft Towels, Warm Welcomes", subtitle: "Plush cotton sets for the whole family", image: "/hero/hero-towels.webp", ctaLabel: "Shop towels", ctaHref: towelLink }] : []),
      ];

  // Promo: admin banner when set, otherwise a home-living highlight.
  const homeCat = categories.find((c) => c.kind === "HOME" && c.image && /cushion/i.test(c.slug)) ?? categories.find((c) => (c.kind === "HOME" || c.kind === "BED_COVER") && c.image);
  const promoData = promo
    ? { title: promo.title, subtitle: promo.subtitle, image: promo.image, ctaLabel: promo.ctaLabel ?? "Shop now", ctaHref: promo.ctaHref ?? "/shop" }
    : homeCat
      ? { title: "A little luxury for every home", subtitle: homeCat.description, image: homeCat.image, ctaLabel: "Shop home collection", ctaHref: `/collections/${homeCat.slug}` }
      : null;

  const wa = whatsappLink(s, "Assalam o Alaikum! I'd like some help with shopping at Falaq Collection.");
  const trust = [
    ...(s.codEnabled ? [{ Icon: Banknote, t: "Cash on Delivery", d: "Pay when your parcel arrives" }] : []),
    { Icon: ShieldCheck, t: "Secure Payments", d: "Safe and simple checkout" },
    { Icon: Truck, t: "Nationwide Shipping", d: "To your door across Pakistan" },
    wa ? { Icon: WhatsAppIcon, t: "WhatsApp Support", d: "Real people, quick replies", href: wa } : { Icon: Headphones, t: "Customer Support", d: "We are here to help" },
  ];

  return (
    <>
      <HeroSlider slides={slides} />

      {/* Shop by category */}
      {categories.length > 0 && (
        <section className="container-x pt-10 pb-4 sm:pt-14" aria-labelledby="cats-title">
          <h2 id="cats-title" className="sr-only">Shop by category</h2>
          <ul className="flex flex-wrap justify-center gap-2.5 sm:gap-4">
            {categories.map((c) => (
              <li key={c.id} className="basis-[calc((100%-1.25rem)/3)] sm:basis-[calc((100%-2rem)/3)] lg:basis-[calc((100%-4rem)/5)]">
                <Link href={`/collections/${c.slug}`} className="group block overflow-hidden rounded-lg border border-line/80 bg-white shadow-soft">
                  <div className="relative aspect-square overflow-hidden bg-rose-soft sm:aspect-[5/4]">
                    {c.image && <Img src={c.image} alt="" fill sizes="(max-width: 640px) 33vw, (max-width: 1024px) 33vw, 20vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />}
                  </div>
                  <p className="flex min-h-12 items-center justify-center bg-plum px-2 py-2 text-center text-[12px] leading-tight font-medium text-ivory transition-colors group-hover:bg-plum-deep sm:min-h-14 sm:px-3 sm:font-display sm:text-lg sm:font-semibold">
                    {c.name}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Curated for you */}
      {curated.length > 0 && (
        <section className="container-x py-12 sm:py-16" aria-labelledby="curated-title">
          <RuledTitle id="curated-title">{s.homeFeaturedTitle}</RuledTitle>
          <ProductGrid products={curated} priorityCount={2} />
          <div className="mt-10 text-center">
            <Link href="/shop" className="btn-outline rounded-full px-8">View all products <ArrowRight className="size-4" /></Link>
          </div>
        </section>
      )}

      {/* Promo banner */}
      {promoData && (
        <section className="bg-gradient-to-r from-rose-soft/80 via-ivory to-rose-soft/80" aria-labelledby="promo-title">
          <div className="container-x grid items-center gap-6 py-10 md:grid-cols-2 md:gap-12 md:py-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg md:aspect-auto md:h-80 md:rounded-none">
              {promoData.image && <Img src={promoData.image} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />}
            </div>
            <div className="text-center md:py-10 md:text-left">
              <h2 id="promo-title" className="font-display text-4xl leading-[1.08] font-semibold text-plum italic sm:text-5xl">{promoData.title}</h2>
              {promoData.subtitle && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal/80 max-md:mx-auto">{promoData.subtitle}</p>}
              <Link href={promoData.ctaHref} className="btn-outline mt-6 rounded-full px-7">{promoData.ctaLabel} <ArrowRight className="size-4" /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Trust strip */}
      <section className="border-b border-line bg-white" aria-label="Why shop with us">
        <ul className="container-x grid grid-cols-2 gap-y-6 py-7 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {trust.map(({ Icon, t, d, ...rest }) => {
            const inner = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-rose-soft text-plum"><Icon className="size-5" strokeWidth={1.6} /></span>
                <span>
                  <span className="block text-sm font-semibold text-plum">{t}</span>
                  <span className="block text-xs text-muted">{d}</span>
                </span>
              </>
            );
            const href = "href" in rest ? (rest.href as string) : null;
            return (
              <li key={t} className="flex justify-center px-2">
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:opacity-80">{inner}</a>
                ) : (
                  <div className="flex items-center gap-3">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Top sale */}
      {sale.length > 0 && (
        <section className="container-x pt-12 sm:pt-16" aria-labelledby="sale-title">
          <RuledTitle id="sale-title">{s.homeSaleTitle}</RuledTitle>
          <ProductGrid products={sale} />
          <div className="mt-8 text-center">
            <Link href="/sale" className="text-sm font-medium text-plum underline decoration-gold underline-offset-[6px] hover:decoration-plum">See all sale items</Link>
          </div>
        </section>
      )}

      {/* New arrivals */}
      {fresh.length > 0 && (
        <section className="container-x py-12 sm:py-16" aria-labelledby="new-title">
          <RuledTitle id="new-title">{s.homeNewTitle}</RuledTitle>
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {fresh.map((p) => (
              <li key={p.id} className="w-[62%] shrink-0 snap-start sm:w-auto"><ProductCard p={p} /></li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <Link href="/new-arrivals" className="text-sm font-medium text-plum underline decoration-gold underline-offset-[6px] hover:decoration-plum">See all new arrivals</Link>
          </div>
        </section>
      )}

      {/* Customer reviews: only real, published testimonials */}
      {testimonials.length > 0 && (
        <section className="bg-white py-12 sm:py-16" aria-labelledby="reviews-title">
          <div className="container-x">
            <RuledTitle id="reviews-title">What Our Customers Say</RuledTitle>
            <ul className="grid gap-5 md:grid-cols-3">
              {testimonials.map((t) => (
                <li key={t.id} className="flex gap-4 rounded-lg bg-ivory p-6">
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-rose font-display text-2xl font-semibold text-plum">{t.name.trim().charAt(0)}</span>
                  <div className="flex flex-col">
                    <Rating value={t.rating} />
                    <blockquote className="mt-2 flex-1 font-display text-lg leading-snug text-charcoal italic">“{t.text}”</blockquote>
                    <p className="mt-3 text-sm font-medium text-plum">{t.name}{t.city && <span className="font-normal text-muted">, {t.city}</span>}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Instagram gallery (admin > Homepage content) */}
      {insta.length > 0 && (
        <section className="container-x py-12 sm:py-16" aria-labelledby="insta-title">
          <RuledTitle id="insta-title" sub="@falaqcollection">Follow Our Story</RuledTitle>
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-3">
            {insta.map((p) => {
              const inner = (
                <div className="relative aspect-square overflow-hidden rounded-lg bg-rose-soft">
                  <Img src={p.image} alt={p.alt ?? "Falaq Collection on Instagram"} fill sizes="(max-width: 640px) 33vw, 16vw" className="object-cover transition-transform duration-500 hover:scale-105" />
                </div>
              );
              const href = p.link || s.instagramUrl;
              return <li key={p.id}>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{inner}</a> : inner}</li>;
            })}
          </ul>
        </section>
      )}
    </>
  );
}
