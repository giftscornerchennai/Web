/** Category to keep for “add another” after create. */
export function pickPostCreateCategoryId(
  contextCategoryId: string | undefined,
  savedCategoryIds: string[],
): string | null {
  const ctx = contextCategoryId?.trim();
  if (ctx && savedCategoryIds.includes(ctx)) return ctx;
  return savedCategoryIds[0] ?? null;
}