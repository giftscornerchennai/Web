/** Curated nav menus — each slug maps to an admin category at `/category/{slug}`. */
export type ShopNavItem = {
  label: string;
  slug: string;
};

export function categoryHref(slug: string): string {
  return `/category/${slug}`;
}

export const shopByOccasionNav: ShopNavItem[] = [
  { label: "Baby shower return gifts", slug: "baby-shower-return-gifts" },
  { label: "House warming return gifts", slug: "house-warming-return-gifts" },
  { label: "Wedding return gifts", slug: "wedding-return-gifts" },
  { label: "Puberty ceremony return gifts", slug: "puberty-ceremony-return-gifts" },
  { label: "Upanayanam return gifts", slug: "upanayanam-return-gifts" },
  { label: "Wedding anniversary return gifts", slug: "wedding-anniversary-return-gifts" },
  { label: "Corporate return gifts", slug: "corporate-return-gifts" },
  { label: "Birthday return gifts", slug: "birthday-return-gifts" },
];

export const combosNav: ShopNavItem[] = [
  { label: "Return gifts under ₹99", slug: "return-gifts-under-99" },
  { label: "Return gifts under ₹199", slug: "return-gifts-under-199" },
  { label: "Return gifts ₹200 and above", slug: "return-gifts-200-and-above" },
];

const occasionSlugs = new Set(shopByOccasionNav.map((item) => item.slug));
const comboSlugs = new Set(combosNav.map((item) => item.slug));

/** Default display_order for menu-backed categories (matches SQL seed migration). */
export const menuNavDisplayOrder: Record<string, number> = {
  "baby-shower-return-gifts": 10,
  "house-warming-return-gifts": 11,
  "wedding-return-gifts": 12,
  "puberty-ceremony-return-gifts": 13,
  "upanayanam-return-gifts": 14,
  "wedding-anniversary-return-gifts": 15,
  "corporate-return-gifts": 16,
  "birthday-return-gifts": 17,
  "return-gifts-under-99": 20,
  "return-gifts-under-199": 21,
  "return-gifts-200-and-above": 22,
};

export function allMenuNavItems(): ShopNavItem[] {
  return [...shopByOccasionNav, ...combosNav];
}

export function isMenuNavSlug(slug: string): boolean {
  return isOccasionCategorySlug(slug) || isComboCategorySlug(slug);
}

export function menuItemForSlug(slug: string): ShopNavItem | undefined {
  return allMenuNavItems().find((item) => item.slug === slug);
}

export type MenuNavRow<T extends { slug: string }> = {
  menu: ShopNavItem;
  category: T | null;
};

export function partitionCategoriesForAdmin<T extends { slug: string }>(categories: T[]): {
  occasions: MenuNavRow<T>[];
  combos: MenuNavRow<T>[];
  materials: T[];
} {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  return {
    occasions: shopByOccasionNav.map((menu) => ({
      menu,
      category: bySlug.get(menu.slug) ?? null,
    })),
    combos: combosNav.map((menu) => ({
      menu,
      category: bySlug.get(menu.slug) ?? null,
    })),
    materials: categories.filter((c) => !isMenuNavSlug(c.slug)),
  };
}

export function isOccasionCategorySlug(slug: string): boolean {
  return occasionSlugs.has(slug);
}

export function isComboCategorySlug(slug: string): boolean {
  return comboSlugs.has(slug);
}

export function categorySlugFromPathname(pathname: string): string | null {
  const prefix = "/category/";
  if (!pathname.startsWith(prefix)) return null;
  const slug = pathname.slice(prefix.length).split("/")[0];
  return slug || null;
}