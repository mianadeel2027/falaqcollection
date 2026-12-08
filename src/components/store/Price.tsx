import { discountPercent, formatPKR } from "@/lib/format";

export default function Price({ price, salePrice, size = "md" }: { price: number; salePrice?: number | null; size?: "sm" | "md" | "lg" }) {
  const onSale = Boolean(salePrice && salePrice < price);
  const big = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-[15px]";
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`${big} font-semibold ${onSale ? "text-plum" : "text-charcoal"}`}>{formatPKR(onSale ? salePrice! : price)}</span>
      {onSale && (
        <>
          <span className="sr-only">, regular price</span>
          <s className={`${size === "lg" ? "text-base" : "text-xs"} text-muted`}>{formatPKR(price)}</s>
          {size === "lg" && <span className="rounded-sm bg-rose-soft px-2 py-0.5 text-xs font-semibold text-plum">Save {discountPercent(price, salePrice)}%</span>}
        </>
      )}
    </p>
  );
}
