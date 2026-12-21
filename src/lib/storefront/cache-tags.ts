/** Next.js cache tags for public storefront catalogue data. */
export const storefrontTags = {
  categories: "storefront:categories",
  allLists: "storefront:lists",
  category: (slug: string) => `storefront:category:${slug}`,
  product: (slug: string) => `storefront:product:${slug}`,
  productList: (key: string) => `storefront:list:${key}`,
} as const;

export function productListCacheKey(params: {
  page: number;
  pageSize: number;
  search?: string;
  categorySlug?: string;
  sort?: string;
}): string {
  const parts = [
    `p${params.page}`,
    `s${params.pageSize}`,
    params.categorySlug ? `c:${params.categorySlug}` : "c:all",
    params.sort ?? "newest",
    params.search?.trim() ? `q:${params.search.trim().toLowerCase()}` : "q:",
  ];
  return parts.join("|");
}