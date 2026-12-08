import type { Metadata } from "next";
import CartView from "@/components/store/CartView";

export const metadata: Metadata = { title: "Your Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="font-display text-4xl font-semibold text-plum sm:text-5xl">Your Cart</h1>
      <CartView />
    </div>
  );
}
