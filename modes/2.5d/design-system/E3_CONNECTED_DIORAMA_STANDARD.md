# Earl Studio (2.5D) — Permanent Upgraded *Ang Mantsa* `E3` Connected Diorama Standard

> **CANONICAL VISUAL & ARCHITECTURE BENCHMARK (READ ON TURN 1 — SURVIVES COMPACTION & NEW AGENTS)**
> Every new 2.5D episode MUST replicate the **Upgraded *Ang Mantsa sa Kisame* `E3` Matte-PBR Diorama + Connected Multi-Lot 3D World + Interactive Free-Walk Inspector** standard proven in EP03 (`ep03_kisame_pt1_sets.js`) and EP05 v6 (`city3d_stage.js`).

---

## 1. Visual Identity Lock (NEVER Dilute)
- **Characters:** Locked **`H1_p1p4_bold`** (`cutout_people_v2_ph.js`) with multi-angle `ORIENTATION_ENUM` (`FRONT`, `THREE_QUARTER`, `BACK_OTS`), strict `speaker_id` lip-sync lock (mouths shut during `NARRATOR_VO`), subtle hair-crown highlight ribbon, and eyeglass lens glints.
- **Environments:** **Tactile `E3_cinematic_mood_25d` Matte-PBR Diorama** — **NEVER** plastic untextured Blender exports, **NEVER** flat untextured solid-color boxes, **NEVER** 2D background-plate billboards.
  - **Walls:** Always use `makeSmoothMattePlasterMat(hexNumber, rx, ry, { emissiveLift: 0.05, agedSpeckles: true })` (NOTE: first argument MUST be a numeric hex like `0x9c8b73` — NEVER pass an object!).
  - **Architectural Trim:** Always include dark wood wainscoting (`makeWoodMat`), chair rail, crown molding, and Filipino plywood *liston* ceiling (`makePlywoodListonCeilingMat`) on interior rooms.
  - **Grounding & Atmosphere:** Place `makeContactAOShadow()` under every table, counter, planter, and floor prop; mount `buildPracticalBulb()` + `buildLightPoolDecal()` for practical lamps; use `buildWindowLightShaft()` for golden-hour / window sunbeams.
  - **Lived-In Wall & Room Detail:** Never leave a large back wall empty — dress with framed signage/chalkboards, wall clocks, floating shelves with jars/mugs, leafy potted plants (layered matte planes, zero spheres!), and foreground tables/chairs.
- **Subtitles:** Locked **`earl_bold_gold_pop`** (`assets/subtitles/styles.json` untouched).

## 2. Connected Multi-Lot 3D World & Physical Contract
- Arrange recurring story locations in **one real connected metric 3D block** (e.g., `CAFE_INT` → `STREET_EXT` → `TAPSILOG_EXT` across the road in `city3d_stage.js`) so doorway entrances, exterior street traffic, and 180° reverse shots are genuine 3D geography.
- Register every wall, counter, table, stall, and vehicle via `spatialGuard.registerSolid(...)`, hinged doors via `spatialGuard.registerDoor(..., { dynamicId: 'DOOR', blocksWalkWhenDegBelow: 45 })`, named sockets via `spatialGuard.registerSocket(name, pos)`, and mechanical axes via `spatialGuard.registerAxis(name, origin, dir, len)`.

## 3. Calm Diorama Camera Grammar & Pacing
- Default to **steady eye-level tripod framing (`fov 44–48`, gentle slow drift)** with generous room depth showing wainscoting, shelves, and counters — zero cramped forehead crops, zero continuous camera shake, zero zoom-spam.
- Keep **insert shots** (wall clock, notice, bill, plate) tight and purposeful (**`1.5s–2.5s`**) — NEVER hold 5 seconds on an inanimate object while the voiceover is introducing or describing a character!
- Keep every shot `<= 5.5s` and `100%` pure deterministic `window.setFrame(t)` (zero `dt` accumulation, zero `lerp(..., 0.14)` state drift).

## 4. Mandatory Interactive Free-Walk Inspector (`inspector_25d.html`)
- Every episode works automatically in the local Interactive 3D Inspector:
  ```powershell
  python engine/serve_inspector.py modes/2.5d/stories/<ep_slug> --port 8766
  ```
- Provides **Director's Cut** (Act-colored shot chips, scrubber, synced `mix_final.wav`, live telemetry) + **Free-Walk 3D** (`WASD` + drag look + `[E]` door toggle + X/Z wall-sliding + lot teleports + red/green/blue **Colliders / Sockets / Axes** debug overlay) while keeping headless `stage_25d.html` Playwright/Colab rendering 100% untouched and deterministic.

## 5. Colab Production Workflow (Zero Lock Friction)
- `engine/build_episode.py` only enforces `approval_lock.json` when `--require-approval-lock` is explicitly passed; normal production builds push straight to `origin/main` and `origin/production` (`production/manifest.json`) so Colab renders immediately.
- Still run `qa_md_rules.py`, `qa_audio_audit.py --strict-palette`, and `qa_episode_gate.py --gpu d3d11` before shipping to catch real visual/occlusion/audio defects!
