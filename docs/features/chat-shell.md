# Feature: Chat Shell (M1)

- **Status:** done
- **PRD:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-6 · **Milestone:** M1 — Chat shell
- **Owner / agents:** Samin Arab Ahmadi + Gemini / Antigravity (reviewed by Claude Opus)

## Goal

Deliver Khodrochi's responsive, Persian RTL chat shell on `/`—covering the centered empty landing screen, first-send hero fade-out + center-to-bottom FLIP glide, animated busy ring, word-by-word mock streaming, inline error recovery, accessible mobile history drawer, and `localStorage`-persisted chat history behind `ChatHistoryRepository`.

## Design

- **Empty-screen layout (Option A):** Matches `design-reference/empty-chat-mockup.jpg` + `chat-prototype-v2.html` tokens with a centered hero greeting, 4-platform list (`دیوار • باما • شیپور • خودرو ۴۵`, wrapping cleanly on 360 px), auto-growing multiline typewriter composer (`MAX_USER_MESSAGE_LENGTH = 500`, `Enter` submits, `Shift+Enter` inserts newline, clamps at `160 px` with vertical scrollbar), and 4 suggestion tiles. The interactive Colorfigures 3D car model is deferred to a dedicated `next/dynamic` batch so initial route JS stays lean.
- **Instant LCP & FR-2 hero exit + FLIP glide (`< 600 ms`):** `HeroGreeting` and `SuggestionGrid` render visible immediately in SSR HTML (`initial={false}` on both `AnimatePresence` and `m.div`) and fade out (`opacity: 0, y: -8`, `180 ms`) via Framer Motion `<AnimatePresence initial={false} mode="popLayout">` + `m.div` inside `<MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict>`. Separately, the composer glides center-to-bottom via Web Animations API (`translateY`, `480 ms`, reading `--ease-glide` from CSS via `getGlideEasing()`), explicitly skipping WAAPI motion when `prefersReducedMotion()` is true (since `MotionConfig` governs `m.*` animations, not WAAPI).
- **Hydration-safe history:** `useChatShell` subscribes to `LocalStorageChatHistoryRepository` via React 19's `useSyncExternalStore` (`createHistoryStore`), returning an empty server snapshot during SSR and syncing across tabs only when `event.key === CHAT_HISTORY_STORAGE_KEY || event.key === null`. *Accepted SSR tradeoff:* users with saved history briefly see the empty-history card until client hydration populates the sidebar, avoiding hydration mismatches.
- **Mid-stream durability & race safety:** User turns are saved immediately to `ChatHistoryRepository` at send time, so switching sessions or clicking «گفتگوی جدید» mid-stream never loses the user's prompt. Any already-streamed partial reply is persisted with `status: "error"` («پاسخ ناتمام ماند»), while a synchronous `busyRef` prevents same-tick double submits. Retrying after a responder error reuses the existing user turn without duplicating bubbles.
- **Accessibility & 360 px craft:** No raw HTML rendering (strictly React text nodes) and zero UI emojis. `MessageList` sets `aria-busy` while streaming and announces only completed assistant messages via a separate visually-hidden `role="status"` live region (preventing per-word screen-reader spam and double-announcing `role="alert"` errors). Near-bottom autoscroll uses `behavior: "auto"` while streaming and respects users who scroll up. The mobile drawer locks body scroll, moves focus in, traps `Tab`/`Shift+Tab`, closes on `Escape`, and restores focus to the hamburger button (`aria-haspopup="dialog"`, `aria-expanded`); its keyboard trap pauses while `DeleteAlert` is open above it so `Escape` closes only the alert. `ChatComposer` restores focus when `busy` clears unless the user moved focus outside the form; session delete buttons use 44×44 px touch targets, open `DeleteAlert` with initial focus on safe «انصراف», restore trigger focus on cancel/Escape/backdrop dismiss, and restore neighbor/composer focus on confirmed delete; message bubbles wrap unbroken tokens (`break-words [overflow-wrap:anywhere]`).

## Files

