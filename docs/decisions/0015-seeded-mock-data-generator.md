# 0015 — Seeded generator script for mock car data

- **Status:** accepted
- **Date:** 2026-12-19
- **Deciders:** Samin Arab Ahmadi (owner) + Claude Opus / Antigravity (proposed)
- **Plan ref:** D-M2-6

## Context

PRD §7.1 needs ≥ 150 realistic listings (≥ 15 models, 4 sources, multiple cities). The owner has no saved price data and accepted **approximate** prices based on a quick web search — this is mock data, not a valuation source.

## Options considered

1. **Hand-written JSON** — full control, but tedious, inconsistent, and painful to retune when prices move.
2. **Seeded generator script** — reproducible, consistent depreciation rules, retuned by editing one config table.
3. **Faker-style library** — new dependency for little benefit; no Persian car domain knowledge.

## Decision

Option 2. `scripts/generate-cars.ts` (self-contained, own seeded PRNG, no new dependencies) reads `scripts/cars.config.ts` and writes `src/data/cars.json`. Run with `npm run data:cars` (Node 22 `--experimental-strip-types`). The generated file is committed; a Vitest dataset test validates it.

### Price table (late 1405, approximate)

Sources consulted via web search: Bama, Pedal, Eghtesad Online, Z4Car. **Base** = clean car of the reference year with average mileage.

| Brand | Model | Gearbox | Years | Ref. year | Base (Toman) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| سایپا | پراید ۱۳۱ | manual | 1388–1399 | 1398 | 0.95 B |
| سایپا | تیبا ۲ | manual | 1394–1401 | 1400 | 1.30 B |
| سایپا | کوییک | manual / auto | 1397–1403 | 1401 | 1.60 B / 2.00 B |
| سایپا | شاهین | manual / CVT | 1400–1404 | 1403 | 2.40 B / 2.90 B |
| ایران‌خودرو | سمند LX | manual | 1390–1400 | 1398 | 1.30 B |
| ایران‌خودرو | پژو پارس | manual | 1392–1403 | 1401 | 1.90 B |
| ایران‌خودرو | پژو ۲۰۶ تیپ ۲ | manual | 1392–1402 | 1399 | 1.90 B |
| ایران‌خودرو | پژو ۲۰۷ | manual / auto | 1398–1404 | 1403 | 3.30 B / 4.30 B |
| ایران‌خودرو | رانا پلاس | manual | 1398–1403 | 1402 | 2.10 B |
| ایران‌خودرو | سورن پلاس | manual | 1398–1403 | 1402 | 2.40 B |
| ایران‌خودرو | دنا پلاس | manual / auto | 1397–1404 | 1403 | 3.20 B / 4.30 B |
| ایران‌خودرو | تارا | manual / auto | 1400–1405 | 1404 | 3.10 B / 4.30 B |
| ام‌وی‌ام | X22 پرو | auto | 1400–1404 | 1403 | 3.50 B |
| ام‌وی‌ام | X55 پرو | auto | 1400–1404 | 1403 | 5.00 B |
| فونیکس | آریزو ۵ | auto | 1399–1404 | 1403 | 4.20 B |
| فونیکس | تیگو ۷ | auto | 1398–1404 | 1403 | 6.50 B |
| هایما | S7 | auto | 1398–1403 | 1402 | 4.50 B |
| هیوندای | النترا | auto | 1394–1396 | 1395 | 3.50 B |
| کیا | سراتو | auto | 1395–1397 | 1396 | 3.80 B |

### Generation rules (all tunable in `cars.config.ts`)

- **Year:** −6 % per year older than reference, +4 % per year newer.
- **Mileage:** expected 20,000 km/year, ±35 % spread; −1.5 % price per 10,000 km above expected.
- **Body paint:** ~55 % fully original; ~30 % 1–2 painted panels (−3 % each); ~15 % heavier damage (replaced panels −6 % each, occasional roof/pillars).
- **Noise:** ±7 % seeded; prices rounded to 5 million Toman.
- **Sources:** divar 35 % · bama 30 % · sheypoor 20 % · khodro45 15 %.
- **Cities:** تهران (weighted highest), کرج, مشهد, اصفهان, شیراز, تبریز, قم, اهواز.
- **`postedAt`:** within the 30 days before 2026-12-19 (fixed anchor, not the clock).
- **Volume:** ~170 listings.

## Consequences

- Same seed ⇒ identical `cars.json` (tested); retuning is a config edit + `npm run data:cars`.
- Prices are illustrative; UI/README must not present them as real market valuations (PRD NG5).
- Landing copy must match these price levels: the search tile becomes «اتومات بی‌رنگ زیر ۴ میلیارد تو تهران» and the placeholder «با ۲ میلیارد چی بخرم؟» (applied in task T18).
- Revisit the table when Phase 2 introduces real data, or if inflation makes demos look implausible.

## Related

PRD §7.1, §11 (mock data risk), NG1, NG5; [search feature doc](../features/search.md).
