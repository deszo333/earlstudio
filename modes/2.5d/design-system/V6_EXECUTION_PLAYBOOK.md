# Earl Studio (2.5D) — Engine v6 Self-Contained Execution Playbook

> **COMPACTION & MODEL-SWITCH SAFE INSTRUCTION MANUAL**
> Read this file FIRST when executing the Engine v6 upgrade. It is completely self-contained so any agent/model can execute the exact locked sequence with zero drift.
> Full rationale & external review archive: [`STUDIO_UPGRADE_BLUEPRINT_V6.md`](./STUDIO_UPGRADE_BLUEPRINT_V6.md).

---

## 0. Hard Locks & Execution Environment

- **Frozen Baseline Tag:** `v5.1-pre-v6-baseline` (commit `73f7440`). Do NOT migrate old episodes (`ep01`–`ep03`).
- **Hard Visual & Repo Locks (NEVER BREAK):**
  - `H1_p1p4_bold` people style (only add analytical grounding anchors in M2).
  - `E3_cinematic_mood_25d` environment DNA.
  - `assets/subtitles/styles.json` (`earl_bold_gold_pop`).
  - `colab/runner.ipynb` (confirmed frozen: Cell 2 installs `ffmpeg`, `libnvidia-gl-*`, `playwright chromium`; Cell 3 runs `engine/build_episode.py`).
  - 3D mode (`r6_v4` / `engine/web/core/spatial_guard.js`).
  - Never commit `out/` directories or secrets.
- **Execution Mode — Colab Tunnel (No Local Rendering):**
  - All WebGL renders, Step 0 diagnostics, canary passes, and MP4 builds run **directly on Google Colab (T4 GPU)** through the Colab tunnel.
  - Code edits & git commits happen cleanly in the workspace; Colab pulls/runs against the exact workspace or synced branch.
- **Strict Sequential Gate Rule:**
  - Execute **Milestone 1 ONLY**, prove all M1 checks + M1 mutation tests pass, and **STOP for human review** before touching Milestone 2.
  - Same stop-and-review gate between Milestone 2 and Milestone 3.
  - **NO `/teamwork` splits** for episode authoring.

---

## 1. Colab Tunnel Bootstrap (Run First Tomorrow)

Once connected to the Colab T4 runtime via tunnel, verify environment in 10 seconds:
```bash
nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
python3 -c "import playwright, PIL, numpy, scipy, soundfile; print('PY_DEPS_OK')"
which ffmpeg
```
If Playwright/Chromium or NVIDIA GL libs are not yet installed in the fresh Colab VM, run the exact Cell 2 commands from `colab/runner.ipynb` (without editing `colab/runner.ipynb`).

---

## 2. MILESTONE 1 — Step-by-Step Spec (BUILD THIS ONLY, THEN STOP)

### Step 0 — Fresh-Page Colab T4 Diagnostic (MUST RUN FIRST!)
Run the pre-built diagnostic script directly on Colab T4 against EP04 Part 1 (`S06` whiteout at `28.18s` and `S02b` blackout at `7.25s`):
```bash
python3 engine/diag_colab_frame.py modes/2.5d/stories/ep04-return-to-sender/pt1 --times 28.18,7.25 --scale 0.6667
```
**What Step 0 proves immediately:**
- Logs exact `UNMASKED_RENDERER_WEBGL` (verifies NVIDIA T4 vs. silent SwiftShader fallback).
- Renders each timestamp on a **brand-new isolated Chromium page** (`deviceScaleFactor: 1`, `transition: none !important`, `WEBGL_lose_context` cleanup on close).
- Saves BOTH `page.screenshot()` AND raw `canvas.toDataURL('image/png')` + full state JSON (`exposure`, `isContextLost`, `hasEnvMap`, all lights `[name, visible, intensity]`, all sprites, all DOM overlays computed opacity/background).
- Runs 3-flag bisect on `28.18s` (`?noCssOverlay=1`, `?noSprites=1`, `?noDust=1` — wire those tiny query flags into `stage_25d.html` / `runtime_25d.js` if not present).
- **Decision Branch:**
  - If fresh page is **clean** → root cause was cross-shot / cross-worker state leakage (fresh-page-per-shot fixes it cleanly).
  - If fresh page is **still broken** → inspect `canvas.toDataURL()` vs `page.screenshot()` and the 3-flag bisect to fix the exact shader/CSS/light-init root cause BEFORE moving on!

