import "server-only";
import { cache } from "react";
import { db } from "./db";
import type { PaymentMethodValue } from "./constants";
import { toWaNumber } from "./format";
import { getGateway } from "./payments";

export const getSettings = cache(async () => {
  const existing = await db.setting.findUnique({ where: { id: "store" } });
  if (existing) return existing;
  return db.setting.create({ data: { id: "store" } });
});

export type StoreSettings = Awaited<ReturnType<typeof getSettings>>;

export type PaymentOption = {
  method: PaymentMethodValue;
  label: string;
  instructions?: string[];
};

/** Online gateway only counts as configured when its server credentials exist. */
export function onlineGatewayConfigured(): boolean {
  return getGateway() !== null;
}

/** Only payment methods that are switched on AND fully configured are offered. */
export function activePaymentOptions(s: StoreSettings): PaymentOption[] {
  const opts: PaymentOption[] = [];
  if (s.codEnabled) opts.push({ method: "COD", label: "Cash on Delivery", instructions: ["Pay in cash when your parcel arrives."] });
  if (s.bankEnabled && s.bankAccountTitle && (s.bankAccountNumber || s.bankIban) && s.bankName) {
    opts.push({
      method: "BANK_TRANSFER",
      label: "Bank Transfer",
      instructions: [
        `Bank: ${s.bankName}`,
        `Account title: ${s.bankAccountTitle}`,
        ...(s.bankAccountNumber ? [`Account number: ${s.bankAccountNumber}`] : []),
        ...(s.bankIban ? [`IBAN: ${s.bankIban}`] : []),
        "Transfer the order total, then add the transaction reference below or send the receipt on WhatsApp.",
      ],
    });
  }
  if (s.easypaisaEnabled && s.easypaisaNumber && s.easypaisaTitle) {
    opts.push({
      method: "EASYPAISA",
      label: "Easypaisa",
      instructions: [`Easypaisa account: ${s.easypaisaNumber} (${s.easypaisaTitle})`, "Send the order total and add the transaction ID below."],
    });
  }
  if (s.jazzcashEnabled && s.jazzcashNumber && s.jazzcashTitle) {
    opts.push({
      method: "JAZZCASH",
      label: "JazzCash",
      instructions: [`JazzCash account: ${s.jazzcashNumber} (${s.jazzcashTitle})`, "Send the order total and add the transaction ID below."],
    });
  }
  if (onlineGatewayConfigured()) {
    opts.push({ method: "ONLINE", label: "Online Payment (Card)", instructions: ["You will be redirected to the secure payment page."] });
  }
  return opts;
}

export function deliveryFeeFor(subtotal: number, s: Pick<StoreSettings, "deliveryFee" | "freeDeliveryThreshold">): number {
  if (subtotal <= 0) return 0;
  if (s.freeDeliveryThreshold && subtotal >= s.freeDeliveryThreshold) return 0;
  return s.deliveryFee;
}

export function whatsappLink(s: Pick<StoreSettings, "whatsappNumber">, text: string): string | null {
  if (!s.whatsappNumber) return null;
  const n = toWaNumber(s.whatsappNumber);
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

/** Public store address. Falls back to Netlify's primary site URL so the sitemap and canonical links never point at localhost. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/$/, "");
}
