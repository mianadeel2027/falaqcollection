"use client";
import { useEffect, useState } from "react";
import { getCartDetails } from "@/app/actions/store";
import { useStore } from "./StoreProvider";

export type Priced = Awaited<ReturnType<typeof getCartDetails>>;

/** Re-prices the local cart on the server whenever it changes. */
export function useCartPricing() {
  const { cart, ready } = useStore();
  const [data, setData] = useState<Priced | null>(null);
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(cart.map((c) => [c.productId, c.variantId, c.quantity]));
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    getCartDetails(cart.map((c) => ({ productId: c.productId, variantId: c.variantId, quantity: c.quantity })))
      .then((d) => alive && setData(d))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return { data, loading: loading || !ready };
}
