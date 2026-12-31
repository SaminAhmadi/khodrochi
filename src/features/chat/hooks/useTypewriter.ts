"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { STATIC_PLACEHOLDER, TYPEWRITER_PLACEHOLDERS } from "../constants";

const TYPE_CHAR_MS = 48;
const HOLD_MS = 1600;
const ERASE_CHAR_MS = 22;

/**
 * Cycles Persian placeholder examples with a subtle typewriter effect (PRD FR-1).
 * Holds phrase 0 first so the initial SSR placeholder never flickers blank, and
 * freezes on a static string when paused or under `prefers-reduced-motion`.
 */
export function useTypewriter(paused: boolean): string {
  const [text, setText] = useState<string>(STATIC_PLACEHOLDER);
  const [prevPaused, setPrevPaused] = useState(paused);

  if (prevPaused !== paused) {
    setPrevPaused(paused);
    if (paused) {
      setText(STATIC_PLACEHOLDER);
    }
  }

  useEffect(() => {
    if (paused || prefersReducedMotion()) {
      return;
    }

    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        timerId = setTimeout(resolve, ms);
      });

    async function erasePhrase(phrase: string) {
      for (let i = phrase.length; i >= 0 && !cancelled; i -= 2) {
        setText(phrase.slice(0, Math.max(0, i)));
        await sleep(ERASE_CHAR_MS);
      }
    }

    async function typePhrase(phrase: string) {
      for (let i = 0; i <= phrase.length && !cancelled; i += 1) {
        setText(phrase.slice(0, i));
        await sleep(TYPE_CHAR_MS);
      }
    }

    async function runLoop() {
      const firstPhrase = TYPEWRITER_PLACEHOLDERS[0];
      // Start with a hold on the already-visible SSR placeholder (no blank frame).
      await sleep(HOLD_MS);
      if (cancelled) return;
      await erasePhrase(firstPhrase);

      let phraseIndex = 1;
      while (!cancelled) {
        const phrase =
          TYPEWRITER_PLACEHOLDERS[phraseIndex % TYPEWRITER_PLACEHOLDERS.length];
        phraseIndex += 1;

        await typePhrase(phrase);
        await sleep(HOLD_MS);
        await erasePhrase(phrase);
      }
    }

    void runLoop();

    return () => {
      cancelled = true;
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    };
  }, [paused]);

  return paused ? STATIC_PLACEHOLDER : text;
}
