"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getWishlistProducts } from "@/app/actions/store";
import ProductCard from "./ProductCard";
import { useStore } from "./StoreProvider";
import { Heart } from "@/components/ui/icons";

type Items = Awaited<ReturnType<typeof getWishlistProducts>>;

export default function WishlistView() {
  const { wishlist, ready } = useStore();
  const [items, setItems] = useState<Items | null>(null);
  const key = wishlist.join(",");
  useEffect(() => {
    if (!ready) return;
    getWishlistProducts(wishlist).then(setItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);

  if (!ready || items === null) return <p className="mt-10 text-muted">Loading…</p>;
  if (!items.length)
    return (
      <div className="card mt-8 px-6 py-16 text-center">
        <Heart className="mx-auto size-10 text-gold" strokeWidth={1.3} />
        <h2 className="mt-4 font-display text-2xl text-plum">Nothing saved yet</h2>
        <p className="mt-2 text-muted">Tap the heart on any product to save it here.</p>
        <Link href="/shop" className="btn-primary mt-6">Start shopping</Link>
      </div>
    );
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {items.filter((p) => wishlist.includes(p.id)).map((p) => <li key={p.id}><ProductCard p={p} /></li>)}
    </ul>
  );
}
