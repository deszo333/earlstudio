# Earl Studio (2.5D) — 1-Page Episode Assembly Checklist (Engine v6)

> **Replaces bloated 45 KB prose homework.** Every rule below is enforced by code gates (M1–M3).
> **Target:** 10–15 minutes hands-on per 60–75s Part. **One single agent builds end-to-end — NEVER `/teamwork`.**

---

## Step 1 — Audio-First (Minutes 0–3, Human Approves Vibe First)
1. Lock real voiceover MP3 (`voice/voiceover.mp3`) + word timings (`voice/timings.json`).
2. Declare `"genre"` in `episode.json` (`psychological_horror` | `supernatural_dread` | `grounded_drama` | `mystery`).
3. Run the **3×15s Blind Hook Audition** (pulls ONLY from `assets/audio/approved_palette.json` — ~480 unvetted tracks are blocked):
   ```bash
   python3 engine/audition_audio.py modes/2.5d/stories/<ep_slug> --genre <genre> --window 0,15
   ```
4. Creator picks **A, B, or C** (C = ambience-only). Default **1 bed** (hard cap 2 only after `>= 30s`) + **1–2 intentional `silenceDrops`** + motif SFX snapped to VO breath gaps (`>= 0.20s`).
5. Verify `python3 engine/qa_audio_audit.py ... --strict-palette` → **`PASS`** (`normalization_type == "linear"`, `|dur - expected| <= 0.05s`, `-14 LUFS`, `TP <= -1.2 dBTP`).

## Step 2 — Stage-Manager Assembly (Minutes 3–9, Zero Raw Y / Zero Freehand Organic Art)
1. **Standard Shots (~75–80%):** Write declarative `episode.json` using verified sets, **named staging slots** (`themes/*/slots.json` — slots own `floorY`, `scale`, `flipX`, `allowOcclusion`), and **Golden Shot Templates** (`modes/2.5d/templates/golden_templates.json`, progressive goal `>= 70%` reuse, never repeat a template in one Part).
2. **Hero Organic/Horror Art:** NEVER freehand-code hands, faces, stains, or creatures in Canvas2D! Run `engine/prep_hero_asset.py` → creator approves (`--approve-human`) → mount via `buildLit2DHeroCard()` (`MeshStandardMaterial`, never `MeshBasicMaterial`). Curved/mechanical 3D props use matte-clamped CC0 `.glb` (`glb_prop_loader.js`).
3. **Bespoke Escape-Hatch Beats (`<= 30%`, `<= 4` per Part):** Put in `beats/<name>.js` (`<= 150 LOC`, zero `window`/`document`/`Math.random`/`scene.add`/`renderer.`), verified by `p=0.3 -> 0.9 -> 0.3` identical-pixel determinism.
4. **Dust/Smoke FX:** Always place strictly behind actors (`enforceFxDepthPlacement(fx, minActorZ)` with `depthTest: true, depthWrite: false`).
5. Run `python3 engine/validate_episode_dsl.py modes/2.5d/stories/<ep_slug>/episode.json` → **`PASS`**.

## Step 3 — Pre-Final Gate & Cryptographic Approval Lock (Minutes 9–12)
1. Generate **12fps Animatic + Zoomed Feet/Prop Crop Sheet** on Colab GPU:
   ```bash
   python3 engine/preview_animatic.py modes/2.5d/stories/<ep_slug> --fps 12 --scale 0.5
   ```
2. Run **Unique-ID Mask Occlusion, FX-Bleed & Per-Frame Motion Telemetry** (`engine/qa_mask_occlusion.py`) + **Blind Captions-OFF Vision-Critic** (`engine/qa_vision_critic.py` with known-bad decoys; max 2 repair attempts).
3. Creator watches the 60s 12fps animatic with final audio + glances at `qa_crops_feet_props.jpg` (~90s).
4. On creator OK, lock the exact bundle hash:
   ```bash
   python3 engine/approval_lock.py lock modes/2.5d/stories/<ep_slug>
   ```

## Step 4 — Crash-Proof Colab Render & Compounding Promotion (Minutes 12–15)
1. Push `main` + `production`; run `build_episode.py` on Colab GPU:
   - Verifies `approval_lock.json` (refuses to render on 1-byte mismatch).
   - Runs **Fresh-Page-Per-Shot Canary Pass** (aborts on any whiteout/blackout/parity violation).
   - Renders whole shots on fresh pages across `<= 3` GPU workers with `WEBGL_lose_context` cleanup + atomic `.tmp.mp4` resume.
2. **Post-Ship Compounding Ritual (2 min):** Tag your 1–2 best shots (`keep`) and promote them into `modes/2.5d/templates/golden_templates.json` so the next episode starts even stronger.

---
**Hard Locks (Never Break):** `H1_p1p4_bold` people, `E3_cinematic_mood_25d` worlds, `assets/subtitles/styles.json` (`earl_bold_gold_pop`), frozen `colab/runner.ipynb`, isolated 3D `r6_v4`, zero `out/` committed.
