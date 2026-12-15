import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getGlideEasing,
  GLIDE_EASING_FALLBACK,
  GLIDE_EASING_TOKEN,
  prefersReducedMotion,
} from "./motion";

const originalMatchMedia = window.matchMedia;

function setMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({ matches } as MediaQueryList),
  });
}

describe("motion helpers", () => {
  afterEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
    document.documentElement.style.removeProperty(GLIDE_EASING_TOKEN);
  });

  it("returns true when prefers-reduced-motion matches", () => {
    setMatchMedia(true);
    expect(prefersReducedMotion()).toBe(true);
  });

  it("returns false when prefers-reduced-motion does not match", () => {
    setMatchMedia(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it("returns false when window.matchMedia is unavailable", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    expect(prefersReducedMotion()).toBe(false);
  });

  it("reads --ease-glide from documentElement when defined", () => {
    document.documentElement.style.setProperty(
      GLIDE_EASING_TOKEN,
      "cubic-bezier(0.1, 0.2, 0.3, 1)",
    );

    expect(getGlideEasing()).toBe("cubic-bezier(0.1, 0.2, 0.3, 1)");
  });

  it("falls back to GLIDE_EASING_FALLBACK when the CSS token is unset", () => {
    expect(getGlideEasing()).toBe(GLIDE_EASING_FALLBACK);
  });
});
