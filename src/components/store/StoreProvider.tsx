"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  productId: string;
  variantId: string | null;
  quantity: number;
  name: string;
  slug: string;
  image: string | null;
  price: number;
  size: string | null;
  color: string | null;
};

type StoreCtx = {
  ready: boolean;
  cart: CartItem[];
  cartCount: number;
  addToCart: (item: CartItem) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string | null) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  inWishlist: (productId: string) => boolean;
  toast: string | null;
  showToast: (msg: string) => void;
};

const Ctx = createContext<StoreCtx | null>(null);
const CART_KEY = "falaq_cart_v1";
const WISH_KEY = "falaq_wishlist_v1";
const same = (a: { productId: string; variantId: string | null }, id: string, vid: string | null) => a.productId === id && (a.variantId ?? null) === (vid ?? null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Hydrate from localStorage after mount to avoid server/client mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(load<CartItem[]>(CART_KEY, []).filter((i) => i && i.productId && i.quantity > 0));
    setWishlist(load<string[]>(WISH_KEY, []));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(load(CART_KEY, []));
      if (e.key === WISH_KEY) setWishlist(load(WISH_KEY, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2600);
  }, []);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((p) => same(p, item.productId, item.variantId));
      if (existing) return prev.map((p) => (p === existing ? { ...p, quantity: Math.min(20, p.quantity + item.quantity) } : p));
      return [...prev, { ...item, quantity: Math.min(20, item.quantity) }];
    });
  }, []);

  const setQuantity = useCallback((productId: string, variantId: string | null, quantity: number) => {
    setCart((prev) => prev.map((p) => (same(p, productId, variantId) ? { ...p, quantity: Math.max(1, Math.min(20, quantity)) } : p)));
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string | null) => {
    setCart((prev) => prev.filter((p) => !same(p, productId, variantId)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((x) => x !== productId) : [...prev, productId].slice(-100)));
  }, []);

  const value = useMemo<StoreCtx>(
    () => ({
      ready,
      cart,
      cartCount: cart.reduce((s, i) => s + i.quantity, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      inWishlist: (id) => wishlist.includes(id),
      toast,
      showToast,
    }),
    [ready, cart, wishlist, toast, addToCart, setQuantity, removeFromCart, clearCart, toggleWishlist, showToast],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4">
        {toast && <div className="animate-fade-in rounded-sm bg-charcoal px-5 py-3 text-sm text-ivory shadow-soft">{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
