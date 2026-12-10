import { createElement as h } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import catalog from "@/data/import-catalog.json";

export const metadata = { title: "Set import prices" };

const PRICES: Record<string, number> = { "womens-co-ord-sets": 3490, "womens-pants-trousers": 1990, "towel-sets-2-piece": 1790, "towel-sets-5-piece": 3990, "cushion-covers-velvet-embroidered": 890, "cushion-covers-plush-faux-fur": 1190, "curtains": 4490, "curtain-upholstery-fabric": 990, "shower-curtains": 2290 };

async function applyPrices() {
  "use server";
  await requireAdmin();
  let n = 0;
  for (const p of catalog.products) {
    const price = PRICES[p.category];
    if (!price) continue;
    const r = await db.product.updateMany({ where: { sku: p.sku, price: 0 }, data: { price, salePrice: null, finalPrice: price, isActive: true } });
    n += r.count;
  }
  revalidatePath("/", "layout");
  redirect(`/admin/import/prices?done=${n}`);
}

export default async function PricesPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const { done } = await searchParams;
  const items = Object.entries(PRICES).map(([k, v]) => h("li", { key: k }, `${catalog.categories.find((c) => c.slug === k)?.name ?? k}: Rs ${v.toLocaleString()}`));
  return h("div", { className: "card max-w-xl space-y-4 p-6" },
           h("h1", { className: "font-serif text-2xl" }, "Set estimated prices"),
           h("p", { className: "text-sm" }, "Gives every imported product that still has price 0 an estimated price for its category and makes it visible in the store. Products you already priced are not changed."),
           h("ul", { className: "list-disc pl-5 text-sm" }, items),
           done !== undefined ? h("p", { className: "font-medium text-plum" }, `${done} products priced and published.`) : null,
           h("form", { action: applyPrices }, h("button", { className: "btn-primary", type: "submit" }, "Set prices and publish")));
}
