# Rebar BD — রড হিসাব

Offline bilingual (English / বাংলা) reinforcement-steel quantity calculator for Bangladesh construction. Computes how much rod (rebar) a slab, beam, column or footing needs — bar counts, lengths and weight in kg — then totals a whole project with wastage and an estimated cost in taka.

## Problem

Before ordering rod for a house or building in Bangladesh, a builder needs a quick quantity take-off: how many bars, how long, how many kg, and what it will cost at the local per-kg rate. Guessing wastes money; a spreadsheet is overkill on site. Rebar BD does the take-off in the browser, offline, in English or Bangla.

## Features

- **Bar weight table** — standard diameters 8/10/12/16/20/25 mm with kg/m (d²/162.2).
- **Slab calculator** — length × width, bar dia, spacing → bars both ways, total length and kg.
- **Beam calculator** — top/bottom steel, stirrups with cover, spacing and hooks.
- **Column calculator** — main bars (with 50d splice lap) and ties.
- **Footing calculator** — square footing, bars both ways with cover.
- **Project estimate** — add elements to a project list, set wastage % and price per kg (৳), get total steel, wastage, grand total and estimated cost.
- **Data** — JSON export, strict import validation (a bad file is rejected with data intact), clear-all, clearly-labelled demo project.
- **Bilingual** — full EN/বাংলা toggle with Bengali digits, persisted.
- **Offline & private** — zero network requests; all data stays in the browser's localStorage.

## Engineering basis (planning estimate, not a structural design)

- Unit weight: kg/m = d² / 162.2 (steel density 7850 kg/m³).
- Hook / anchorage allowance: 9d at each bar end; stirrup/tie hook 10d each end.
- Lap length: 50d per lap; standard bar length 12 m, so bars longer than 12 m get laps.
- Column main bars include one 50d splice lap per bar.
- **This app is a quantity take-off for budgeting and ordering only. It does not design reinforcement. Always get reinforcement designed by a licensed structural engineer before building.**

## Hand-verified examples

| Element | Inputs | Result |
|---|---|---|
| Slab | 6 m × 4 m, 12 mm @ 150 mm | 27 + 41 bars, 340.69 m, **302.46 kg** |
| Beam | 5 m, 250×450 mm, top 2×12, bottom 3×16, stirrups 8 mm @ 150 mm | 34 stirrups, **52.54 kg** |
| Column | 3 m, 300×300 mm, main 4×16, ties 8 mm @ 150 mm | 21 ties, **33.60 kg** |
| Footing | 1.5 m square, 12 mm @ 150 mm, cover 50 mm | 10 bars each way, **28.69 kg** |

## Stack

Vanilla HTML + CSS + JavaScript. No build step, no dependencies, no backend. Pure calculation module (`js/calc.js`) is shared between the browser and the Node test suite.

## Prerequisites

Any modern browser. For tests: Node.js 18+ (uses the built-in WebSocket client for the headless-Chrome smoke test).

## Install & run

```bash
# just open it — no install, no server needed
open index.html        # or double-click it
```

## Dev commands

```bash
node tests/test.js          # 57 Node unit tests (calc maths + validation)
node tests/smoke.mjs 1280   # 59 headless-Chrome UI checks, desktop
node tests/smoke.mjs 390    # 59 headless-Chrome UI checks, mobile
```

The smoke test drives the Playwright-cached `headless_shell` over CDP; it needs `~/.cache/ms-playwright/chromium_headless_shell-1187/`.

## Environment

None. No API keys, no secrets, no network.

## Testing

- `tests/test.js`: **57/57 pass** — bar-weight table, lap rules, all four calculators against hand-computed values, project totals, validation ranges.
- `tests/smoke.mjs`: **59/59 pass at 1280×800 and 59/59 at 390×844** — load, validation errors, all four calculators in the real UI, add/delete, demo project, bad/good JSON import, reload persistence, EN↔বাংলা toggle, no horizontal overflow, 0 console errors, 0 failed requests.

See `TEST_RESULTS.md` for the full report.

## Deployment

Static site. GitHub Pages (main branch, root) — live at https://fahad3235.github.io/rebar-bd/.

## Limitations

- Planning estimate only — not a structural design (see above).
- Rectangular slabs and square footings only; no circular columns, no cranked bars, no two-way slab edge conditions.
- Prices are user-entered; the app ships with no rate data (rod prices change daily).
- Import accepts only files exported by this app (`app: "rebar-bd"`).

## Status

Factory run #472 (2026-11-28, 17:00 slot). Built, tested and verified locally; published to GitHub Pages.
