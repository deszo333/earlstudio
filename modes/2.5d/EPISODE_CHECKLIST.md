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

## Step 3 — Mandatory Mechanical QA Gate & Cryptographic Lock (Zero Bypass!)
1. Run the unified hard gate (**mechanically required before `approval_lock.py lock` will succeed!**):
   ```bash
   python engine/qa_episode_gate.py modes/2.5d/stories/<ep_slug>
   ```
   (Verifies DSL + Audio `--strict-palette` + Real-Frame WebGL GPU Motion/Mask-Occlusion/FX-Bleed/Luma/0-Errors, and stamps `out/qa_gate_report.json` with `bundle_sha256`. Add `--require-human-signoff` only when creator requests interactive sign-off.)
2. Generate **GPU Animatic + Zoomed Feet/Prop Crop Sheet** (`engine/preview_animatic.py`) and visually inspect every shot.
3. Lock the exact QA-verified bundle hash (`approval_lock.py lock` **refuses** if `qa_gate_report.json` is missing, `FAIL`, or stale by 1 byte!):
   ```bash
   python engine/approval_lock.py lock modes/2.5d/stories/<ep_slug>
   ```

## Step 4 — Crash-Proof Colab Render & Compounding Promotion (Minutes 12–15)
1. Push `main` + `production`; run `build_episode.py` on Colab GPU:
   - Verifies `approval_lock.json` (refuses to render on 1-byte mismatch).
   - Runs **Fresh-Page-Per-Shot Canary Pass** (aborts on any whiteout/blackout/parity violation).
   - Renders whole shots on fresh pages across `<= 3` GPU workers with `WEBGL_lose_context` cleanup + atomic `.tmp.mp4` resume.
2. **Post-Ship Compounding Ritual (2 min):** Tag your 1–2 best shots (`keep`) and promote them into `modes/2.5d/templates/golden_templates.json` so the next episode starts even stronger.

---
**Hard Locks (Never Break):** `H1_p1p4_bold` people, `E3_cinematic_mood_25d` worlds, `assets/subtitles/styles.json` (`earl_bold_gold_pop`), frozen `colab/runner.ipynb`, isolated 3D `r6_v4`, zero `out/` committed.