- `src/app/page.tsx` — thin Server Component rendering `ChatShell`.
- `src/app/globals.css` — added `.khodrochi-lane-bg` and `.khodrochi-stream-cursor`; wrapped base `body` and `:focus-visible` rules in `@layer base` for Tailwind CSS v4 utility override compatibility.
- `src/components/ui/atoms/Button.tsx` — added `shrink-0` to `size="icon"` buttons and switched props to React 19 `ComponentPropsWithRef<"button">` for focus restoration refs.
- `src/lib/motion.ts` (+ `motion.test.ts`) — single shared `prefersReducedMotion()`, `GLIDE_BEZIER`, and `getGlideEasing()` (reads `--ease-glide`).
- `src/features/chat/constants.ts` (+ `constants.test.ts`) — landing suggestions, typewriter placeholders, error/aborted Persian copy, platform badges, and deterministic M1 mock responder across all 4 PRD intents.
- `src/features/chat/store/historyStore.ts` (+ `historyStore.test.ts`) — `useSyncExternalStore` adapter over `ChatHistoryRepository` with filtered `storage` sync.
- `src/features/chat/lib/sessionHelpers.ts` (+ `sessionHelpers.test.ts`) — pure session builders, title formatting, `withAssistantReply`, and cancellable `streamWords` helper.
- `src/features/chat/hooks/useTypewriter.ts` (+ `useTypewriter.test.ts`) — hold-first, reduced-motion-safe Persian placeholder typewriter.
- `src/features/chat/hooks/useDialogFocusTrap.ts` — WCAG 2.4.3 modal scroll lock, Tab focus trap, Escape close, optional `paused` state for nested top-layer dialogs, and focus restoration.
- `src/features/chat/hooks/useChatShell.ts` — active session, `busyRef` guard, immediate persistence, streaming/abort state, retry, and repository CRUD.
- `src/features/chat/components/Topbar.tsx` — sticky blurred header with a compact top «در حال توسعه» development-status strip (`Wrench` icon + mobile/desktop Persian preview notice using semantic `--amber-*` tokens), consistent hamburger (`Menu`) sidebar toggle on both mobile and desktop (`aria-expanded`, mobile `aria-haspopup="dialog"`), «گفتگوی جدید», and `AccountPlaceholder` (FR-6).
- `src/features/chat/components/SessionListItem.tsx`, `ChatSidebar.tsx` — persistent desktop rail (`lg:`) + WCAG-compliant mobile modal drawer with empty history state, 44×44 px session delete guarded by `DeleteAlert` (showing the target chat title and pausing mobile drawer Escape/Tab while open), and post-cancel/post-delete focus restoration.
- `src/features/chat/components/HeroGreeting.tsx` — centered greeting, semantic `<ul>` 4-platform legend (`دیوار • باما • شیپور • خودرو ۴۵`), and `role="group"` `SuggestionGrid`.
- `src/features/chat/components/ChatComposer.tsx` (+ `ChatComposer.test.tsx`) — `BusyRing`-wrapped auto-growing `<textarea>` (`rows={1}`, `maxLength={500}`, `160 px` clamp + vertical scroll, `Enter` submit / `Shift+Enter` newline) disabled while busy (FR-3) with post-busy focus restoration.
- `src/features/chat/components/MessageBubble.tsx`, `MessageList.tsx` (+ `MessageList.test.tsx`) — `aria-busy` thread, `sr-only` completion announcer, near-bottom smart autoscroll, overflow-safe bubbles, aborted-reply badge, and inline `StateCard` retry.
- `src/features/chat/components/ChatShell.tsx` (+ `ChatShell.test.tsx`) — top-level composition, `AnimatePresence` hero exit, and WAAPI FLIP glide.
- `src/features/chat/index.ts` — feature public surface.

## Tests

