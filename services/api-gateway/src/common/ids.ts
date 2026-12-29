/**
 * Next id in a human-readable sequence like `TXN-90418` or `AUD-5512`,
 * one past the highest existing number (the mocks' id style).
 */
export function nextSequentialId(
  prefix: string,
  existingIds: string[],
  start: number,
): string {
  let max = start - 1;
  for (const id of existingIds) {
    if (!id.startsWith(`${prefix}-`)) continue;
    const n = Number(id.slice(prefix.length + 1));
    if (Number.isInteger(n) && n > max) max = n;
  }
  return `${prefix}-${max + 1}`;
}
