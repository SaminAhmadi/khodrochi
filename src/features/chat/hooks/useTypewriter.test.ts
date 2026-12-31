import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { STATIC_PLACEHOLDER, TYPEWRITER_PLACEHOLDERS } from "../constants";
import { useTypewriter } from "./useTypewriter";

const originalMatchMedia = window.matchMedia;

function setReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockReturnValue({ matches } as MediaQueryList),
  });
}

describe("useTypewriter", () => {
  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it("keeps STATIC_PLACEHOLDER without blanking on first frame and advances after hold", async () => {
    vi.useFakeTimers();
    setReducedMotion(false);

    const { result } = renderHook(() => useTypewriter(false));

    // Initial frame and during HOLD_MS: stays on phrase 0 with zero blank flicker (N7).
    expect(result.current).toBe(STATIC_PLACEHOLDER);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(result.current).toBe(STATIC_PLACEHOLDER);

    // After HOLD_MS (1600ms) + erase steps, starts erasing phrase 0 toward phrase 1.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(900);
    });
    expect(result.current.length).toBeLessThan(STATIC_PLACEHOLDER.length);

    // Eventually types the second placeholder phrase and holds it.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1800);
    });
    expect(result.current).toBe(TYPEWRITER_PLACEHOLDERS[1]);
  });

  it("stays frozen on STATIC_PLACEHOLDER when paused", async () => {
    vi.useFakeTimers();
    setReducedMotion(false);

    const { result } = renderHook(() => useTypewriter(true));
    expect(result.current).toBe(STATIC_PLACEHOLDER);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(result.current).toBe(STATIC_PLACEHOLDER);
  });

  it("stays frozen on STATIC_PLACEHOLDER under prefers-reduced-motion", async () => {
    vi.useFakeTimers();
    setReducedMotion(true);

    const { result } = renderHook(() => useTypewriter(false));
    expect(result.current).toBe(STATIC_PLACEHOLDER);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(result.current).toBe(STATIC_PLACEHOLDER);
  });
});
