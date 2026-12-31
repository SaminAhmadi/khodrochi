# PRD: Khodrochi (خودروچی) — AI Car Search & Comparison Assistant

| | |
| :--- | :--- |
| **Owner** | Samin Arab Ahmadi |
| **Status** | v1.0 (approved baseline) |
| **Last updated** | 2026-12-31 |
| **Phase covered** | Phase 1 (MVP, mock data) + outlook for Phase 2 |
| **Related** | [`design-reference/`](../design-reference/README.md) (approved UI, source of truth for visuals) |

> **Project purpose:** a personal learning & portfolio project to gain hands-on experience building AI products (LLM integration, structured output, streaming, AI UX). There is **no monetization**; a business plan may be added later as a separate document.
>
> Confirmed decisions are logged in §12. Remaining open items are in §11.

---

## 1. Problem

Buying a used car in Iran means hunting across several classifieds platforms (**Divar**, **Bama**, **Sheypoor**, **Khodro45**), each with its own filters, listing format and price noise. Buyers must:

- repeat the same search on every platform,
- judge whether a price is fair with no reliable market reference (prices move fast with inflation),
- decode paint/body condition (`رنگ‌شدگی`) and mileage claims from free-text descriptions.

The result is hours of manual comparison and a real risk of overpaying.

## 2. Solution summary

A **Persian-first, chat-based AI assistant**. The user describes what they want in natural language (e.g. «اتومات زیر ۱ میلیارد در تهران»). Khodrochi:

1. understands the intent,
2. searches listings aggregated from multiple platforms,
3. presents results as rich, explainable cards (match reason, body-paint map, deal score),
4. compares cars against the market average and gives a plain-language verdict.

## 3. Goals & Non-Goals

### Goals (Phase 1)
- **G1** — A user can go from a natural-language request to a relevant, filtered list of cars in **one message**.
- **G2** — Every result explains *why* it matched and *how good the price is* relative to the market.
- **G3** — Users can compare 2+ cars/models and get a clear verdict with caveats.
- **G4** — A polished, RTL-native experience that matches the approved design (animations, tokens, Vazirmatn).
- **G5** — Validate the core UX and AI intent pipeline end-to-end on mock data before investing in real data ingestion.
- **G6** — Learn and demonstrate production-style AI engineering (schema-validated LLM output, streaming, guardrails, evaluation) in a project that is presentable on a resume/portfolio.

### Non-Goals (Phase 1)
- **NG1** — No scraping or live data from Divar/Bama/Sheypoor/Khodro45. Data comes from a local `cars.json` with a `source` field.
- **NG2** — No user accounts, login, or server-side persistence of chats. The header account icon is a **visual placeholder only**; chat history lives in `localStorage`. Both move to the backend in Phase 2.
- **NG3** — No transactions, contacting sellers, payments, or booking inspections.
- **NG4** — No native mobile apps (responsive web only).
- **NG5** — No guaranteed valuation / legal or financial advice. Verdicts are informational.
- **NG6** — No English UI or i18n framework. The product is **Persian only** (the English mockup is a layout reference; all UI copy is Persian).
- **NG7** — No monetization, ads, or payment features.

## 4. Target Users

| Persona | Context | Needs | Frustrations |
| :--- | :--- | :--- | :--- |
| **Reza — first-time buyer** (25–35, Tehran) | Fixed budget, limited car knowledge | "What can I get for 800M?", plain explanations | Jargon, doesn't know fair price |
| **Maryam — family upgrader** (30–45) | Comparing a few known models (e.g. Tara vs Dena+) | Side-by-side comparison, reliability, value | Info spread across sites |
| **Ali — deal checker** | Already found an ad | "Is this ad overpriced?" | No market benchmark |

Primary language: **Persian**. Primary device: **mobile web (mobile-first design)**; desktop is secondary but fully supported (sidebar layout in mockup).

## 5. User Stories