### Step 1 — Fresh-Page-Per-Shot Driver, Canary Gate & Atomic Shot Resume (`engine/build_episode.py`)
1. **Drop `resetAllToBaseline()`** — use **fresh-page-per-shot** for BOTH canary reference renders and full shot rendering (same shot driver everywhere!).
2. **Per-Shot Page Hygiene:**
   - Hard-lock `deviceScaleFactor: 1` and inject `<style>* { transition: none !important; animation: none !important; }</style>`.
   - Verify bundled `@font-face` / `document.fonts.ready` + `window.__ASSETS_READY__` + `renderer.compile(scene, camera)` + **2 discarded warmup renders** + `gl.finish()`.
   - Before every `page.close()`, explicitly release WebGL context: `gl.getExtension('WEBGL_lose_context')?.loseContext()`.
   - Listen for `webglcontextlost` + check `gl.isContextLost()`; on loss, do NOT save frame, kill/respawn worker, retry shot (max 2 retries; after 2 failures drop worker count).
3. **Strict GPU & Worker Discipline:**
   - Assert `UNMASKED_RENDERER_WEBGL` is NOT software (`swiftshader|llvmpipe|mesa`) when `--gpu auto` on a GPU host (fail loudly instead of silent CPU fallback unless `--gpu swiftshader` explicitly passed).
   - Cap parallel workers to **2–3 on T4** (benchmark 2 vs 3; never oversubscribe).
4. **Whole-Shot Chunking & Atomic Resume:**
   - Dispatch whole shots (`[shotStartFrame .. shotEndFrame]`, longest-first).
   - Write frames/segments atomically (`.tmp` → `os.replace`) keyed by `episodeId + sha256(episode_files)[:8]`; skip valid existing segments on rerun.
5. **Pre-Render Canary Pass (`--canary`):**
   - Renders start/mid/end of every shot on fresh pages at target scale (`0.6667`), checks **per-preset expected luma ranges** (`daylight`, `dusk_noir`, `dark_horror`, respecting explicit `allowFlash` / `cutToBlackAtU`), and compares against reference canary frames using **perceptual/blurred-L1 or SSIM tolerance** (not raw pixel equality).
   - Aborts immediately if ANY shot fails before encoding full 24fps. Measure & log real canary runtime.

### Step 2 — Curated 10-Track Audio Palette, 3×15s Blind Audition & Linear Loudnorm (`assets/audio/`, `engine/sfx_and_mix.py`, `engine/audition_audio.py`, `engine/qa_audio_audit.py`)
1. **Human-Approved Palette (`assets/audio/approved_palette.json`):**
   - Start from [`AUDIO_PALETTE_CANDIDATES.md`](./AUDIO_PALETTE_CANDIDATES.md) — user picks ~8–12 tracks across `psychological_horror`, `supernatural_dread`, `grounded_drama`.
   - Schema per track: `id`, `file`, `allowedGenres`, `energy`, `energy_5s`, `hasPercussion`, `hasMelody`, `phoneAudible`, `startOffsetSec`, `loopRangeSec`, `swellSec`, `relativeTrimDb`.
   - Enforce **genre lock** + **1-bed default** (hard cap 2 beds only after `>= 30s`) + **1–2 intentional silence drops** + **3-tier SFX loudness** (room tone `-30 dB`, foley `-15 to -20 dB`, motif hits up to `-10 dB` snapped to VO breath gaps `>= 0.20s`, max 2 hits/Part).
2. **3×15s Blind Hook Audition (`engine/audition_audio.py`):**
   - Generates `audition_A.mp3`, `audition_B.mp3`, `audition_C.mp3` (first 15s mixed through final chain, with **one option ambience-only**) so the user picks the winner in 45s before rendering video.
3. **FFmpeg `loudnorm` Linear Check + Duration Guard (`engine/sfx_and_mix.py`, `engine/qa_audio_audit.py`):**
   - Parse pass-2 JSON and **assert `normalization_type == "linear"`** (raise target LRA to `15–18` or fall back to static gain + peak limiter so horror silence drops never pump hiss!).
   - Assert **`|mixedAudioDuration - episodeEndSec| <= 0.05s`**.

### Step 3 — M1 Mutation Tests (`tests/test_m1_gates.py`) — SHIP IN M1, DO NOT DEFER!
Every M1 gate MUST ship with a clean passing case AND broken mutant cases proven to FAIL for the exact right reason:
- Mutant 1: Whiteout frame (`> 25%` luma `> 250`) → Canary MUST FAIL (`CANARY_WHITEOUT`).
- Mutant 2: Blackout on daylight preset (`meanLuma < 15`) → Canary MUST FAIL (`CANARY_BLACKOUT`), while intentional dark horror shot (`meanLuma = 25`) PASSES.
- Mutant 3: Wrong-genre track assigned to `psychological_horror` → Audio gate MUST FAIL (`AUDIO_GENRE_VIOLATION`).
- Mutant 4: `> 2` music beds in `< 90s` episode → Audio gate MUST FAIL (`AUDIO_BED_COUNT_EXCEEDED`).
- Mutant 5: Motif SFX hit placed directly on a spoken word (no breath gap) → Audio gate MUST FAIL (`SFX_ON_SPEECH`).
- Mutant 6: Mixed audio duration off by `0.25s` → Audio gate MUST FAIL (`AUDIO_DURATION_MISMATCH`).
- Mutant 7: Zero shots / skipped check → Gate MUST FAIL (never silent PASS).

