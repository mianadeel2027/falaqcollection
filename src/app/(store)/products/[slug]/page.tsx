import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, productsFor } from "@/lib/catalog";
import { getSettings, siteUrl, whatsappLink } from "@/lib/settings";
import { ATTRIBUTE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import Breadcrumbs from "@/components/store/Breadcrumbs";
import ProductGallery from "@/components/store/ProductGallery";
import ProductPurchase from "@/components/store/ProductPurchase";
import Price from "@/components/store/Price";
import Rating from "@/components/store/Rating";
import ReviewForm from "@/components/store/ReviewForm";
import ProductGrid from "@/components/store/ProductGrid";
import SectionHeading from "@/components/store/SectionHeading";
import JsonLd from "@/components/store/JsonLd";
import { Truck, RotateCcw, ShieldCheck } from "@/components/ui/icons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Product not found" };
  const desc = p.seoDesc ?? `${p.description.slice(0, 150)}${p.description.length > 150 ? "…" : ""}`;
  const img = p.images.find((i) => !i.url.endsWith(".svg"));
  return {
    title: p.seoTitle ?? `${p.name}: ${p.category.name}`,
    description: desc,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: "website", url: `/products/${p.slug}`, title: p.name, description: desc, images: img ? [{ url: img.url, alt: img.alt ?? p.name }] : [{ url: "/brand/og-default.png", width: 1200, height: 630 }] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const [s, related] = await Promise.all([getSettings(), productsFor({ categoryId: p.categoryId, id: { not: p.id } }, 4, [{ soldCount: "desc" }])]);
  const url = `${siteUrl()}/products/${p.slug}`;
  const attrs = Object.entries((p.attributes ?? {}) as Record<string, string>).filter(([, v]) => v);
  const sizeLabel = ["BEDDING", "RAZAI", "BED_COVER", "HOME"].includes(p.category.kind) ? "Size / dimensions" : "Size";
  const wa = whatsappLink(s, `Assalam o Alaikum! I'm interested in "${p.name}". ${url}`);
  const price = p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;

  return (
    <div className="container-x py-6 sm:py-10">
      <Breadcrumbs items={[{ name: p.category.name, href: `/collections/${p.category.slug}` }, { name: p.name, href: `/products/${p.slug}` }]} />

      <div className="mt-5 grid gap-8 md:grid-cols-2 lg:gap-14">
        <ProductGallery images={p.images.map((i) => ({ url: i.url, alt: i.alt }))} name={p.name} />

        <div>
          <p className="eyebrow">{p.category.name}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight font-semibold text-plum sm:text-4xl">{p.name}</h1>
          {p.reviewCount > 0 && (
            <a href="#reviews" className="mt-2 inline-block"><Rating value={p.rating} count={p.reviewCount} size="md" /></a>
          )}
          <div className="mt-4"><Price price={p.price} salePrice={p.salePrice} size="lg" /></div>
          <p className="mt-4 leading-relaxed text-charcoal/85">{p.description}</p>

          <div className="mt-6 border-t border-line pt-6">
            <ProductPurchase
              product={{ id: p.id, name: p.name, slug: p.slug, price: p.price, salePrice: p.salePrice, stock: p.stock, image: p.images[0]?.url ?? null, variants: p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock })), sizeLabel }}
              whatsappHref={wa}
            />
          </div>

          <ul className="mt-7 divide-y divide-line border-y border-line text-sm">
            <li className="flex gap-3 py-4"><Truck className="size-5 shrink-0 text-gold-deep" /><div><p className="font-medium">Delivery</p><p className="text-muted">{s.deliveryInfo}{s.freeDeliveryThreshold ? ` Free delivery on orders over Rs. ${s.freeDeliveryThreshold.toLocaleString("en-PK")}.` : ""}</p></div></li>
            <li className="flex gap-3 py-4"><RotateCcw className="size-5 shrink-0 text-gold-deep" /><div><p className="font-medium">Returns &amp; exchange</p><p className="text-muted">{s.returnInfo} <Link href="/pages/return-policy" className="text-plum underline underline-offset-2">Read policy</Link></p></div></li>
            <li className="flex gap-3 py-4"><ShieldCheck className="size-5 shrink-0 text-gold-deep" /><div><p className="font-medium">Secure checkout</p><p className="text-muted">Cash on delivery available across Pakistan.</p></div></li>
          </ul>

          {(p.fabric || attrs.length > 0) && (
            <section className="mt-7" aria-labelledby="spec-title">
              <h2 id="spec-title" className="text-sm font-semibold tracking-[0.2em] uppercase">Details</h2>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {p.fabric && (<><dt className="text-muted">Fabric</dt><dd>{p.fabric}</dd></>)}
                {attrs.map(([k, v]) => (<div key={k} className="contents"><dt className="text-muted">{ATTRIBUTE_LABELS[k] ?? k}</dt><dd>{v}</dd></div>))}
                {p.sku && (<><dt className="text-muted">SKU</dt><dd>{p.sku}</dd></>)}
              </dl>
            </section>
          )}
        </div>
      </div>

      <section id="reviews" className="mt-16 scroll-mt-28 lg:scroll-mt-44 border-t border-line pt-12" aria-labelledby="reviews-title">
        <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
          <div>
            <h2 id="reviews-title" className="section-title">Customer reviews</h2>
            {p.reviewCount > 0 ? (
              <div className="mt-3 flex items-center gap-3"><span className="font-display text-4xl text-plum">{p.rating.toFixed(1)}</span><Rating value={p.rating} count={p.reviewCount} size="md" /></div>
            ) : (
              <p className="mt-3 text-muted">No reviews yet. Be the first to share your thoughts.</p>
            )}
            <div className="mt-5"><ReviewForm productId={p.id} /></div>
          </div>
          <ul className="space-y-5">
            {p.reviews.map((r) => (
              <li key={r.id} className="border-b border-line pb-5">
                <div className="flex items-center justify-between gap-3"><Rating value={r.rating} /><span className="text-xs text-muted">{formatDate(r.createdAt)}</span></div>
                <p className="mt-2 leading-relaxed">{r.comment}</p>
                <p className="mt-2 text-sm font-medium">{r.name}{r.city && <span className="font-normal text-muted"> · {r.city}</span>}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16 border-t border-line pt-12" aria-labelledby="related-title">
          <SectionHeading title="You may also like" href={`/collections/${p.category.slug}`} id="related-title" />
          <ProductGrid products={related} />
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.description,
          sku: p.sku ?? p.id,
          image: p.images.map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl()}${i.url}`)),
          brand: { "@type": "Brand", name: s.storeName },
          category: p.category.name,
          ...(p.fabric ? { material: p.fabric } : {}),
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "PKR",
            price,
            availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: s.storeName },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: { "@type": "MonetaryAmount", value: s.freeDeliveryThreshold && price >= s.freeDeliveryThreshold ? 0 : s.deliveryFee, currency: "PKR" },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
            },
          },
          ...(p.reviewCount > 0
            ? {
                aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount },
                review: p.reviews.slice(0, 5).map((r) => ({ "@type": "Review", reviewRating: { "@type": "Rating", ratingValue: r.rating }, author: { "@type": "Person", name: r.name }, reviewBody: r.comment })),
              }
            : {}),
        }}
      />
    </div>
  );
}
