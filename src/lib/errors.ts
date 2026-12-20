export class AppError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code = "APP_ERROR", status = 400) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
  }
}

export function mapSupabaseError(error: { message?: string; code?: string }): AppError {
  const raw = error.message ?? "Something went wrong. Please try again.";
  if (error.code === "PGRST116") {
    return new AppError("Not found.", "NOT_FOUND", 404);
  }
  if (/fetch failed/i.test(raw)) {
    return new AppError(
      "Could not reach the catalogue service. Check your connection or try again shortly.",
      "NETWORK_ERROR",
      503,
    );
  }
  return new AppError(raw, error.code ?? "SUPABASE_ERROR", 500);
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/** PostgREST / Supabase when `product_images.focal_*` columns are not migrated yet. */
export function isProductImageFocalSchemaError(
  error: { message?: string } | null | undefined,
): boolean {
  if (!error?.message) return false;
  const m = error.message.toLowerCase();
  return (
    m.includes("focal_x") ||
    m.includes("focal_y") ||
    (m.includes("schema cache") && m.includes("product_images"))
  );
}

/** PostgREST when `products.mrp` is not migrated yet. */
export function isProductMrpSchemaError(
  error: { message?: string } | null | undefined,
): boolean {
  if (!error?.message) return false;
  const m = error.message.toLowerCase();
  return (
    m.includes("products.mrp") ||
    (m.includes("mrp") && m.includes("products") && m.includes("does not exist")) ||
    (m.includes("mrp") && m.includes("products") && m.includes("schema cache"))
  );
}

export const PRODUCT_MRP_MIGRATION_MESSAGE =
  "Product MRP needs a database update. In Supabase → SQL Editor, run " +
  "supabase/migrations/20260320120000_product_mrp.sql, then Settings → API → reload schema cache.";

export const PRODUCT_IMAGE_FOCAL_MIGRATION_MESSAGE =
  "Product image positioning needs a database update. In Supabase → SQL Editor, run " +
  "supabase/migrations/20260323120000_product_image_focal.sql, then Settings → API → reload schema cache.";

/** DNS / TLS / upstream outages — storefront shell should degrade, not crash. */
export function isTransientCatalogueError(error: unknown): boolean {
  if (isAppError(error) && error.code === "NETWORK_ERROR") {
    return true;
  }
  const message = errorMessage(error);
  return /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ECONNRESET|socket hang up|network/i.test(
    message,
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}
