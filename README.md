# Earl Studio

A **genre-agnostic, modular 3D short-video studio** designed for **phone-steered supervision** and **zero-edit Google Colab rendering**.

Whether the story is a **child's POV family drama inside a house**, an **"In This Town..."** surreal rule, **Pinoy horror**, **fantasy/bosses**, or **comedy**, every character, room, exterior street, prop, animation, sound effect, and subtitle automatically inherits our locked **A-Tier Masterpiece Standard** (`r6_v4` + `design-system/`).

## Quick Workflow
1. **Read the locked standards first** (automatic for all AI agents via [`AGENT_RULES.md`](./AGENT_RULES.md)).
2. **Supervise via QA sheets & full-res stills** (`turntable`, `expressions`, `room_preview`, `start`/`mid`/`end` shots) gated by our adversarial **Doubtful QA Checker** (blocks anything below grade **`A`**).
3. **Give plain-English notes** from your phone or reply **`LOCK`** to finalize assets in `assets/registry.json`.
4. **Render on Google Colab (zero edits):** Open `colab/runner.ipynb` and tap **Run All**. Colab pulls the `production` branch, reads `production/manifest.json`, runs the queued job, and saves the output to your Google Drive (plus GitHub push-back when `GITHUB_TOKEN` is set in Colab Secrets).

## Key Files
- [`AGENT_RULES.md`](./AGENT_RULES.md) — **Read first (for any AI agent/model):** mandatory read-first standards, logging, HITL, & Doubtful QA rules.
- [`HANDOVER.md`](./HANDOVER.md) — Live single-page studio state snapshot (anti-hallucination handover).
- [`DECISIONS.md`](./DECISIONS.md) — Chronological decision-point & prompt-interpretation log (`DP-001`–`DP-015`…).
- [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) & [`tokens.json`](./design-system/tokens.json) — **LOCKED `r6_v4` Masterpiece visual system** (matte curved R6, `v4.2+` zero-tongue faces, zero solid colors, PBR textures, no literal bubbles, zero continuous camera shake, `earl_bold_gold_pop` subtitles).
- [`design-system/USER_ITERATION_HISTORY.md`](./design-system/USER_ITERATION_HISTORY.md) — Complete chronicle of user prompts, critiques, and "never repeat" anti-patterns (`DP-001`–`DP-015`).
- [`design-system/guides/`](./design-system/guides/) — Locked Masterpiece guides for **Environments/PBR**, **JT-Animation**, **4-Bus Stereo SFX/Mix**, **Doubtful QA Checker**, **Pacing**, **New Assets**, **Archetypes**, and **`@Chronoweft` Bosses**.
- [`templates/qa_report_template.md`](./templates/qa_report_template.md) — Reusable adversarial QA audit checklist.
- `production/manifest.json` — Remote control read by static Colab runner.
- `colab/runner.ipynb` — Static 1-tap runner notebook (**never edit**).
- `assets/registry.json` — Live status tracker (`draft` | `in_review` | `locked`).
