# Earl Studio (2.5D Mode) — Agent Operating Rules (Read First)

> **ENGINE v6 FAST-PATH (NEW EPISODES START HERE):** Follow the slim 1-page **[`EPISODE_CHECKLIST.md`](./EPISODE_CHECKLIST.md)**!
> Rules are now enforced by **code gates** (`tests/test_m1_gates.py`, `test_m2_gates.py`, `test_m3_gates.py`, `validate_episode_dsl.py`, `qa_audio_audit.py --strict-palette`, `qa_mask_occlusion.py`, `approval_lock.py`, and Colab fresh-page Canary) — NOT 45 KB of prose checklists or 5-agent `/teamwork` splits.

> **Mode Isolation Rule:** You are inside **`modes/2.5d/`** — Earl Studio's **Paper-Cutout 2D-in-3D-World** mode (inspired by `@jaonimations` *STORYAHE* and upgraded to Earl Studio's A-tier Masterpiece standard).
> Do **NOT** mix 3D `r6_v4` character rigs or 3D-only docs into 2.5D episodes. Read **ONLY** this `modes/2.5d/` track + shared studio locks (`assets/audio/`, `assets/subtitles/styles.json`, `engine/build_episode.py`, `production/manifest.json`).

---

## 0. STOP — Mandatory Proof-of-Read, Resource Reuse & Failure Counter Gate
Before creating or editing **ANY** 2.5D episode/part:
1. Read root [`FAILURE_LEDGER.md`](../../FAILURE_LEDGER.md) **IN FULL** (never skim).
2. Read **[`modes/2.5d/RESOURCE_CATALOG.md`](./RESOURCE_CATALOG.md)** on Turn 1 (or query via `python engine/query_catalog.py`) BEFORE inventing any new character, prop, theme, pose, or shot setup!
3. In `DIRECTOR_RATIONALE.md`, include:
   - **`## Failure-Ledger Acknowledgment`** (current Total Recorded Failures count + 3 relevant `F-XXX` preventions),
   - **`## Asset Reuse & Promotion Plan`** (which existing Theme Packs, Character Presets, Props, Staging Recipes & CC0 cues are **reused**, vs which **new** reusable assets will be built and promoted after QA!),
   - **`## Complete Prop Inventory`** (real locked character cutouts for ALL photos/screens/IDs/mirrors — zero placeholder shapes!),
   - **`## Every-Shot Rationalization`**, and **`## Audio & Timing Verification Plan`** (`word_count`/`wps` verified).
4. **Post-QA Asset Harvest & Promotion Law — AND `Craft > Reuse` Law (Engine v4.1, `F-012`):**
   - **Craft ALWAYS outranks reuse:** Reusable Theme Packs and `props_25d_kit.js` are accelerators, **NEVER handcuffs**! If the library lacks what a hero beat needs (e.g., a 2-story window, window-watching actor recess, or full stairwell), **either upgrade the reusable module properly OR build clean bespoke geometry** — NEVER float or stack mismatched props on top of each other just to hit `"0 trapped builders"`.
   - **After the episode/part passes QA:** Promote every genuinely reusable new asset (parameterized for `>= 2` stories) into the right library/theme folder, update its `USAGE.md`, run `python engine/generate_catalog.py && python engine/validate_library.py --audit-episode modes/2.5d/stories/<ep_slug>`, and update [`modes/2.5d/STUDIO_METRICS.json`](./STUDIO_METRICS.json).
5. **Every defect or polish pass = `+1` failure** in `FAILURE_LEDGER.md` with exact evidence + honest root cause + permanent prevention. Build **Parts 1–3 one part at a time** at full Grade A detail.

