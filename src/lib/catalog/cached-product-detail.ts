import { cache } from "react";
import { getStorefrontProductDetail } from "@/services/storefront.service";

/** Dedupe product fetches between generateMetadata and the page component (same request). */
export const getCachedStorefrontProductDetail = cache(getStorefrontProductDetail);