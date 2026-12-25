# Earl Studio

A **genre-agnostic, modular 3D short-video studio** designed for **phone-steered supervision** and **zero-edit Google Colab rendering**.

Whether the story is a **child's POV family drama inside a house**, an **"In This Town..."** surreal rule, **Pinoy horror**, or **comedy**, every character, room, prop, vehicle, effect, and subtitle inherits one locked **Universal Style System** (`design-system/`).

## Quick Workflow
1. **Supervise 1 asset at a time** via fast preview PNG sheets (`turntable`, `expressions`, `room_preview`, `shot_sheet`).
2. **Give plain-English notes** from your phone or reply **`LOCK`** to mark an asset finalized in `assets/registry.json`.
3. **Render on Google Colab (zero edits):** Open `colab/runner.ipynb` and tap **Run All**. Colab pulls the `production` branch, reads `production/manifest.json`, runs the queued job, and saves the output to your Google Drive.

## Key Files
- [`AGENT_RULES.md`](./AGENT_RULES.md) — **Read first (for any AI agent/model):** mandatory logging & HITL rules.
- [`HANDOVER.md`](./HANDOVER.md) — Live single-page studio state snapshot (anti-hallucination handover).
- [`DECISIONS.md`](./DECISIONS.md) — Chronological decision-point & prompt-interpretation log (`DP-001`…).
- `production/manifest.json` — Remote control read by Colab.
- `colab/runner.ipynb` — Static 1-tap runner notebook.
- `design-system/STYLE_BIBLE.md` & `tokens.json` — Universal look (currently testing **Style A: Beveled R6** vs **Style B: Chunky Toy-3D**).
- `assets/registry.json` — Live status tracker (`draft` | `in_review` | `locked`).
