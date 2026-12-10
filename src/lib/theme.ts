/** Store-front theme colours set from the admin. Values are validated hex, so they are safe to put in a <style> tag. */
export const BRAND_THEME = { themePrimary: "#753E50", themeAccent: "#C6A16A", themeBackground: "#F8F4ED", themeText: "#39302F" } as const;
export type ThemeColors = { themePrimary: string; themeAccent: string; themeBackground: string; themeText: string };

export const HEX = /^#[0-9a-fA-F]{6}$/;
const safe = (v: string, fallback: string) => (HEX.test(v) ? v.toUpperCase() : fallback);

/** Mix a hex colour towards black (amount > 0) or white (amount < 0). */
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(amount > 0 ? c * (1 - amount) : c + (255 - c) * -amount));
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function themeCss(t: ThemeColors): string | null {
  const p = safe(t.themePrimary, BRAND_THEME.themePrimary);
  const a = safe(t.themeAccent, BRAND_THEME.themeAccent);
  const bg = safe(t.themeBackground, BRAND_THEME.themeBackground);
  const tx = safe(t.themeText, BRAND_THEME.themeText);
  if (p === BRAND_THEME.themePrimary && a === BRAND_THEME.themeAccent && bg === BRAND_THEME.themeBackground && tx === BRAND_THEME.themeText) return null;
  return `:root{--color-plum:${p};--color-plum-deep:${shade(p, 0.2)};--color-gold:${a};--color-gold-deep:${shade(a, 0.22)};--color-ivory:${bg};--color-charcoal:${tx};--color-rose-soft:${shade(p, -0.86)};--color-rose:${shade(p, -0.68)}}`;
}
