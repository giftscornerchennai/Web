export function buildCartLineKey(productId: string, customisationNotes: string): string {
  const notes = customisationNotes.trim().replace(/\s+/g, " ");
  return `${productId}::${notes}`;
}