- **US-1** — As a buyer, I want to describe my needs in Persian free text so that I don't have to fill in filter forms.
- **US-2** — As a buyer, I want to see results from all platforms in one list, tagged by source, so that I don't have to search four sites.
- **US-3** — As a buyer, I want to remove a filter chip and instantly see updated results so that I can refine without retyping.
- **US-4** — As a buyer, I want each car to show why it matched and its paint condition so that I can shortlist quickly.
- **US-5** — As a buyer, I want to compare models/ads against the market average so that I know which is the better deal.
- **US-6** — As a buyer, I want to ask general car questions (maintenance, reliability, common issues) so that I can decide confidently.
- **US-7** — As a buyer, I want to start new chats and revisit previous ones so that I can work on several searches.
- **US-8** — As a user who goes off-topic, I want a friendly redirect with suggestions so that I know what the assistant can do.

## 6. Functional Requirements

Priority: **Must** = MVP blocker · **Should** = MVP if time allows · **Could** = later.

### 6.1 Chat shell & landing
| ID | Requirement | Priority | Acceptance criteria |
| :--- | :--- | :--- | :--- |
| FR-1 | Empty state shows greeting, centered input with typewriter placeholder, and 4 suggestion tiles | Must | Matches `empty-chat-mockup.jpg`; clicking a tile sends its prompt |
| FR-2 | On first send, hero fades out and input glides to bottom (FLIP); chat view opens | Must | Animation completes < 600 ms; disabled under `prefers-reduced-motion` |
| FR-3 | Input shows "busy ring" (conic gradient) while AI is working; send disabled during request | Must | Ring visible from send until stream ends or errors |
| FR-4 | Sidebar with "New chat" and chat history list | Should | History stored in `localStorage`; survives reload; storage access isolated behind a small repository interface so it can be swapped for a server API in Phase 2 |
| FR-5 | Assistant responses stream token-by-token | Must | First token visible < 2 s (p50) |
| FR-6 | Header shows logo and account icon as a **non-functional placeholder** | Must | Icon is visible but has no login flow; optional «به‌زودی» (coming soon) tooltip |

### 6.2 Intent routing (AI)
| ID | Requirement | Priority | Acceptance criteria |
| :--- | :--- | :--- | :--- |
| FR-10 | Each user message is classified by the LLM into `search` \| `compare` \| `qa` \| `off_topic` with extracted parameters | Must | LLM returns JSON validated by a Zod schema; invalid output → one retry, then graceful `qa` fallback |
| FR-11 | `search` extracts structured filters: brand, model, year range, price range, mileage max, gearbox, city, body condition | Must | ≥ 90% correct extraction on a 30-prompt Persian test set |
| FR-12 | Persian numerals & spoken prices are normalized («۸۰۰ میلیون», «یک و نیم میلیارد», "1B") | Must | Unit tests cover digit sets and units (هزار/میلیون/میلیارد, تومان) |
| FR-13 | Conversation context is kept within a chat (follow-ups like «ارزون‌ترش چی؟» refine the previous search) | Should | Last N messages sent as context |

### 6.3 Search results (`search` intent)
| ID | Requirement | Priority | Acceptance criteria |
| :--- | :--- | :--- | :--- |
| FR-20 | Road tracker shows search progress per platform (Divar → Bama → Sheypoor → Khodro45) with live counts | Must | Counts equal actual matches per `source` |
| FR-21 | Streamed summary text above results | Must | — |
| FR-22 | Removable filter chips reflecting extracted filters | Must | Removing a chip re-filters **client-side**, no new LLM call |
| FR-23 | Horizontally scrollable car cards: title, year, mileage, price (spoken Toman), city, source tag, body-paint map, match-reason pill | Must | All fields render with Persian digits |
| FR-24 | Results sorted by relevance, then deal score | Should | — |
| FR-25 | Empty result state suggests relaxing a specific filter | Must | Suggests the most restrictive filter |

### 6.4 Comparison (`compare` intent)
| ID | Requirement | Priority | Acceptance criteria |
| :--- | :--- | :--- | :--- |
| FR-30 | Market price track: ads plotted on a shared price axis with a market-average marker | Must | Market average computed from dataset (same model, ±1 year) |
| FR-31 | Deal-score ring per option (0–100) | Must | Score formula documented (see §7.2) and unit-tested |
| FR-32 | Streamed verdict + caution chip (e.g. limited data, high mileage) | Must | Caution shown when sample size < 5 |

