import type { Metadata } from "next";
import Link from "next/link";
import TrackOrderForm from "@/components/store/TrackOrderForm";
import { Heart, Package, Headphones } from "@/components/ui/icons";

export const metadata: Metadata = { title: "My Account & Order Tracking", description: "Track your Falaq Collection order with your order number and mobile number.", alternates: { canonical: "/account" } };

export default function AccountPage() {
  return (
    <div className="container-x max-w-4xl py-10 sm:py-14">
      <h1 className="font-display text-4xl font-semibold text-plum sm:text-5xl">My Account</h1>
      <p className="mt-2 text-muted">Shop as a guest: no password to remember. Track any order with its number and your mobile.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section className="card p-6 sm:p-8" aria-labelledby="track-h">
          <h2 id="track-h" className="flex items-center gap-2 font-display text-2xl font-semibold text-plum"><Package className="size-6" /> Track your order</h2>
          <TrackOrderForm />
        </section>
        <div className="space-y-4">
          <Link href="/wishlist" className="card flex items-center gap-4 p-5 hover:shadow-md"><Heart className="size-6 text-plum" /><div><p className="font-medium">Wishlist</p><p className="text-sm text-muted">Pieces you&apos;ve saved</p></div></Link>
          <Link href="/pages/contact" className="card flex items-center gap-4 p-5 hover:shadow-md"><Headphones className="size-6 text-plum" /><div><p className="font-medium">Customer support</p><p className="text-sm text-muted">Questions, exchanges and returns</p></div></Link>
        </div>
      </div>
    </div>
  );
}
