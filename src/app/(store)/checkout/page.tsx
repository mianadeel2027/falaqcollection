import type { Metadata } from "next";
import CheckoutForm from "@/components/store/CheckoutForm";
import { activePaymentOptions, getSettings } from "@/lib/settings";
import { PROVINCES } from "@/lib/constants";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  const options = activePaymentOptions(s);
  return (
    <div className="container-x py-8 sm:py-12">
      <h1 className="font-display text-4xl font-semibold text-plum sm:text-5xl">Checkout</h1>
      <p className="mt-2 text-muted">No account needed. We&apos;ll confirm your order by phone or WhatsApp.</p>
      {options.length ? (
        <CheckoutForm paymentOptions={options} provinces={[...PROVINCES]} />
      ) : (
        <p className="card mt-8 p-6 text-danger">Checkout is temporarily unavailable. Please contact us to place your order.</p>
      )}
    </div>
  );
}
