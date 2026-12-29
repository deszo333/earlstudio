# Earl Studio (2.5D) — 1-Page Episode Assembly Checklist (Engine v6)

> **VISUAL & ARCHITECTURE BENCHMARK (READ FIRST):** [`design-system/E3_CONNECTED_DIORAMA_STANDARD.md`](./design-system/E3_CONNECTED_DIORAMA_STANDARD.md) — Upgraded *Ang Mantsa sa Kisame* `E3` Matte-PBR Diorama (`makeSmoothMattePlasterMat(hexNum, rx, ry)`, wainscoting, *liston* ceiling, contact AO, practical bulbs, lived-in shelves/props, NO plastic Blender look), Connected Multi-Lot 3D Worlds, Calm Diorama Framing (`fov 44–48`, tight `1.5–2.5s` inserts), and Interactive Free-Walk Inspector (`python engine/serve_inspector.py`).
> **Target:** 10–15 minutes hands-on per 60–75s Part. **One single agent builds end-to-end — NEVER `/teamwork`.**

---

## Step 1 — Audio-First (Minutes 0–3; Human Audition Optional)
1. Lock real voiceover MP3 (`voice/voiceover.mp3`) + word timings (`voice/timings.json`).
2. Declare `"genre"` in `episode.json` (`psychological_horror` | `supernatural_dread` | `grounded_drama` | `heartwarming_comedy` | `mystery`).
3. **Optional Human-in-the-Loop:** If the creator asks to interact/audition, run the 3×15s Blind Hook Audition (`engine/audition_audio.py`) and wait for A/B/C. If running autonomously, still pull ONLY from `assets/audio/approved_palette.json` — zero unvetted tracks!
4. Default **1 bed** (or clean act-aligned beds for multi-act stories >90s) + intentional `silenceDrops` + motif SFX snapped to VO breath gaps (`>= 0.20s`).
5. Verify `python engine/qa_audio_audit.py ... --strict-palette` → **`PASS`** (`normalization_type == "linear"`, `|dur - expected| <= 0.05s`, `-14 LUFS`, `TP <= -1.2 dBTP`).

## Step 2 — Stage-Manager Assembly (Minutes 3–9, Zero Raw Y / Zero Freehand Organic Art)
1. **Standard Shots (~75–80%):** Write declarative `episode.json` using verified sets, **named staging slots** (`themes/*/slots.json` — slots own `floorY`, `scale`, `flipX`, `allowOcclusion`), and **Golden Shot Templates** (`modes/2.5d/templates/golden_templates.json`, progressive goal `>= 70%` reuse, never repeat a template in one Part).
2. **Hero Organic/Horror Art:** NEVER freehand-code hands, faces, stains, or creatures in Canvas2D! Run `engine/prep_hero_asset.py` → creator approves (`--approve-human`) → mount via `buildLit2DHeroCard()` (`MeshStandardMaterial`, never `MeshBasicMaterial`). Curved/mechanical 3D props use matte-clamped CC0 `.glb` (`glb_prop_loader.js`).
3. **Bespoke Escape-Hatch Beats (`<= 30%`, `<= 4` per Part):** Put in `beats/<name>.js` (`<= 150 LOC`, zero `window`/`document`/`Math.random`/`scene.add`/`renderer.`), verified by `p=0.3 -> 0.9 -> 0.3` identical-pixel determinism.
4. **Dust/Smoke FX:** Always place strictly behind actors (`enforceFxDepthPlacement(fx, minActorZ)` with `depthTest: true, depthWrite: false`).
5. Run `python3 engine/validate_episode_dsl.py modes/2.5d/stories/<ep_slug>/episode.json` → **`PASS`**.

## Step 3 — Deterministic Visual Inspector (`visual-inspector`) & Mechanical QA Gate (Zero Bypass!)
1. Generate the labeled QA Sheets (`qa_sheet_01..06.jpg`), `qa_action_strips.jpg`, and shot-by-shot `story_promises.md`:
   ```bash
   python engine/generate_qa_pack.py modes/2.5d/stories/<ep_slug> --gpu d3d11
   ```
2. Spawn a **fresh independent `visual-inspector` subagent** injected with [`design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md`](./design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md) (blind pass → `story_promises.md` alignment → action strips → writes `qa/<ep_slug>/report.md` + `qa_scorecard.json`). **ONLY Grade `A-`/`A`/`A+` (`0` P0s) is the GO signal!**
3. Run BOTH strict code gates:
   ```bash
   python engine/qa_md_rules.py modes/2.5d/stories/<ep_slug>
   python engine/qa_episode_gate.py modes/2.5d/stories/<ep_slug> --gpu d3d11
   ```

## Step 4 — Crash-Proof Colab Render & Compounding Promotion (Minutes 12–15)
1. Push `main` + `production`; run `build_episode.py` on Colab GPU:
   - Verifies `approval_lock.json` (refuses to render on 1-byte mismatch).
   - Runs **Fresh-Page-Per-Shot Canary Pass** (aborts on any whiteout/blackout/parity violation).
   - Renders whole shots on fresh pages across `<= 3` GPU workers with `WEBGL_lose_context` cleanup + atomic `.tmp.mp4` resume.
2. **Post-Ship Compounding Ritual (2 min):** Tag your 1–2 best shots (`keep`) and promote them into `modes/2.5d/templates/golden_templates.json` so the next episode starts even stronger.

---
**Hard Locks (Never Break):** `H1_p1p4_bold` people, `E3_cinematic_mood_25d` worlds, `assets/subtitles/styles.json` (`earl_bold_gold_pop`), frozen `colab/runner.ipynb`, isolated 3D `r6_v4`, zero `out/` committed.
