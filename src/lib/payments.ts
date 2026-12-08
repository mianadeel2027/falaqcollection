import "server-only";

/**
 * Integration point for an online card/wallet gateway (e.g. JazzCash or Easypaisa merchant APIs,
 * PayFast, Safepay). No provider is bundled: each needs a merchant account and its own credentials.
 *
 * To add one: implement PaymentGateway for the provider, return it from getGateway() when
 * PAYMENT_GATEWAY_PROVIDER matches, redirect to createCheckout().redirectUrl after placing the
 * order, and mark the order PAID only inside a verified callback route.
 * Until getGateway() returns a provider, the "Online Payment" option never appears at checkout.
 */
export interface PaymentGateway {
  name: string;
  createCheckout(order: { orderNumber: string; total: number; returnUrl: string }): Promise<{ redirectUrl: string }>;
  verifyCallback(params: URLSearchParams): Promise<{ orderNumber: string; paid: boolean; reference: string } | null>;
}

export function getGateway(): PaymentGateway | null {
  const provider = process.env.PAYMENT_GATEWAY_PROVIDER;
  if (!provider || !process.env.PAYMENT_GATEWAY_MERCHANT_ID || !process.env.PAYMENT_GATEWAY_SECRET) return null;
  switch (provider) {
    // case "safepay": return safepayGateway();
    default:
      return null;
  }
}
