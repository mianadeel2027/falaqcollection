"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";
import { House, Search, Heart, ShoppingBag } from "@/components/ui/icons";

/** Bottom navigation for phones and tablets (hidden on desktop). */
export default function MobileTabBar() {
  const pathname = usePathname();
  const { cartCount, wishlist, ready } = useStore();
  if (pathname.startsWith("/checkout")) return null;
  const tab = "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium";
  const on = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const badge = "absolute -top-1 -right-2.5 grid size-4 place-items-center rounded-full bg-plum text-[10px] font-semibold text-ivory";
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <div className="mx-auto flex h-16 max-w-xl">
        <Link href="/" className={`${tab} ${on("/") ? "text-plum" : "text-charcoal/80"}`} aria-current={on("/") ? "page" : undefined}>
          <House className="size-5" strokeWidth={1.7} /> Home
        </Link>
        <button type="button" className={`${tab} ${on("/search") ? "text-plum" : "text-charcoal/80"}`} onClick={() => window.dispatchEvent(new Event("falaq:search"))}>
          <Search className="size-5" strokeWidth={1.7} /> Search
        </button>
        <Link href="/wishlist" className={`${tab} ${on("/wishlist") ? "text-plum" : "text-charcoal/80"}`} aria-label={`Wishlist, ${wishlist.length} items`}>
          <span className="relative">
            <Heart className="size-5" strokeWidth={1.7} />
            {ready && wishlist.length > 0 && <span className={badge}>{wishlist.length}</span>}
          </span>
          Wishlist
        </Link>
        <Link href="/cart" className={`${tab} ${on("/cart") ? "text-plum" : "text-charcoal/80"}`} aria-label={`Cart, ${cartCount} items`}>
          <span className="relative">
            <ShoppingBag className="size-5" strokeWidth={1.7} />
            {ready && cartCount > 0 && <span className={badge}>{cartCount}</span>}
          </span>
          Cart
        </Link>
      </div>
    </nav>
  );
}
