import Link from "next/link";
import Img from "@/components/ui/Img";
import type { ProductCardData } from "@/lib/catalog";
import { discountPercent, isNew } from "@/lib/format";
import Price from "./Price";
import Rating from "./Rating";
import WishlistButton from "./WishlistButton";
import CardActions from "./CardActions";

export default function ProductCard({ p, priority = false, showActions = true }: { p: ProductCardData; priority?: boolean; showActions?: boolean }) {
  const off = discountPercent(p.price, p.salePrice);
  const img = p.images[0];
  const hover = p.images[1];
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line/80 bg-white transition-shadow duration-300 hover:shadow-soft">
      <div className="relative aspect-[4/5] overflow-hidden bg-rose-soft">
        <Link href={`/products/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          {img && (
            <Img src={img.url} alt={img.alt ?? p.name} fill priority={priority} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
          )}
          {hover && (
            <Img src={hover.url} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="hidden object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:block" />
          )}
        </Link>
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-sm bg-plum px-2 py-1 text-[11px] font-semibold tracking-wide text-ivory">-{off}%</span>}
          {isNew(p.createdAt) && <span className="rounded-sm bg-ivory px-2 py-1 text-[11px] font-semibold tracking-wide text-plum">NEW</span>}
          {p.stock <= 0 && <span className="rounded-sm bg-charcoal px-2 py-1 text-[11px] font-semibold tracking-wide text-ivory">SOLD OUT</span>}
        </div>
        <WishlistButton productId={p.id} name={p.name} className="absolute top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-[10px] tracking-[0.16em] text-gold-deep uppercase sm:text-[11px]">{p.category.name}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5em] font-display text-[17px] leading-tight font-semibold text-charcoal sm:text-lg">
          <Link href={`/products/${p.slug}`} className="hover:text-plum">{p.name}</Link>
        </h3>
        <div className="mt-1.5"><Price price={p.price} salePrice={p.salePrice} /></div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          {p.reviewCount > 0 && <Rating value={p.rating} count={p.reviewCount} />}
          <span className={`text-xs ${p.stock > 0 ? "text-success" : "text-danger"}`}>{p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left` : "In stock") : "Out of stock"}</span>
        </div>
        {showActions && (
          <div className="mt-auto">
            <CardActions
              product={{ id: p.id, name: p.name, slug: p.slug, price: p.price, salePrice: p.salePrice, stock: p.stock, image: img?.url ?? null, variants: p.variants }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
