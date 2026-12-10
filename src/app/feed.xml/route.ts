import { db } from "@/lib/db";
import { getSettings, siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic";

const esc = (v: string) =>
  v
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Product feed in Google Merchant Center RSS format. Also accepted by Meta Commerce Manager
 * (Facebook / Instagram Shop catalog) as a scheduled data-feed URL.
 */
export async function GET() {
  const base = siteUrl();
  const [s, products] = await Promise.all([
    getSettings(),
    db.product.findMany({
      where: { isActive: true, category: { isActive: true } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, name: true, slug: true, description: true, price: true, salePrice: true, stock: true, sku: true, fabric: true,
        category: { select: { name: true } },
        images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 10 },
      },
    }),
  ]);
  const abs = (u: string) => (u.startsWith("http") ? u : `${base}${u}`);
  const tag = (name: string, value: string | number | null | undefined) => (value === null || value === undefined || value === "" ? "" : `<${name}>${esc(String(value))}</${name}>`);

  const items = products
    .map((p) => {
      const imgs = p.images.map((i) => abs(i.url)).filter((u) => !u.endsWith(".svg"));
      if (imgs.length === 0) return "";
      const onSale = p.salePrice !== null && p.salePrice < p.price;
      const finalPrice = onSale ? p.salePrice! : p.price;
      const shipFee = s.freeDeliveryThreshold && finalPrice >= s.freeDeliveryThreshold ? 0 : s.deliveryFee;
      return [
        "<item>",
        tag("g:id", p.sku || p.id),
        tag("g:title", p.name.slice(0, 150)),
        tag("g:description", (p.description || p.name).slice(0, 5000)),
        tag("g:link", `${base}/products/${p.slug}`),
        tag("g:image_link", imgs[0]),
        ...imgs.slice(1).map((u) => tag("g:additional_image_link", u)),
        tag("g:availability", p.stock > 0 ? "in_stock" : "out_of_stock"),
        tag("g:price", `${p.price}.00 PKR`),
        onSale ? tag("g:sale_price", `${p.salePrice}.00 PKR`) : "",
        tag("g:condition", "new"),
        tag("g:brand", s.storeName),
        tag("g:identifier_exists", "no"),
        tag("g:product_type", p.category.name),
        p.fabric ? tag("g:material", p.fabric.slice(0, 200)) : "",
        `<g:shipping><g:country>PK</g:country><g:price>${shipFee}.00 PKR</g:price></g:shipping>`,
        "</item>",
      ].join("");
    })
    .filter(Boolean)
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${esc(s.storeName)}</title>
<link>${esc(base)}</link>
<description>${esc(s.tagline)}</description>
${items}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
