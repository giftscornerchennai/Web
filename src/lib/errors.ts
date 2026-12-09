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
