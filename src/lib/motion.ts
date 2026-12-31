export const GLIDE_EASING_TOKEN = "--ease-glide";
export const GLIDE_BEZIER = [0.2, 0.85, 0.25, 1] as const;
export const GLIDE_EASING_FALLBACK = "cubic-bezier(0.2, 0.85, 0.25, 1)";

/**
 * SSR-safe check for the user's `prefers-reduced-motion: reduce` setting.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Reads the shared `--ease-glide` CSS custom property from `:root` so WAAPI
 * animations stay synced with `src/app/globals.css`, with a safe fallback.
 */
export function getGlideEasing(): string {
  if (
    typeof window === "undefined" ||
    typeof document === "undefined" ||
    typeof window.getComputedStyle !== "function"
  ) {
    return GLIDE_EASING_FALLBACK;
  }

  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(GLIDE_EASING_TOKEN)
    .trim();

  return value || GLIDE_EASING_FALLBACK;
}
