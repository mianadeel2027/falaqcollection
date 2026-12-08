export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function discountPercent(price: number, salePrice?: number | null): number {
  if (!salePrice || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}

export function effectivePrice(p: { price: number; salePrice?: number | null }): number {
  return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  });
}

export function formatDateTime(d: Date | string): string {
  return new Date(d).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  });
}

/** Normalise Pakistani mobile numbers to 03XXXXXXXXX. Returns null when invalid. */
export function normalizePkMobile(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  let d = digits.replace(/^\+/, "");
  if (d.startsWith("0092")) d = d.slice(4);
  else if (d.startsWith("92")) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  if (!/^3\d{9}$/.test(d)) return null;
  return `0${d}`;
}

/** Digits-only international form for wa.me links (e.g. 923001234567). */
export function toWaNumber(raw: string): string | null {
  const local = normalizePkMobile(raw);
  if (local) return `92${local.slice(1)}`;
  const d = raw.replace(/\D/g, "");
  return d.length >= 10 ? d : null;
}

export const NEW_ARRIVAL_DAYS = 45;
export function isNew(createdAt: Date | string) {
  return Date.now() - new Date(createdAt).getTime() < NEW_ARRIVAL_DAYS * 86400000;
}
