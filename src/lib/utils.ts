/**
 * Tiny classnames merge helper (avoids adding clsx + tailwind-merge deps).
 * Filters falsy values and joins with spaces.
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}
