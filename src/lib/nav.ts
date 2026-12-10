export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { accent?: boolean; children?: NavLink[] };

type Cat = { name: string; slug: string; kind: string };

/** Store-front menu groups, in display order. Each group shows only when it has active categories. */
const GROUPS: { label: string; kinds: string[] }[] = [
  { label: "Ladies", kinds: ["LADIES"] },
  { label: "Gents", kinds: ["GENTS"] },
  { label: "Bedding", kinds: ["BEDDING"] },
  { label: "Razai & Quilts", kinds: ["RAZAI"] },
  { label: "Home & Living", kinds: ["BED_COVER", "HOME"] },
];

/** Groups categories by kind so the menu stays short however many categories the admin adds. */
export function categoryGroups(categories: Cat[]): NavItem[] {
  return GROUPS.flatMap(({ label, kinds }) => {
    const cats = categories.filter((c) => kinds.includes(c.kind));
    if (!cats.length) return [];
    if (cats.length === 1) return [{ label, href: `/collections/${cats[0].slug}` }];
    return [{
      label,
      href: `/shop?category=${cats.map((c) => c.slug).join(",")}`,
      children: cats.map((c) => ({ label: c.name, href: `/collections/${c.slug}` })),
    }];
  });
}

export function buildNav(categories: Cat[]): NavItem[] {
  return [
    { label: "Home", href: "/" },
    ...categoryGroups(categories),
    { label: "New Arrivals", href: "/new-arrivals" },
    { label: "Sale", href: "/sale", accent: true },
  ];
}
