"use client";
import { useEffect } from "react";
import { useStore } from "./StoreProvider";

export default function ClearCartOnMount() {
  const { clearCart, ready } = useStore();
  useEffect(() => {
    if (ready) clearCart();
  }, [ready, clearCart]);
  return null;
}
