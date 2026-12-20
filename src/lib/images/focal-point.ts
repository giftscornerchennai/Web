export const DEFAULT_FOCAL = 50;

export function clampFocalPercent(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return DEFAULT_FOCAL;
  return Math.min(100, Math.max(0, Math.round(n)));
}

export function focalObjectPosition(focalX: number, focalY: number): string {
  return `${clampFocalPercent(focalX)}% ${clampFocalPercent(focalY)}%`;
}