### Step 4 — M1 Proof Run & STOP FOR REVIEW
- Fix EP04 Part 1's proven Step 0 bug + swap to human-approved horror audio from the 3×15s audition.
- Run EP04 Part 1 through Canary + full Colab T4 render (`0` whiteouts, `0` unexpected blackouts, `0` acoustic guitar, `linear` loudnorm, all M1 mutation tests green).
- **STOP and present contact sheet + canary report + audio mix + mutation test results to the user before touching Milestone 2.**

---

## 3. MILESTONE 2 — Blueprint Only (DO NOT BUILD UNTIL M1 APPROVED)

1. **Multi-Support Analytical Grounding (`cutout_people_v2_ph.js`):** Export `pose.supports` with `contactType: "floor" | "seat" | "knee"` (soles for standing/walk/kick-planted-foot; seat/knees for sit/kneel), lock `card.rotation.x = 0`, add `<= 3px` pre-flight alpha-0.45 self-test, and check planted-foot sliding + position jumps on **every frame**.
2. **Unique-ID Color-Mask Occlusion & FX-Bleed QA (`engine/qa_mask_occlusion.py`):**
   - Render with **`antialias: false`, `NoToneMapping`, linear output**.
   - Every solid/prop gets a **unique flat RGB ID color** so `A - B` identifies the *exact* occluder object.
   - Sample **every 6th frame + event timestamps**. Fail if floor hides `> 1.5%` of bottom 12% feet, or undeclared occluder hides `> 2%` of feet/face. (In M2, declare allowed occluders per shot/actor in episode config until slots land in M3.)
   - Background dust/FX enforces **actual Z-placement strictly behind actors** (`z < minActorZ - 0.6m`) AND `depthTest: true, depthWrite: false` (NOT `renderOrder` alone!). FX-on vs FX-off fails if luma delta `> 12/255` on `> 5%` face or `> 20%` body.
3. **Asset-First Craft Pipeline + Blind Vision-Critic (`engine/prep_hero_asset.py`, `engine/qa_vision_critic.py`):**
   - Ban freehand Canvas2D organic/horror art in episode builds. Generated art counts as approved **only after the human explicitly picks it** → uniform trim/defringe/matte grade → lit `MeshStandardMaterial` thick 2D card.
   - Blind captions-OFF Vision-Critic (reject & rank only, never approve) with Golden/Reject anchors + known-bad decoys (void run if any decoy passes) + max 2 repair loops.
4. **12fps Local/Colab Animatic + Zoomed Feet/Prop Crops + Approval Hash Lock:**
   - In M2, Approval Hash Lock hashes episode JS files + `episode.json` + assets + audio + fonts + engine version; Colab refuses to render on mismatch and verifies final MP4 against animatic timestamps.
5. **Ship M2 Mutation Tests** (`sink feet 0.005/0.01/0.02/0.05m`, dust in front of legs, gray-box hero prop, swapped "must see"). **STOP for human review.**

---

## 4. MILESTONE 3 — Blueprint Only (DO NOT BUILD UNTIL M2 APPROVED)

1. **Frozen Engine + Declarative `episode.json` DSL + Named Staging Slots (`episode_runner_25d.js`, `themes/*/slots.json`):** Standard shots (`~75–80%`) become pure JSON; slots own `floorY`, `scale`, `facing`, `allowOcclusion`, `clearRadius`.
2. **Sandboxed Escape-Hatch Beats (`beats/<name>.js`):** Isolated `{ scene, camera }` / `beatRoot`, `<= 150 LOC`, `<= 2–4` new beats/Part, banned globals (`window`, `document`, `Math.random`), verified by **`p=0.3 -> 0.9 -> 0.3` identical-pixel determinism test**.
3. **Compounding Golden Shot Template Library:** Post-episode tagging (`keep` / `fine` / `never again`), parameter extraction, versioned catalog with thumbnail + golden frames. Treat `70%` template reuse as a **progressive goal** as the library matures.
4. **Hybrid `.glb` Props + Slim 1-Page Episode Spec:** Lazy CC0 `.glb` loader with matte clamp (`roughness >= 0.55`, `metalness <= 0.35`); freeze prose failure ledgers and retire all bloated checklists.
