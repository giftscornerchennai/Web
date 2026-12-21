import { revalidatePath, revalidateTag } from "next/cache";
import { storefrontTags } from "@/lib/storefront/cache-tags";

/** Broad invalidation after catalogue edits when slugs are unknown. */
export function revalidateStorefrontCatalog(): void {
  revalidateTag(storefrontTags.categories, "max");
  revalidateTag(storefrontTags.allLists, "max");
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/categories");
}

export function revalidateStorefrontCategory(slug: string): void {
  revalidateTag(storefrontTags.category(slug), "max");
  revalidateTag(storefrontTags.allLists, "max");
  revalidatePath(`/category/${slug}`);
}

export function revalidateStorefrontProduct(slug: string): void {
  revalidateTag(storefrontTags.product(slug), "max");
  revalidateTag(storefrontTags.allLists, "max");
  revalidatePath(`/product/${slug}`);
}