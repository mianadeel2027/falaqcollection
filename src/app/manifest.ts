import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Falaq Collection",
    short_name: "Falaq",
    description: "Elegance in Every Thread: fashion and home textiles across Pakistan.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F4ED",
    theme_color: "#753E50",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
