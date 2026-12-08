"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "./StoreProvider";
import { Minus, Plus, Heart, Check } from "@/components/ui/icons";
import { WhatsAppIcon } from "@/components/ui/icons";
import { effectivePrice } from "@/lib/format";

export type PurchaseProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  image: string | null;
  variants: { id: string; size: string | null; color: string | null; stock: number }[];
  sizeLabel?: string;
};

export default function ProductPurchase({ product, whatsappHref, compact = false, onAdded }: { product: PurchaseProduct; whatsappHref?: string | null; compact?: boolean; onAdded?: () => void }) {
  const { addToCart, showToast, inWishlist, toggleWishlist, ready } = useStore();
  const router = useRouter();
  const sizes = useMemo(() => [...new Set(product.variants.map((v) => v.size).filter(Boolean))] as string[], [product.variants]);
  const colors = useMemo(() => [...new Set(product.variants.map((v) => v.color).filter(Boolean))] as string[], [product.variants]);
  const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [size, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : (firstInStock?.size ?? null));
  const [color, setColor] = useState<string | null>(colors.length === 1 ? colors[0] : (firstInStock?.color ?? null));
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const hasVariants = product.variants.length > 0;
  const variant = hasVariants ? product.variants.find((v) => (v.size ?? null) === (sizes.length ? size : null) && (v.color ?? null) === (colors.length ? color : null)) : null;
  const available = hasVariants ? (variant?.stock ?? 0) : product.stock;
  const stockFor = (s: string | null, c: string | null) =>
    product.variants.filter((v) => (s === null || v.size === s) && (c === null || v.color === c)).reduce((n, v) => n + v.stock, 0);

  const wish = ready && inWishlist(product.id);

  function add(goToCheckout: boolean) {
    if (hasVariants && !variant) {
      setError(sizes.length && !size ? `Please choose a ${product.sizeLabel?.toLowerCase() ?? "size"}` : "Please choose a colour");
      return;
    }
    if (available < qty) {
      setError(available > 0 ? `Only ${available} left in stock` : "This option is out of stock");
      return;
    }
    setError(null);
    addToCart({
      productId: product.id,
      variantId: variant?.id ?? null,
      quantity: qty,
      name: product.name,
      slug: product.slug,
      image: product.image,
      price: effectivePrice(product),
      size: variant?.size ?? null,
      color: variant?.color ?? null,
    });
    onAdded?.();
    if (goToCheckout) router.push("/checkout");
    else showToast(`Added to cart: ${product.name}`);
  }

  const optionBtn = (selected: boolean, disabled: boolean) =>
    `min-h-10 min-w-12 rounded-sm border px-3.5 text-sm transition-colors ${
      selected ? "border-plum bg-plum text-ivory" : disabled ? "border-line text-muted/60 line-through" : "border-line bg-white hover:border-plum"
    }`;

  return (
    <div className="space-y-5">
      {sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            {product.sizeLabel ?? "Size"}: <span className="font-normal text-muted">{size ?? "Choose"}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const out = stockFor(s, colors.length ? color : null) <= 0;
              return (
                <button key={s} type="button" aria-pressed={size === s} onClick={() => { setSize(s); setError(null); }} className={optionBtn(size === s, out)}>
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            Colour: <span className="font-normal text-muted">{color ?? "Choose"}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const out = stockFor(sizes.length ? size : null, c) <= 0;
              return (
                <button key={c} type="button" aria-pressed={color === c} onClick={() => { setColor(c); setError(null); }} className={optionBtn(color === c, out)}>
                  {c}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <p className={`flex items-center gap-1.5 text-sm ${available > 0 ? "text-success" : "text-danger"}`}>
        {available > 0 ? <><Check className="size-4" /> {available <= 5 ? `Only ${available} left in stock` : "In stock, ready to ship"}</> : "Out of stock"}
      </p>

      <div className="flex items-stretch gap-3">
        <div className="flex items-center rounded-sm border border-line bg-white" role="group" aria-label="Quantity">
          <button type="button" className="grid size-11 place-items-center disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center text-sm font-medium" aria-live="polite">{qty}</span>
          <button type="button" className="grid size-11 place-items-center disabled:opacity-40" onClick={() => setQty((q) => Math.min(20, q + 1))} disabled={qty >= Math.min(20, Math.max(available, 1))} aria-label="Increase quantity">
            <Plus className="size-4" />
          </button>
        </div>
        <button type="button" className="btn-primary flex-1" onClick={() => add(false)} disabled={available <= 0}>
          Add to Cart
        </button>
        {!compact && (
          <button
            type="button"
            className="btn grid size-11 place-items-center border border-line bg-white px-0 hover:border-plum"
            aria-pressed={wish}
            aria-label={wish ? "Remove from wishlist" : "Add to wishlist"}
            onClick={() => { toggleWishlist(product.id); showToast(wish ? "Removed from wishlist" : "Saved to wishlist"); }}
          >
            <Heart className={`size-5 ${wish ? "fill-plum text-plum" : ""}`} strokeWidth={1.6} />
          </button>
        )}
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}

      {!compact && (
        <button type="button" className="btn-outline w-full" onClick={() => add(true)} disabled={available <= 0}>
          Buy Now
        </button>
      )}
      {!compact && whatsappHref && (
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn w-full border border-[#25D366]/40 bg-white text-charcoal hover:bg-[#25D366]/10">
          <WhatsAppIcon className="size-5 text-[#25D366]" /> Ask about this on WhatsApp
        </a>
      )}
    </div>
  );
}
