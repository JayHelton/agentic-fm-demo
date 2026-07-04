/** Human-friendly formatting helpers shared by the API and frontend. */

/** Format a count with thousands separators (e.g. 12345 -> "12,345"). */
export function formatCount(count: number): string {
  return count.toLocaleString("en-US");
}

/** Compute a percentage share as a rounded integer string with a % suffix. */
export function formatShare(part: number, whole: number): string {
  if (whole <= 0) {
    return "0%";
  }
  return `${Math.round((part / whole) * 100)}%`;
}
