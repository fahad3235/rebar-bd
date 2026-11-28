# TEST_RESULTS.md — Rebar BD (factory run #472, 2026-11-28 17:00 slot)

## Unit tests — `node tests/test.js`

**57 passed, 0 failed** (one failure found and fixed during the run: `validateCommon`
required `lengthM`, which columns don't have — fixed, re-run green).

Hand-computed expectations, verified independently of the code:

| Check | Expected | Got |
|---|---|---|
| Bar weights 8/10/12/16/20/25 mm | 0.395 / 0.617 / 0.888 / 1.578 / 2.466 / 3.853 kg/m | exact to 0.001 |
| Lap rules | 12 m → 0 laps; 12.01 m → 1; 24.5 m → 2; 13.216 m 12 mm bar → 13.816 m | exact |
| Slab 6×4 m, 12 mm @ 150 mm | 27 bars (6.22 m) + 41 bars (4.22 m) = 340.69 m, **302.46 kg** | exact to 0.05 |
| Beam 5 m, 250×450, top 2×12, bottom 3×16, stirrups 8 mm @ 150 | top 9.26 + bottom 25.04 + 34 stirrups 18.24 = **52.54 kg** | exact to 0.05 |
| Column 3 m, 300×300, main 4×16, ties 8 mm @ 150 | main 23.99 (3.80 m/bar incl. 50d lap) + 21 ties 9.61 = **33.60 kg** | exact to 0.05 |
| Footing 1.5 m², 12 mm @ 150, cover 50 | 10 bars each way, 1.62 m/bar, 32.32 m, **28.69 kg** | exact to 0.05 |
| Project totals (52.54 + 33.60 kg, 5% wastage, ৳95/kg) | total 86.14, wastage 4.31, grand 90.45 kg, cost **৳8,592** | exact |
| Validation | spacing 40, length 0, dia 14, depth 100, topCount 0, mainCount 3, cover 150, wastage 25, price −1 all rejected; valid inputs accepted | all pass |

## Headless-Chrome smoke tests — `node tests/smoke.mjs`

**59/59 passed at 1280×800 and 59/59 passed at 390×844** (raw CDP, headless_shell-1187, file://).
Screenshots: `tests/smoke-1280.png`, `tests/smoke-390.png` — both visually checked: clean
layout, weight table, tabs and forms render correctly at both widths.

Coverage: load (title, heading, tagline, 4 tabs, 6-row weight table with 0.888 / 3.853 kg/m),
project empty state, slab validation error (spacing 40 → "50–500 mm", no result, add disabled),
slab calc in UI (302.46 kg, 27 bars, 340.69 m), add-to-project, totals with 5% wastage
(317.58 kg), cost ৳30,170 at ৳95/kg, wastage 25 rejected (stays 5), beam 52.54 kg /
34 stirrups, column 33.60 kg / 21 ties, footing 28.69 kg / 10 bars each way, running
totals 355.00 → 388.60 → 417.29 kg, delete (114.83 kg), demo project (388.60 kg, note
visible), bad JSON import rejected with data intact, good JSON import (52.54 kg,
৳5,517 at ৳100/kg), reload persistence, EN↔বাংলা toggle (tagline, tab label, Bengali
digits ৫২.৫৪, lang persisted), no horizontal overflow at either width, **0 console
errors, 0 failed network requests** across the whole run.

## Notes

- No fabricated data: all weights/lengths are computed from the standard d²/162.2
  formula and the stated hook/lap allowances; prices are user-entered only.
- One test-side fix during the run (validation bug above); no repair cycles needed
  for the UI — smoke passed on the first full run at both widths.