### 6.5 Q&A and guardrails
| ID | Requirement | Priority | Acceptance criteria |
| :--- | :--- | :--- | :--- |
| FR-40 | `qa`: streamed answer + 1–3 follow-up chips | Must | — |
| FR-41 | `off_topic`: friendly guardrail card (U-turn steering wheel) + suggestions | Must | No LLM answer to off-topic content |
| FR-42 | Ad-link analysis ("paste an ad link", "Is this ad overpriced?") | Could | Phase 2 — requires real data |

## 7. Data & AI

### 7.1 Data model (Phase 1 `cars.json`)
```ts
Car {
  id: string
  source: "divar" | "bama" | "sheypoor" | "khodro45"
  brand: string; model: string; trim?: string
  year: number              // Shamsi (Solar Hijri) year, e.g. 1400 — used in data AND UI
  mileageKm: number
  priceToman: number
  city: string
  gearbox: "manual" | "automatic"
  bodyPaint: Record<Panel, "original" | "painted" | "replaced">
  url?: string; postedAt: string
}
```
Target: **≥ 150 realistic listings**, ≥ 15 models, all 4 sources, multiple cities.

### 7.2 Deal score (initial defaults — to be tuned in M4)
`marketAvg` = median price of same brand+model, year ±1 (Shamsi), from the dataset.

`score = clamp(50 + 100 × (marketAvg − price) / marketAvg − paintPenalty − mileagePenalty, 0, 100)`

| Penalty | Default rule | Cap |
| :--- | :--- | :--- |
| `paintPenalty` | −4 per **painted** panel, −8 per **replaced** panel; −10 extra if roof or pillars are painted/replaced (structural) | 30 |
| `mileagePenalty` | expected km = 20,000 × car age (current Shamsi year − model year); −2 per 10,000 km above expected; no bonus for low mileage | 15 |

Score bands for UI: **≥ 70** good deal (green) · **40–69** fair (neutral) · **< 40** expensive/risky (amber).

All weights live in one config object (e.g. `src/lib/dealScore.config.ts`) and are covered by unit tests with hand-checked example cars, so they can be tuned without touching logic.

### 7.3 LLM
- Provider: **OpenRouter** via the `openai` SDK; key and model in server-only env vars (`OPENROUTER_API_KEY`, `OPENROUTER_MODEL`).
- All LLM calls happen in server route handlers; the key is never exposed to the client.
- The LLM **only** classifies intent / extracts filters / writes prose. Filtering, pricing and scoring are **deterministic code** so that numbers are never hallucinated.
- Output schemas validated with **Zod**.
- **Model choice is deferred** until M3 is implemented. Selection criteria: (1) intent/filter accuracy on the Persian test set, (2) Persian prose quality, (3) first-token latency, (4) cost (free tier preferred). Benchmark 2–3 OpenRouter models and record results in the decision log (§12).

## 8. Non-Functional Requirements

| Area | Requirement |
| :--- | :--- |
| **Localization** | Persian only. RTL (`dir="rtl"`, `lang="fa"`), Persian digits everywhere, Shamsi years, prices as spoken Toman («۹۴۰ میلیون», «۱٫۰۲ میلیارد») |
| **Performance** | LCP < 2.5 s on 4G mobile; first streamed token < 2 s p50; client re-filter < 100 ms |
| **Accessibility** | WCAG 2.2 AA contrast; full keyboard use; `aria-live` for streamed messages; respects `prefers-reduced-motion` |
| **Security** | Never render raw user/LLM text as HTML; API key server-only; per-IP rate limit on chat endpoint |
| **Reliability** | Graceful error card + retry on LLM failure/timeout (15 s) |
| **Cost** | Phase 1 runs on a free OpenRouter model; ≤ 2 LLM calls per user message |
| **Responsive** | **Mobile-first**: design and build for 360 px first, then enhance up to 1440 px desktop; sidebar is a drawer on mobile and persistent on desktop; touch targets ≥ 44 px |
| **Design fidelity** | Uses tokens & easings from `design-reference/README.md`; Framer Motion for animation |

