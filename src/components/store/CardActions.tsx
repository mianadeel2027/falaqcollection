"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Img from "@/components/ui/Img";
import ProductPurchase, { type PurchaseProduct } from "./ProductPurchase";
import { useStore } from "./StoreProvider";
import Price from "./Price";
import { X, Eye, ShoppingBag } from "@/components/ui/icons";
import { effectivePrice } from "@/lib/format";

type Mini = PurchaseProduct & { description?: string; fabric?: string | null; images?: { url: string; alt: string | null }[] };

export default function CardActions({ product }: { product: PurchaseProduct }) {
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState<Mini | null>(null);
  const { addToCart, showToast } = useStore();
  const needsChoice = product.variants.length > 1;
  const out = product.stock <= 0;

  useEffect(() => {
    if (!open || full) return;
    fetch(`/api/products/${product.slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setFull({ ...product, ...d, image: d.images?.[0]?.url ?? product.image }))
      .catch(() => null);
  }, [open, full, product]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function quickAdd() {
    if (needsChoice) return setOpen(true);
    const v = product.variants[0];
    addToCart({ productId: product.id, variantId: v?.id ?? null, quantity: 1, name: product.name, slug: product.slug, image: product.image, price: effectivePrice(product), size: v?.size ?? null, color: v?.color ?? null });
    showToast(`Added to cart: ${product.name}`);
  }

  const p = full ?? product;
  return (
    <>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={quickAdd} disabled={out} className="btn-primary min-h-10 flex-1 gap-1.5 rounded-md px-2 text-[13px] whitespace-nowrap">
          {!out && <ShoppingBag className="hidden size-4 shrink-0 sm:block" strokeWidth={1.7} aria-hidden="true" />}
          {out ? "Sold out" : "Add to Cart"}
        </button>
        <button type="button" onClick={() => setOpen(true)} className="btn min-h-10 rounded-md border border-line bg-white px-2.5 hover:border-plum" aria-label={`Quick view ${product.name}`}>
          <Eye className="size-4" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
          <button type="button" className="absolute inset-0 bg-charcoal/50" aria-label="Close quick view" onClick={() => setOpen(false)} />
          <div className="animate-fade-in relative max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-lg bg-ivory sm:rounded-lg">
            <button type="button" onClick={() => setOpen(false)} className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white shadow-soft" aria-label="Close">
              <X className="size-5" />
            </button>
            <div className="grid sm:grid-cols-2">
              <div className="relative aspect-[4/5] bg-rose-soft">
                {p.image && <Img src={p.image} alt={product.name} fill sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />}
              </div>
              <div className="space-y-4 p-5 sm:p-7">
                <h2 className="font-display text-2xl font-semibold text-plum">{product.name}</h2>
                <Price price={product.price} salePrice={product.salePrice} size="lg" />
                {full?.fabric && <p className="text-sm text-muted">Fabric: {full.fabric}</p>}
                {full?.description && <p className="line-clamp-4 text-sm leading-relaxed text-charcoal/85">{full.description}</p>}
                <ProductPurchase product={p} compact onAdded={() => setOpen(false)} />
                <Link href={`/products/${product.slug}`} className="inline-block text-sm font-medium text-plum underline underline-offset-4">
                  View full details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
