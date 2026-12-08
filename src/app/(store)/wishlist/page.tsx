import type { Metadata } from "next";
import WishlistView from "@/components/store/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="font-display text-4xl font-semibold text-plum sm:text-5xl">Your Wishlist</h1>
      <p className="mt-2 text-muted">Saved on this device. Add pieces to your cart whenever you&apos;re ready.</p>
      <WishlistView />
    </div>
  );
}