## 9. Success Metrics

**Phase 1 (internal / user testing with ~10 people)**
- ≥ 90% intent classification accuracy on the test set
- ≥ 8/10 testers find a relevant car within 2 messages
- Median time from first message to shortlist < 60 s
- SUS (usability) score ≥ 75

**Learning & portfolio outcomes**
- Public GitHub repo with a clear README, architecture diagram, and screenshots/GIF of the main flows
- Deployed live demo (e.g. Vercel) that works without setup
- An evaluation script for intent classification with results documented in the repo
- A short write-up of key AI engineering decisions (structured output, guardrails, why numbers are computed in code)

## 10. Scope & Milestones

| Milestone | Contents | Target |
| :--- | :--- | :--- |
| **M0 — Foundation** ✅ | Next.js, TS, Tailwind, Zod, OpenAI SDK, Framer Motion, Vazirmatn, RTL | Done |
| **M1 — Chat shell** ✅ | FR-1 … FR-6 (static responses, history, DeleteAlert) | Done |
| **M2 — Data + search** ✅ | `cars.json`, filtering, price normalization, FR-20 … FR-25 | Done |
| **M3 — AI routing** | FR-10 … FR-13, streaming, guardrails FR-40/41 | _TBD_ |
| **M4 — Compare** | FR-30 … FR-32, deal score | _TBD_ |
| **M5 — Polish & test** | a11y, performance, error states, user testing | _TBD_ |
| **Phase 2** | Real backend & data ingestion (legal/ToS review), user accounts (replaces placeholder icon), server-side chat persistence (replaces `localStorage`), ad-link analysis, price history | Later |
| **Optional** | Business plan document | Later, if desired |

## 11. Risks, Assumptions & Open Questions

### Risks
| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Free LLM models are slow, rate-limited or weak in Persian | Poor UX | Abstract the model behind env var; benchmark 2–3 models on the Persian test set |
| LLM hallucinates prices/specs | Trust loss | Numbers come only from code/data; LLM receives computed facts |
| Platform ToS / legal limits on scraping (Phase 2) | Blocks real data | Investigate official APIs/partnerships before building ingestion |
| Mock data unrealistic → misleading UX validation | Wrong conclusions | Base `cars.json` on real current price ranges |
| Fast inflation makes static market averages stale | Wrong deal scores | Phase 2: time-windowed averages |

### Open Questions
- **Q4** — Deal-score weights: initial defaults defined in §7.2. **Revisit in M4** after testing against realistic example cars.
- **Q5** — Production LLM model: **decide after M3** using the criteria in §7.3.
- Milestone target dates are **TBD** and will be set as work progresses.

## 12. Decision Log

| # | Date | Decision | Rationale / revisit when |
| :--- | :--- | :--- | :--- |
| D1 | 2026-12-13 | Header account icon is a **placeholder only** in Phase 1 | Implement with real backend & data (Phase 2) |
| D2 | 2026-12-13 | Chat history stored in **`localStorage` only** | Switch to server persistence when backend is added |
| D3 | 2026-12-13 | Model years use the **Shamsi** calendar in data and UI | Audience is mostly Persian |
| D4 | 2026-12-13 | **Persian-only** UI; no English | Not needed for target audience |
| D5 | 2026-12-13 | **No monetization**; project goal is learning + portfolio | Business plan may be added later |
| D6 | 2026-12-13 | Deal-score weights start with defaults in §7.2 | Tune in M4 |
| D7 | 2026-12-13 | LLM model choice deferred | Benchmark after M3 |
| D8 | 2026-12-13 | Owner: Samin Arab Ahmadi; milestone dates TBD | Set dates as milestones start |
| D9 | 2026-12-13 | **Mobile-first** design; desktop secondary | Primary audience browses on phones |
