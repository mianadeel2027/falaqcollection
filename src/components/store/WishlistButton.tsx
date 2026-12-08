"use client";
import { Heart } from "@/components/ui/icons";
import { useStore } from "./StoreProvider";

export default function WishlistButton({ productId, name, className = "" }: { productId: string; name: string; className?: string }) {
  const { inWishlist, toggleWishlist, showToast, ready } = useStore();
  const active = ready && inWishlist(productId);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        toggleWishlist(productId);
        showToast(active ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className={`grid size-10 place-items-center rounded-full bg-white/90 text-charcoal shadow-soft transition-colors hover:text-plum ${className}`}
    >
      <Heart className={`size-[18px] ${active ? "fill-plum text-plum" : ""}`} strokeWidth={1.6} />
    </button>
  );
}