## 1. Mandatory Reading Order (BEFORE Creating or Editing Anything in 2.5D)
1. [`modes/2.5d/design-system/HITL_DESIGN_REVIEW_PROTOCOL.md`](./design-system/HITL_DESIGN_REVIEW_PROTOCOL.md) — **Human-in-the-Loop (HITL) Gate:** `DRAFT -> PREVIEW -> FEEDBACK -> REVISE -> LOCK -> ENCODE`. NEVER lock a People Design or Environment Design without explicit user approval (`LOCK` / `APPROVE`)!
2. [`modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) — Every hard-won lesson from `DP-001`–`DP-035` translated into exact 2.5D engineering math (depth-order occlusion, ground contact shadows, zero solid colors, zero pink tongues, `<= 14`-char captions, real locomotion, zero treadmills, audio-first shot cap `<= 5.5s`).
3. [`modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md`](./design-system/ORCHESTRATOR_QA_PROTOCOL.md) — **Two-Role First-Pass Zero-Defect Accountability:**
   - **Role 1 (Main Creator / Orchestrator):** One-shots the complete 2.5D episode from the user's story + real voiceover MP3, targeting **FIRST-PASS PASS (`0` QA findings, `0` polish iterations)**.
   - **Role 2 (Independent Adversarial QA & Polish Agent):** Fresh reviewer audits every shot + inspects pixels, writes `qa_scorecard.json`, polishes any defects to Grade **`A`**, and feeds new defect patterns back into `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`. **Every defect caught counts as a Main Creator FAILURE.**
4. [`modes/2.5d/design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) — Master genre-agnostic 2.5D episode playbook (Family Drama, Barrio Horror/Aswang, Fantasy/Action, Comedy, Sci-Fi, Giant/Titan).
5. [`modes/2.5d/design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) & [`modes/2.5d/design-system/tokens.json`](./design-system/tokens.json) — Visual DNA, locked People Design, locked Environment Design, scale grid, and surface/lighting rules.
6. [`modes/2.5d/HANDOVER.md`](./HANDOVER.md) & [`modes/2.5d/assets/registry.json`](./assets/registry.json) — Current HITL gate status (`in_review` vs `locked`) and module inventory.
7. [`modes/2.5d/DECISIONS_25D.md`](./DECISIONS_25D.md) — Chronological 2.5D decision log (`DP25-XXX`, mirrored in root `DECISIONS.md`).

---

## 2. Non-Negotiable 2.5D Studio Laws (Inherited From `DP-001`–`DP-035`)
1. **Strict HITL Gate Before Locking:** Never set `"status": "locked"` in `modes/2.5d/assets/registry.json` or `tokens.json` until the user has visually inspected the preview sheets and confirmed their choice.
2. **Paper-Cutout 2D Characters Inside Real 3D Worlds:**
   - Characters are crisp, high-resolution (`1024px+` cached canvas) articulated 2D cutouts standing vertically in real 3D space (with real depth occlusion behind chairs/tables/gates/doorframes AND real projected ground shadows).
   - **Zero 3D blocky shoulder-clipping:** Minimum horizontal spacing between standing/gesturing 2D cutouts (`>= 1.15` world units) and strict Z-plane separation (`|dz| >= 0.18` when passing in front/behind) prevents z-fighting or paper slicing!
   - **Zero pink tongues (`v4.2+` law):** Mouth cavities use dark `#18181f` (or deep muted maroon `#4a1c24` only if user approves cartoon style) + crisp white teeth `#f8fafc` — never bright neon/goofy pink tongues!
3. **Zero Solid Colors Mandate (Environments & Props):**
   - Even in stylized Toon-Inked 3D environments, walls, dirt roads, floors, wood tables, bamboo fences, doors, foliage, and ceilings MUST carry rich painted/procedural Canvas textures (subtle brushwork, plaster grain, woodgrain, dirt tracks, grass blades — **never** lazy untextured flat `MeshBasicMaterial({ color })`).
   - Every interior set MUST have a ceiling + enclosed `+Z` reverse wall + live ambient motion (`updateAmbient(t, rawU)`).
4. **Storytelling Prohibitions:**
   - **NO literal floating thought/memory bubbles.**
   - **NO continuous idle camera shake** (impact punch `<= 0.35s` only).
   - **NO static slides:** every shot must have real motion (animated arms/head/blink/lip-sync/walk-bounce + living environment + smooth camera drift), zero shots `> 5.5s`, zero treadmill walks.
5. **Locked Shared Subtitles & Relaxed CC0 Audio:**
   - Subtitles stay locked to [`assets/subtitles/styles.json`](../../assets/subtitles/styles.json) (`earl_bold_gold_pop`, `73%` safe band, `<= 14`-char line budget).
   - Audio uses real user voiceover (`voice/voiceover.{mp3,wav,ogg}` + `voice/timings.json`) + curated **CC0 recordings** from [`assets/audio/`](../../assets/audio/README.md) (`<= 1.5 cues/sec`, calm uncrowded mix at `-14 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`).
6. **Local VM vs Google Colab Execution:**
   - Run HITL previews, `--stills-only --qa-strict`, `qa_env_audit.py`, and `qa_audio_audit.py` locally in the VM.
   - Full 24fps MP4 encoding runs exclusively on **Google Colab** via `production/manifest.json` (`quality.workers: "auto"`) and static `colab/runner.ipynb`.
7. **Always Log Decisions:** Every meaningful 2.5D change logs `DP25-XXX` in `modes/2.5d/DECISIONS_25D.md` AND mirrors `DP-XXX` in root `DECISIONS.md`, updates `modes/2.5d/HANDOVER.md`, syncs `main` → `production`, and pushes both.