- **Unit & Component (`npm run test`):** 21 test files, 88 tests passing — covering `motion`, `carSchema` (including `khodro45`), `chatSchema` (500-char limit), `Button` (including `danger`), `Badge` (`khodro45` tone), `DeleteAlert` (initial focus on safe Cancel, Cancel/Escape/backdrop dismiss, confirm), `buildMockReply` (4 intents) & `PLATFORM_SOURCES`, `historyStore` (storage event filtering & clear), `sessionHelpers`, `useTypewriter` (no frame-0 flicker, paused, reduced-motion), `ChatComposer` (multiline Enter/Shift+Enter, 500-char limit, 160 px height clamp/scroll, busy ring, focus restore), `MessageList` (smart autoscroll, overflow-wrap), and `ChatShell` (landing → send → FR-3 deferred busy ring & focus restore → B1 mid-stream switch preserving user prompt & aborted partial reply → same-tick double submit → `DeleteAlert` confirm/cancel/Escape + active delete focus + mobile drawer Escape isolation → reload remount persistence → mobile drawer focus trap & Escape restore → error retry without duplicate user bubbles).
- **Static & build:** `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), and `npm run build` all pass cleanly.
- **Browser visual QA (`http://localhost:3000/` & `/ui-kit`):** Verified at **1440×900** and **360×780** (`dir="rtl"`, `lang="fa"`, Yekan Bakh FaNum loaded, 0 console errors/warnings, 0 horizontal overflow), including `DeleteAlert` top-layer centering, safe-Cancel initial focus, Cancel/Escape/backdrop dismiss, active delete focus to composer, and mobile drawer `Escape` isolation.
- **E2E & Accessibility (`npm run test:e2e`):** 4/4 Playwright + `@axe-core/playwright` tests passing across `mobile-360` (360×780) and `desktop-1440` (1440×900) in `tests/e2e/chat-shell.spec.ts` — verifying RTL attributes, zero horizontal overflow, 0 serious/critical WCAG 2.2 AA axe violations on landing & active thread, prompt send & reply streaming, `localStorage` persistence across reload (mobile drawer & desktop sidebar), and `DeleteAlert` safe Cancel focus, Escape isolation, and confirmed deletion.
- **Not yet verified:** Lighthouse mobile audit (planned in M2/T19 & M5).

## Known limitations / follow-ups

- Assistant responses are deterministic M1 mock replies; M2 plugs in `cars.json` filtering/cards and M3 replaces the default responder with `POST /api/chat` + OpenRouter streaming.
- 3D Colorfigures interactive car showcase will be integrated as a dedicated lazy-loaded batch later.

## Changelog

| Date | Change | Agent |
| :--- | :--- | :--- |
| 2026-12-15 | Implemented M1 Chat Shell organisms, `useSyncExternalStore` history sync, FLIP glide, mock streaming, tests, and browser-verified 360 px / 1440 px fixes. | Gemini / Antigravity |
| 2026-12-15 | Resolved all Batch 2 code-review findings (B1 + S1–S10 + N1–N9): immediate user-turn persistence & aborted partial `status: "error"`, `busyRef` guard, shared `src/lib/motion.ts`, `sessionHelpers`, `AnimatePresence` hero exit, WCAG 2.4.3 mobile drawer focus trap, smart streaming autoscroll, `sr-only` completion announcer, 44 px delete targets, focus restoration, and expanded suite to 72 tests. | Gemini / Antigravity |
| 2026-12-15 | Upgraded `ChatComposer` to auto-growing multiline `<textarea>` (`MAX_USER_MESSAGE_LENGTH = 500`, `Enter` submit / `Shift+Enter` newline, `160 px` clamp + scroll), unified `Topbar` hamburger (`Menu`) across mobile & desktop, and added **خودرو ۴۵** (`khodro45`, `#C2410C`) as the 4th platform across tokens, palette, Zod schemas, `Badge`, `/ui-kit`, chat UI, and PRD/feature docs (77 tests). | Gemini / Antigravity |
| 2026-12-19 | Added `DeleteAlert` confirmation modal to chat history deletion (`ChatSidebar` + `useDialogFocusTrap` `paused` guard), preventing accidental deletes on desktop and mobile drawer with Cancel/Escape/backdrop dismissal and full focus restoration (88 tests + live 1440px/360px browser QA). | Gemini / Antigravity |
| 2026-12-19 | Added automated Playwright + `@axe-core/playwright` E2E smoke suite (`tests/e2e/chat-shell.spec.ts`) covering landing, streaming, reload persistence, mobile drawer, `DeleteAlert`, and WCAG 2.2 AA scans at 360 px & 1440 px (4/4 passing). | Gemini / Antigravity |
| 2026-12-31 | Added compact semantic-amber «در حال توسعه» top status banner inside `Topbar.tsx` (`DEV_STATUS_*` constants + `ChatShell.test.tsx` coverage) so local/public repo users immediately see the preview status. | Gemini / Antigravity |
