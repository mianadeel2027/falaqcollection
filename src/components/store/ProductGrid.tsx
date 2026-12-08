import type { ProductCardData } from "@/lib/catalog";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, priorityCount = 0 }: { products: ProductCardData[]; priorityCount?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex">
          <div className="w-full"><ProductCard p={p} priority={i < priorityCount} /></div>
        </li>
      ))}
    </ul>
  );
}
