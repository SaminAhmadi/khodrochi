# 0012 — SVG car silhouettes and a 2D top-down paint map

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-3

## Context

FR-23 car cards need a visual and a body-paint map. Mock listings have no photos. The approved prototype (`design-reference/chat-prototype-v2.html`) uses tinted SVG side silhouettes and a 3D "karshenasi" inspector.

## Options considered

1. **Stock/AI photos per model** — realistic, but sourcing/licensing effort, image weight, and CLS risk.
2. **Tinted SVG side silhouette + 2D top-down paint map** — matches the prototype, zero network weight, no layout shift, token-driven colours.
3. **3D inspector in every card** — impressive, but heavy JS on the results path.

## Decision

Option 2 for M2. The interactive 3D inspector remains deferred to a dedicated lazy-loaded (`next/dynamic`) batch.

## Consequences

- Paint map must expose an accessible text summary (e.g. «کاپوت رنگ‌شده، گلگیر جلو چپ تعویضی») since colour alone can't convey status (WCAG 1.4.1).
- Panel colours come from design tokens (`--green`, `--amber`, …), never hard-coded hex.

## Related

PRD FR-23; [design-reference/README.md](../../design-reference/README.md); [chat-shell feature doc](../features/chat-shell.md) (3D deferral).
