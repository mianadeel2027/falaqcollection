import type { MetadataRoute } from "next";

// Web app manifest: makes the store installable ("Add to Home screen") and is what the
// Android app (Trusted Web Activity, package com.falaqcollection.app) is built from.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Falaq Collection",
    short_name: "Falaq",
    description: "Elegance in Every Thread: fashion and home textiles across Pakistan.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "en-PK",
    dir: "ltr",
    categories: ["shopping", "lifestyle"],
    background_color: "#F8F4ED",
    theme_color: "#753E50",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Shop all", url: "/shop", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Cart", url: "/cart", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Wishlist", url: "/wishlist", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
