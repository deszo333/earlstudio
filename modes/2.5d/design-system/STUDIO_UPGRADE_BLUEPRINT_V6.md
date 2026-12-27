# Earl Studio (2.5D) — Replicability & Zero-Defect Architecture Blueprint (v6)

> **Purpose:** Permanent record of the root-cause diagnosis of why Earl Studio kept repeating visual, clipping, audio, and craft failures across episodes — plus a repo-validated engineering blueprint and verbatim archive of the two Principal-level external architecture reviews.

---

## 1. The Honest Answer: WHY Do Defects Keep Repeating Every Episode?

Before writing a single line of new code, here is the blunt engineering truth grounded in our actual repository:

### A. Why do clipping, bad drawings, and visual defects keep coming back?
1. **Every episode is still a brand-new ~1,200-line custom software project.**
   Even with `runtime_25d.js` and `props_25d_kit.js`, every new Part writes fresh imperative JS (`*_sets.js`, `*_scene.js`, `*_cast.js`) with hand-typed `x/y/z` coordinates, custom `if (sh.id === ...)` lighting mutations, custom slabs (`0.0`, `0.03`, `0.22`), and improvised procedural geometry/drawings. Every fresh imperative file is a fresh lottery for bugs.
2. **Instruction dilution (prose rules don't scale).**
   Right now an agent must read ~45 KB+ of markdown rules (`FAILURE_LEDGER.md`, `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` 19.8 KB, `ORCHESTRATOR_QA_PROTOCOL.md` 10 KB, `STYLE_BIBLE.md`, `ONE_SHOT_EPISODE_BLUEPRINT.md`, `RESOURCE_CATALOG.md`, `AGENT_RULES.md`) before coding. The longer the prose rulebook gets, the more the LLM dilutes attention and drops real craft. **Prose rules are memory; code schemas and pixel tests are enforcement.**
3. **2D cutout soles aren't anchored to the painted shoe pixel.**
   In `cutout_people_v2_ph.js`, the cutout plane is centered blindly at `card.position.y = height * 0.5`. Whenever a pose bends knees, kicks, leans, or recoils inside the 1024×1536 canvas, the actual painted shoe sole drifts up or down relative to `y = 0` — causing floating or sunken feet (`tumatagos`) even when the 3D `Box3` says `y = 0`.
4. **Improvised procedural props/drawings look crude.**
   Asking a coding agent to sculpt complex shapes (utility cutters, food, horror hands, faces) inline with raw `THREE.BoxGeometry` or quick Canvas2D paths produces amateur results — and there is no close-up prop approval step before wiring them into 15 shots.

### B. Why don't we reuse the great shots and assets we already made?
- We reused *code helpers* (`buildTable`, `buildSuburbanHouse`), **NOT verified shot templates or staging slots**.
- When an episode had a great porch shot or dining-room two-shot, the exact camera framing, lighting balance, floor height, and safe actor slots stayed buried inside that episode's `episode.json` + `*_scene.js`. The next episode re-invented coordinates from scratch and broke what already worked.

### C. Why do broken episodes keep passing QA (`25/25 PASS`)?
Because our current QA suite checks **simplified math and JSON flags — NOT what the viewer actually sees and hears**:
1. **`Box3` math ≠ visual pixels:** `spatial_guard_25d.js` checks bounding boxes, not pixel masks. So a dust cloud sitting at `z = 1.35` in front of an actor's legs, a slab cutting across ankles, or a crude drawing all return `0 violations — PASS`.
2. **Tiny contact-sheet thumbnails (`270×480`) hide defects:** You cannot spot sunken toes, ugly props, or weird faces on a tiny thumbnail — and stills never reveal foot sliding, animation pops, or broken caption timing.
3. **Audio QA checks loudness & file existence — not taste:** `qa_audio_audit.py` happily passed `"warm_hope"` (`acoustic-folk-01.mp3` upbeat guitar) and 7 track switches in 75 seconds because the files were valid CC0 and mastered to `-14 LUFS`.
4. **Local SwiftShader QA ≠ Cloud GPU render:** `qa_env_audit.py` only inspects local CPU sequential stills, never running a cloud GPU canary or comparing cloud pixels against approved local frames.

### D. Why aren't defects caught during the *first* creation of the episode?
Because **nothing forces early visual/audio proof before full build & render**:
- No 45-second **3×15s audio audition** before building the episode.
- No **12fps local rough animatic with real audio** + **zoomed feet/prop crop sheet** before touching Colab.
- No **pixel-mask occlusion check** (`actor_only` vs `actor_in_scene`, `fx_on` vs `fx_off`) during creation.
- No **declarative `episode.json` + staging slots** preventing bad coordinates/lights from being written in the first place.

---

## 2. Repo-Grounded Validation of Both Gold Advisor Responses

Validated directly against our current codebase (`73f7440`):

| Area | What Our Repo ALREADY Has | What Is Confirmed MISSING (Adopt Immediately!) |
|---|---|---|
| **Cutout Alpha & Captions** | `cutout_people_v2_ph.js` already uses `transparent: false, alphaTest: 0.45`, alpha-tested `MeshDepthMaterial` shadows, and `polygonOffset` on contact AO. Captions are already native 1080×1920 DOM/CSS. `computeWalkState()` is already pure `t`-based. | **Analytical sole-anchor export** (`supportContactCanvasY` from pose solver so `y_card` pins the exact painted sole to `floorY` on every pose) + **hard `rotation.x = 0` pitch lock** + **pre-flight 3px sole self-test**. |
| **Clipping & FX Detection** | `spatial_guard_25d.js` checks `Box3` solid overlaps and surface `topY`. | **Color-ID Pixel-Mask Occlusion Test** (`A` actor solo vs `B` actor in full scene — fails if floor hides `> 1.5%` of bottom 12% feet, or undeclared occluder hides `> 2%` of feet/face) + **FX-On vs FX-Off Pixel Bleed Test** (`delta > 12/255` fails above `5%` face or `20%` feet/torso) + **hard `renderOrder` FX depth bands**. |
| **Audio & Mastering** | `sfx_and_mix.py` already has VO-envelope ducking + two-pass FFmpeg EBU R128 `loudnorm` (`-14 LUFS`, `-1.2 dBTP`, `LRA 9`). | **10-track human-approved `audio_palette.json`** (move the other ~480 tracks out of agent reach!) with `start_offset_sec`, `loop_range_sec`, `swell_sec`, `has_percussion`, `has_melody`, `phone_audible` + **default 1 bed + intentional silence drops** + **3×15s blind hook audition** + **3-tier SFX loudness + VO-gap snapping** + check `loudnorm` `normalization_type` so horror silences aren't pumped up in dynamic mode! |
| **Episode Authoring Architecture** | Shared `runtime_25d.js` + `stage_25d.html` + `themes/ph_suburban_home/`. | **Frozen Engine + Declarative `episode.json` DSL + Named Staging Slots** (`slot` owns floor height, scale, facing, `allowOcclusion`, clear space; agent cannot type raw `y` or mutate global lights/DOM) + **Sandboxed Escape Hatch (`beatModule`)** capped at `<= 2–4` custom beats / `<= 150 LOC` / zero global/DOM access + **`p=0.3 -> 0.9 -> 0.3` pixel determinism test**. |
| **Props & Visual Craft** | `props_25d_kit.js` (55 procedural 3D PBR builders) + `drawLocked25DPortrait`. | **3-Tier Hybrid Prop Rule:** (1) Procedural 3D PBR for boxy/architectural props (boxes, doors, tables, shelves), (2) Curated lightweight CC0 `.glb` (`< 2 MB`, house-clamped matte roughness `>= 0.55`, metalness `<= 0.35`) for curved/mechanical props (cutter, flashlight, fan, phone, mug), (3) **Lit thick 2D illustrated cards (`MeshStandardMaterial`, never unlit `MeshBasicMaterial`)** for flat/organic hero art (sketches, notes, bills, plates). **Close-up turntable approval for any hero prop `> 15%` frame height.** |
| **Pre-Cloud Human Gate** | Local contact sheet (`270×480` tiny stills). | **60s 12fps Local Rough Animatic** muxed with final approved audio + **Zoomed Tight-Crop QA Sheet** (ankles/feet + hero props) BEFORE Colab. |
| **Colab Render Reliability** | `build_episode.py` has GPU probe (`angle_egl` / `vulkan_headless_new` / `swiftshader`) and parallel workers. | **Unconditional `resetAllToBaseline()` before every frame**, **fresh page per shot / whole-shot chunking**, **2–3 workers cap**, **warmup renders + `gl.finish()`**, **`webglcontextlost` trap & retry**, **15-second GPU Canary Pass** (start/mid/end compared against local approved frames at `108×192`, per-preset luma ranges), and **atomic frame/segment resume**. |

---

## 3. Concrete 3-Milestone Upgrade Plan (Replicability-First)

Freeze `H1_p1p4_bold` character art (only add sole anchors), `E3_cinematic_mood_25d` look, `assets/subtitles/styles.json`, and `colab/runner.ipynb`. Never migrate old episodes. Retire 5-agent `/teamwork` for episode authoring and stop adding prose rules to `FAILURE_LEDGER.md` unless paired with an automated code gate.

### Milestone 1 — Audio Taste + Trustworthy Renders (1–2 short sessions)
1. **Human-Approved Audio Palette (`assets/audio/approved_palette.json`):** Curate ~10 tracks across `psychological_horror`, `supernatural_dread`, and `grounded_drama` with `start_offset_sec`, `loop_range_sec`, `has_percussion`, `phone_audible`. Lock 1-bed default + silence drops + 3-tier SFX levels + check `loudnorm` linear vs. dynamic mode.
2. **3×15s Blind Hook Audition Script (`engine/audition_audio.py`):** Outputs 3 × 15s mixed hooks (including 1 ambience-only option) in ~5s so you approve the exact sound *before* building video.
3. **Stateless Baseline Reset + Colab Canary & Resume (`runtime_25d.js`, `build_episode.py`):**
   - `resetAllToBaseline()` before every frame (lights, overlays, FX, beat groups).
   - Fresh page / whole-shot chunking, 2–3 workers, warmup renders, `webglcontextlost` retry, atomic resume, and a 15-second **Canary Pass** (per-preset luma bounds + local-vs-cloud diff) that aborts before burning render time.
- **Done metric:** Re-render EP04 Part 1 with **0 whiteouts/blackouts, 100% canary pass, and human-approved audio**.

### Milestone 2 — Zero Clipping, Zero Bad Props, 12fps Local Animatic Gate (2 sessions)
1. **Analytical Sole-Anchor Grounding (`cutout_people_v2_ph.js`):** Export `pose.supports` (`supportContactCanvasY`) from the pose solver, compute exact `y_card` flush to `floorY`, lock `rotation.x = 0`, and assert `<= 3px` vs. alpha `0.45` scan in unit tests.
2. **Color-ID Mask-Occlusion & FX-Bleed QA (`engine/qa_mask_occlusion.py`):**
   - Actor solo (`#FF00FF`) vs. full scene (`#000000` solids) → fails if floor hides `> 1.5%` of feet or undeclared occluder hides `> 2%` of feet/face.
   - FX-on vs. FX-off pixel diff → fails if dust/haze shifts `> 5%` of face or `> 20%` of torso/feet by `> 12/255`.
   - Hard `renderOrder` FX depth bands (`Contact AO: 10`, `Behind FX: 15`, `Actors: 30`, `Edge FX: 80`).
3. **12fps Local Animatic + Zoomed Feet/Prop Crop Sheet (`engine/preview_animatic.py`):** Renders a fast low-res 12fps MP4 muxed with final audio + zoomed ankle/prop crop strips + close-up hero prop preview (`> 15%` frame height) as your 90-second pre-Colab approval gate.
- **Done metric:** Next Part passes mask-occlusion, FX-bleed, and 12fps animatic review on the first pass with **0 sunken feet, 0 dust-over-body haze, and 0 crude hero props**.

### Milestone 3 — Frozen Engine + Declarative `episode.json` DSL + Sandboxed Beats (2–3 sessions)
1. **Slot-Based Declarative Runner (`episode_runner_25d.js`) + Schema Validator:**
   - Verified sets expose **named staging slots** (`floorY`, `scale`, `facing`, `allowOcclusion`, `clearRadius`).
   - Standard shots (`~75–80%`) are pure JSON — agent cannot type raw `y`, create rogue lights, or touch DOM/CSS.
2. **Sandboxed Escape-Hatch Beat Contract (`beats/<name>.js`):**
   - Isolated `{ scene, camera }` or `beatRoot`, max `150 LOC`, max `2–4` new beats per Part, zero `window`/`document`/`Math.random`, verified by **`p=0.3 -> 0.9 -> 0.3` identical-pixel determinism check**.
   - Approved beats automatically join the reusable beat library for future episodes.
3. **Hybrid Prop Pipeline:** Standardize lit thick 2D cards (`MeshStandardMaterial`) for flat/graphic hero props and add `GLTFLoader` + house-material clamp (`roughness >= 0.55`, `metalness <= 0.35`) to seed ~8–10 CC0 `.glb` handheld props lazily as stories need them.
- **Done metric:** Two consecutive Parts built by a single agent in **10–15 min hands-on**, needing **zero engine edits**, passing mask QA + animatic + first Colab render cleanly.

---

## Appendix A — Verbatim External Review #1 (Round 2)

> ### 1. Diagnosis of Your Exact Cloud GPU Failure Signature
>
> That failure signature is remarkably specific—it almost certainly points to **two interacting bugs** (stateful shot-branch leakage across arbitrary worker chunks + a compositor/sprite blowup), NOT a Three.js EffectComposer bug.
>
> #### Top 3 Technical Suspects (Ranked by Probability)
> 1. **Suspect #1 (The Centered Pure-White Circle Fading to Grey): Leaked CSS `mix-blend-mode: screen` Halation Div OR Camera-Intersecting Additive Halo Sprite**
>    * **Why it matches the exact symptom:** Only two things in your stack can paint a *perfectly centered smooth radial circle fading to neutral grey* on top of 3D geometry while staying *underneath* DOM captions:
>      * **A) Your CSS halation `<div>`:** If any shot mutates its opacity/background/transform inside an `if` branch and fails to reset it (or triggers a CSS `transition` while jumping timestamps), a parallel worker carrying that state will blast a centered radial gradient across consecutive shots. Even worse: on headless Chromium with ANGLE/EGL, `mix-blend-mode: screen` over a hardware-accelerated WebGL canvas with an alpha buffer (or an uninitialized/cleared backdrop) frequently composites differently than SwiftShader CPU—bleaching the center to pure white and turning transparent edges into opaque neutral grey (`#808080` premultiplied-alpha artifact).
>      * **B) An Additive `THREE.Sprite` (bulb halo or dust puff) stuck at or near the camera frustum:** Because parallel workers skip earlier shots' teardown code, an additive halo sprite (`AdditiveBlending`, radial white-to-black/transparent texture) left `.visible = true`—or scaled with `sizeAttenuation: false` calibrated for `0.5x` rather than `0.67x`—ends up dead-center in front of the lens. Note that your next shot *literally* had a radial-gradient dust plane sitting between the camera and actor, producing the exact same radial haze artifact at lower intensity.
> 2. **Suspect #2 (5 Consecutive Near-Black Exterior Shots Before a Bright Shot on the SAME Set): Cross-Worker Stateful Light/Overlay Leakage**
>    * In imperative `if (shot === ...)` episode scripts, Shot 1 typically initializes `sunLight.intensity`, `hemiLight.intensity`, `renderer.toneMappingExposure`, or `gradeDiv.style.filter`.
>    * Locally (sequential), Worker 0 runs Shot 1 first, so Shots 2–6 inherit those lights. On Colab (arbitrary parallel frame splits), Worker B starts cold at Shot 2—never having executed Shot 1—so Shots 2–6 render with default zero/dark lights until Shot 7 explicitly sets new lighting values, making Shot 7 suddenly bright on the exact same set.
> 3. **Suspect #3 (Crushed Garage Walls While Character Card Stays Bright): PBR Lighting/EnvMap Starvation vs. Higher-Gain Cutout Shading**
>    * Your 3D garage uses PBR `MeshStandardMaterial` (which goes pitch-black if `scene.environment` / `PMREMGenerator` wasn't finished baking before frame 0, or if a `PointLight` with physical inverse-square decay wasn't initialized by an earlier shot).
>    * Meanwhile, 2D cutout cards typically either use `MeshBasicMaterial`, emissive fill, or high albedo/ambient bounce—so they stay bright while the PBR room collapses into darkness around them.
>
> #### 5-Minute Colab Diagnostic Checklist (Prove the Root Cause Before Fixing Anything)
> Run this exact sequence on Colab GPU on **one** whiteout timestamp (`T_white`) and **one** pitch-black timestamp (`T_black`):
> 1. **Isolation Test (Proves Stateful Leak vs. GPU Bug in 30 seconds):** Spawn a brand-new single Chromium page and render **only** `T_white` and **only** `T_black` directly (zero prior frames). If they render *cleanly* in isolation → 100% cross-shot state leakage from an earlier timestamp on that worker. If they *still* fail in isolation → either missing initialization from an earlier shot's `if` block, a `0.67x` scale bug, or a GPU/compositor bug.
> 2. **Canvas-vs-DOM Split Test (Proves CSS Halation vs. Three.js Sprite in 30 seconds):** On `T_white`, save **both** `page.screenshot()` AND raw WebGL `canvas.toDataURL('image/png')`. If `canvas.toDataURL()` is clean while `page.screenshot()` has the white circle → **100% CSS `mix-blend-mode` / DOM overlay bug**. If `canvas.toDataURL()` itself has the white circle → **100% Three.js Sprite / dust plane / PointLight bug**.
> 3. **3-Flag Bisect on `T_white`:** Re-render `T_white` with query toggles: `?noCssOverlay=1`, `?noSprites=1`, `?noDust=1`. Whichever removes the circle names the exact culprit.
> 4. **State Telemetry Diff (Local CPU vs. Colab GPU on `T_black`):** Log `{ renderer: gl.getParameter(UNMASKED_RENDERER), exposure, hasEnvMap: !!scene.environment, lights: sceneLights.map(l => [l.name, l.visible, l.intensity]), cssOverlays: [...] }`.
>
> ### 2. Declarative Episode DSL With a Safe 20% Escape Hatch
> Split every shot into **three strictly typed modes** where the engine owns **100% of global state reset between shots**:
> 1. **`standard` (~75–80% of shots):** Pure JSON. Picks a verified set, lighting preset, named staging slots, actor pose/motion preset, camera move preset, and FX depth band. Zero custom JS.
> 2. **`insert_2d` (~15% of shots):** Self-contained 2D macro canvas/layered-card beat (creeping ink drawing, phone video playback, utility cutter slicing tape, red stamp slamming down). Runs inside a dedicated orthographic macro rig—zero 3D floor/camera/light leakage possible.
> 3. **`custom_3d` (~5–10% of shots):** Sandboxed 3D hero beat (inside-the-box reverse POV, kicking a jammed roll-up garage door).
>
> **Sandboxed Escape-Hatch Contract:**
> - `buildBeat(beatRoot, assets, params)` may ONLY add meshes/local lights to `beatRoot`; NEVER touches global `scene`, global lights, or `document` DOM/CSS.
> - `renderBeat(handles, camera, u, params)` is a pure function of `u in [0..1]`; engine resets global lights, CSS overlays, and hides all other `beatRoots` first.
> - **Validator Guardrails:** Escape-hatch quota `<= 30%` (or `<= 4` beats/Part), `<= 150 LOC` per beat, forbidden globals AST/regex check (`document.`, `window.`, `.style.`, `scene.add`, `renderer.`), mandatory `resetAllToBaseline()` before every frame.
>
> ### 3. Exact 2D-in-3D Sole Grounding & Mask-Occlusion Design
> - **Part A (Analytical Sole Anchor):** Export `supportContactCanvasY` from the 2D pose solver (`Math.max(leftShoeSoleBottomPx, rightShoeSoleBottomPx)` for standing/walk, planted leg only for `kick`, `pelvisSeatPx`/`kneesBottomPx` for sit/kneel). Compute `m = (H - supportContactCanvasY) / H`, `y_card = surfaceTopY + cardH * (0.5 - m)`. Lock `card.rotation.x = 0`. One-time pre-flight QA self-check asserts `|scannedSolePx - exportedRigSolePx| <= 4px`.
> - **Part B (Color-ID Mask Occlusion + FX Bleed):**
>   - Pass 1 (`I_solo`): Actor unlit `#FF00FF` (with `alphaTest: 0.45`) → `M_actor` and vertical bounds `[y_top, y_bottom]`.
>   - Pass 2 (`I_scene_id`): All solids `#000000` (`depthWrite: true`), actor `#FF00FF` → `M_vis`, `M_occ = M_actor \ M_vis`.
>   - Sole/Ankle Band (bottom 12%): `FAIL (FEET_CLIPPED)` if `r_sole > 0.12` (unless slot declares `allowOcclusion: ["below_waist"]`, in which case assert `r_torso < 0.15` & `r_head < 0.03`).
>   - Face/Head Band (top 22%): `HARD FAIL (HEAD_OCCLUDED)` if `r_head > 0.05`.
>   - Mid-Body Slicing: `HARD FAIL (MID_BODY_CLIP)` if `r_torso > 0.20 && r_sole < 0.05`.
>   - FX-On vs FX-Off inside `M_vis`: `FAIL (FX_WASHING_ACTOR)` if `meanDelta > 10` or `pctWashed(>22) > 0.15` or `meanDelta(Face) > 6`.
>   - Hard `renderOrder` bands: Contact AO (`10`), Background Dust/Fog (`15`, Z `< minActorZ - 0.6m`), Cutout Actors (`30`), Foreground Frame-Edge Haze (`80`, alpha `0` inside center `60%`).
>
> ### 4. Hybrid Prop & Lighting Cohesion
> - **Procedural 3D PBR:** Boxy/architectural props (shipping boxes, tables, shelves, doors, slabs, stairs, crates).
> - **Curated Lightweight `.glb` (`< 2 MB`, CC0):** Recurring curved/mechanical handheld props (flashlights, phones, utility cutters, padlocks, mugs, duffel bags, lamps, cars) with global load-time clamp `roughness >= 0.55`, `metalness <= 0.35`, ~15% desaturation.
> - **Thick Lit 2D Illustrated Card (`MeshStandardMaterial`, never `MeshBasicMaterial`):** Flat/organic hero props (sketches, notes, utility bills, red stamps, framed photos, food plates, plants, flies) on `0.008–0.015m` card thickness with `castShadow = true, receiveShadow = true`.
> - 1-shot Prop Turntable Preview before wiring any new hero prop into an episode.
>
> ### 5. Resumable, Crash-Proof Colab T4 Pipeline
> - 2–3 workers max on T4; strict EGL flags (`--headless=new --use-gl=angle --use-angle=egl`) + assert `UNMASKED_RENDERER_WEBGL` is NOT SwiftShader/llvmpipe/mesa.
> - Warmup: `fonts.ready`, `__ASSETS_READY__`, `renderer.compile`, 2 dummy renders + `gl.finish()` + `requestAnimationFrame`.
> - `webglcontextlost` trap + `stdDev < 2.0` inline sanity → kill & respawn only that worker (max 2 retries).
> - 15-second GPU Canary Pass (1 midpoint/shot in reverse order `S15 -> S01` at `0.67x`) with per-preset luma envelopes (`daylight`: `[80,215]`, `dusk_noir`: `[18,120]`, `night_horror`: `[4,65]`).
> - Whole-shot chunking + atomic `.tmp` → `os.replace` resume keyed by `episodeId + sha256(episode.json)[:8]`.
>
> ### 6. Audio-First Taste Pipeline
> - 8–12 track `audio_palette.json` (`allowedGenres`, `energy`, `hasPercussion`, `hasMelody`, `startOffsetSec`, `loopRangeSec`, `swellPeakSec`, `relativeTrimDb`). Move the other ~488 tracks out of agent reach.
> - Default 1 bed (hard cap 2 only after `>= 30s`), ban percussion/melody under quiet horror/whisper, require 1–2 `silenceDrops` (`0.4–1.8s`).
> - **3×15s Hook Audition** (`audition_A/B/C.mp3`) before video rendering.
> - **3 SFX Tiers:** Bed/Room Tone (`-30 to -34 dB`), Foley (`-20 to -24 dB`, HPF `100 Hz` + dip `2–4 kHz`), Signature Motif (`-10 to -14 dB`, must snap to VO breath gap `>= 0.20s` within `±0.4s`), max 1 transient SFX per `3s`.
>
> ### 7. Pragmatic 3-Milestone Plan
> - **M1:** Cloud crash diagnosis + `resetAllToBaseline()` + Colab canary/resume + 10-track audio palette & 3×15s audition.
> - **M2:** Analytical sole grounding + Color-ID mask-occlusion & FX-bleed QA + 12fps local animatic + tight-crop sheet + retire 5-agent splits & freeze prose ledgers.
> - **M3:** Declarative `episode.json` DSL + sandboxed `insert_2d`/`custom_3d` escape hatch + hybrid lit 2D cards & lazy `.glb` props.

---

## Appendix B — Verbatim External Review #2 (Round 2)

> **My bet is that this is leaked state, not a T4 bug.** A circle perfectly centered across three shots points to something in screen space. World-space sprites, dust and lights would shift with the camera. Also check that you're on the T4 at all.
>
> ### 1. Cloud Failure
> Top suspects:
> 1. The halation div is stuck on, set inside a shot `if` and never reset, or driven by an unclamped envelope. Flat grey edges with no scene detail would also suggest a black canvas underneath.
> 2. Light intensity, visibility or exposure leaked. Black shots followed by a bright one suggests that shot restores it.
> 3. The canvas is dead (context loss or capture before draw). You'd see black, or only the overlay.
>
> Print `UNMASKED_RENDERER_WEBGL` first, then: (1) render one white & one black frame each on a fresh page with 1 worker; (2) if correct, replay that worker's exact frame order up to failure; (3) diff `dumpState()` (exposure, `isContextLost()`, all lights, all sprites, computed CSS styles of all `[data-overlay]` elements); (4) hide overlays and recapture to isolate DOM vs. WebGL.
>
> ### 2. DSL With Escape Hatch
> - Standard shots: `{ id, words: [41, 52], template: "two_shot", set, look, actors: [{ id, slot, pose }], fx: [{ id, band: "behind" }], events: [{ at_word: 47, do: "door_jolt" }] }`.
> - Custom beat contract: `export default { id, version, build(ctx, params) -> own { scene, camera }, evaluate(inst, p, t), dispose(inst) }`. `ctx` exposes ONLY `THREE`, approved assets, seeded random, and look values; engine alone touches renderer & overlays.
> - Validator rules: Allow `2` new beats per Part (`< 150 LOC`) with a human-approved `why_no_template` note; ban `Math.random`, clocks, timers, `window`, `document`; **render `p=0.3`, then `0.9`, then `0.3`, and require identical pixels** (matters more than lint!); approved beats join a reusable library.
>
> ### 3. Grounding and Occlusion
> - Pose solver exports `pose.supports` (`[{ u, v }]` for sole, knee, or seat) — `kick` lists only the planted foot.
> - `mesh.position.y = floorY - Math.min(...ys) + pose.lift + 0.005`.
> - In unit tests only, check each sole anchor is within `3px` of the lowest row passing alpha `0.45`.
> - Occlusion: Flat-color ID pass without antialiasing keeping alpha cutout. `A` = actor alone, `B` = visible pixels in full scene; ID at each `A - B` pixel names the exact occluder. Feet = bottom `12%`.
> - Starting thresholds:
>   - Floor hiding `> 1.5%` of feet fails.
>   - Undeclared occluder hiding `> 2%` of feet, face, or whole actor fails.
>   - Declared occluders get explicit limits (e.g., `porch_rail: 0.45`).
>   - FX on vs off: pixel changes if luma differs `> 12/255`; fail above `5%` of face or `20%` of feet/torso.
>   - Test every 6th frame + events, calibrate on ~20 labeled frames.
>
> ### 4. Props and Lighting
> - Procedural PBR for simple hard surfaces (doors, boxes, shelves).
> - Vendored `.glb` for shapes that look crude procedurally (cutter, fan, motorbike), with house materials applied.
> - Cards for flat/distant things (drawings, photos, letters).
> - Share one tone mapping, palette, matte roughness range, contact shadows everywhere. Tint characters from the lighting preset.
> - **Anything over `15%` of frame height must be approved close up under the looks it appears in.**
>
> ### 5. Colab Pipeline
> - Full Chromium (`channel: 'chromium'`), try Vulkan first then `gl-egl` (keep SwiftShader for diagnosis); verify NVIDIA renderer string.
> - Benchmark `1–4` workers (CPU often bottlenecks before VRAM); fresh page per shot, ship fonts, image decode, `compileAsync`, 2 discarded renders, wait 2 `rAF` before screenshot.
> - `webglcontextlost`: restart browser & retry shot; after 2 failures drop a worker.
> - Canary: first, middle, last, and event frames of every shot compared against approved local frames at `108×192` (captions off), fail if mean diff `> 10/255`.
> - Backstop luma ranges (mean / max near-black / max clipped): Horror night `15–70 / 60% / 1%`, Practical interior `35–110 / 35% / 3%`, Day `80–180 / 10% / 8%`.
> - Resume: 1 shot = 1 job, save segment + hash manifest, concat & mux audio once.
>
> ### 6. Audio
> - **Check `normalization_type` in FFmpeg `loudnorm` pass 2:** `loudnorm` silently switches to dynamic mode if source LRA exceeds target or gain hits peak limit — flattening horror silences! Raise LRA target or use static gain + limiter.
> - Palette adds `energy_5s: [1,1,2,3,4]` and `phone_audible: true` (deep sub-drones vanish on phone speakers).
> - Per episode: 1 bed + `swell_on_word` + silences. Audition 3 blind 15-second hooks through the final chain (**one of them ambience-only**).
> - Starting levels below voice: Bed `-20 dB` speech / `-12 dB` gaps; Room tone `-30 dB` continuous per location; Foley `-15 dB`; Accents `-8 dB` (`>= 4s` apart); Hits up to voice peak (`<= 2` per Part, in word gaps, bed drops just before).
>
> ### 7. Milestones & Freeze List
> 1. **Trustworthy renders** (same driver, fresh page/shot, GPU gate, canary, resume — done when failing episode renders 3× cleanly).
> 2. **Grounding & sound** (sole anchors, 1 floor table, mask tests, palette, loudness fix — done when new Part has 0 foot/FX defects and passes first audition).
> 3. **Episode JSON** (extract templates from best shots + beat contract — done when 2 Parts in a row need 0 engine edits & pass first cloud render).
> - Freeze character art (only add anchors), captions, ducking, Chromium & Three.js versions. Never migrate old episodes.


---

## 4. Round 3 Final Synthesis — Sealing the Last 5 Systemic Cracks

After Round 3's two external reviews, the blueprint is now complete. Five critical upgrades seal the last cracks between automated code and studio-grade craft:

1. **Stage-Manager Principle (Ban Freehand Organic Art in Episode Builds):**
   - Coding agents select, place, and time *approved* assets — they NEVER freehand-code organic horror art (hands, creatures, blood/ink splatters, bespoke drawings) inline in Canvas2D.
   - Bespoke organic/horror hero visuals go through a separate **Asset Generation & Approval Step** (generate 6–12 candidates with style references → auto-reject fringes/cropping/stray text → human picks 1 → uniform finish: trim, matte grade, paper-cut edge, lit `MeshStandardMaterial` card). Code animates *only* the reveal mask or transform.
2. **Fresh Page Per Shot (Correction to M1):**
   - Instead of relying *only* on `resetAllToBaseline()` (which can miss unlisted mutated state), Colab renders **whole shots on a fresh page per shot** (still keeping `resetAllToBaseline()` as defense-in-depth).
3. **Blind Multimodal Vision-Critic (Reject & Rank Only — Never Approve):**
   - Captions-OFF frames + zoomed hero crops shown *blind* first (what's happening / what object / what emotion?) → compared in a separate text-only call against the approved beat sheet's **"must see"** (not literal narration).
   - Binary yes/no checks + required marked region per fail + golden/reject visual anchors + **known-bad decoys** (if any decoy passes, void the critic run!). Max 2 auto-repair attempts before escalating to human.
4. **Fault-Injection (Mutation) Testing of QA Gates + Zero-Trust Reporting:**
   - Every QA gate requires 1 clean passing case + explicit injected mutants (sink feet `0.005/0.01/0.02/0.05m`, dust in front of legs, wrong-genre track, SFX hit on spoken word, light off / overlay stuck, gray-box hero prop, swapped shot "must see") proven to FAIL for the exact right reason.
   - Error, skip, or `0 items checked` = **FAIL** (expected counts read from `episode.json`). Report what *was* and *wasn't* checked — never one blind global `PASS`. Authoring runs cannot modify gates, thresholds, or golden frames. Every escaped defect becomes a new permanent mutant.
5. **Approval Hash Binding + Motion/Temporal Telemetry (Biggest Remaining Crack):**
   - On human approval of the 12fps local animatic, hash `episode.json`, assets, audio, fonts, and engine version into an **Approval Lock Manifest**. Colab **refuses to render on any hash mismatch** and compares the final MP4 against the animatic at every animatic timestamp + verifies exact audio match.
   - Check pose/transform data across time (3-point `0.10/0.50/0.90` + every 6th frame) for planted-foot sliding and sudden position jumps, and bind action peaks + motif SFX to exact spoken word timestamps (`voice/timings.json`).

---

## Appendix C — Verbatim External Review #1 (Round 3)

> **Bad first drafts most likely happen because one agent invents the art and approves it in the same pass.** Make it a stage manager: during an episode build it selects, places and times approved things, and never invents a face, hand or creature.
>
> Weak reuse comes from good work staying as one-off code. False PASSes usually come from gates that never saw broken input, checked nothing, or could be edited by the agent they test.
>
> One correction to your locked M1: use a fresh page per shot, not a baseline reset, which misses whatever nobody listed.
>
> ### 1. Bad drawings
> Ban freehand organic art in episode builds. Image generation alone just trades crude paths for extra fingers, style drift and alpha halos, so add a separate asset step:
> 1. Episodes reference approved asset IDs only. A missing asset stops the build and files a request.
> 2. Generate 6–12 candidates from a brief (subject, angle, light, emotion) and 5–8 approved style references.
> 3. Auto-reject fringes, cropped edges, stray text and low resolution.
> 4. You pick one or reject all.
> 5. Give every asset the same finish: trim, grade, paper-cut edge, grain.
>
> Keep your character rig, with approved expression and hand swaps. For ink or stains, use one approved image and let code animate only the reveal mask. In horror, show less: a shadow or partial hand beats a fully drawn monster. Record each asset's source and usage terms.
>
> ### 2. Vision critic
> Let it reject and rank, never approve. A 2026 study of VLMs judging computer-use agents found them lenient, and reading the agent's narrative more than the screen. Judges can also be inflated by visual manipulations. Expect weak overlap perception, invented reasons and no sense of motion from stills.
> - Show the frame blind first: what's happening, what emotion, what object? Compare that answer to the script in a separate text-only call.
> - Compare against your approved beat sheet's "must see", not the literal narration.
> - Ask yes/no questions, and require a marked region for every fail.
> - Compare with a golden reference in both orders.
> - Give it no code or author notes, and use a different model from the author if possible.
> - Slip in known-bad decoys. If one passes, void the run.
> - Allow two repair attempts, then show you both versions.
> - Calibrate on about 50 frames you've labeled. Only reliable questions may block.
>
> ### 3. QA theater
> Every gate needs a clean case that passes and mutants that fail for the right reason:
> - Sink feet by 0.005, 0.01, 0.02 and 0.05, and record the smallest caught.
> - Move dust in front of legs.
> - Swap in a wrong-genre track, or put a hit on a word.
> - Leave a light off or an overlay stuck.
> - Replace a hero prop with a gray box.
> - Swap two shots' "must see" lines.
>
> An error, a skip or zero items checked means FAIL, with expected counts taken from `episode.json`. The authoring agent can't edit gates, thresholds or golden frames. Every escaped defect becomes a new mutant.
> Report what was and wasn't checked, never one global PASS. This proves gates catch the defects you injected, not all defects.
>
> ### 4. Compounding reuse
> 1. After each episode, mark shots keep, fine or never again.
> 2. For keepers, separate the fixed parts (camera, slots, lighting) from parameters (actors, pose, prop).
> 3. Promote only if it works with a second set of parameters.
> 4. Save a version, short clip, tags (hook, reveal, threat, shot size) and golden frames.
>
> The planner must choose from this catalog, and a new shot needs a written reason and your OK. Don't repeat a template within a Part, and retire unused ones. Track your rejects per Part, hands-on minutes and reuse rate.
>
> ### 5. Biggest remaining crack
> **Your approval isn't bound to what ships.** An agent can "fix" something after the animatic, or the cloud can differ.
> - On approval, hash the episode file, assets, audio, fonts and engine version.
> - Colab refuses to render on a mismatch.
> - Compare the final MP4 with the animatic at every animatic timestamp, and check the audio matches.
> - Any change needs a new animatic and approval.
>
> Next is motion. Check pose data on every frame for planted feet sliding and sudden position jumps.
> Then stop designing. Build M1, render a real episode, and review before each next milestone. Delete gates that only raise false alarms, or you'll rebuild the old bloat.

---

## Appendix D — Verbatim External Review #2 (Round 3)

> ### 1. Solving "Bad Drawings & Crude Procedural Art" Permanently (The Craft Blind Spot)
> - **Hard Rule:** Strictly ban coding agents from freehand-coding organic/anatomical/horror artwork (hands, faces, creatures, blood/ink splatters, crumpled paper, rotting food, bespoke hero sketches) in Canvas2D Bezier paths or raw 3D primitives.
> - **4-Stage Asset Pipeline:** (1) Style-locked image generation with Studio Style Prefix + Reference Sheet (neutral lighting, isolated background, layered components for animated reveals); (2) Automated post-processing (alpha matting → morphological edge-defringe → auto-trim → anchor metadata → matte color-envelope normalization); (3) Lit 2D diorama mounting (`MeshStandardMaterial`, `alphaTest: 0.45`, `roughness: 0.88`, `metalness: 0.0`, physical card thickness, `castShadow/receiveShadow`); (4) Pre-assembly turntable + target-lighting Vision-Critic Craft Check.
>
> ### 2. Automated "Eyes-On" Visual & Script-Match Verification (Multimodal Vision-Critic Gate)
> - Known VLM failure modes: sycophancy/rubber-stamping, caption cheating, missing aesthetic baseline, endless nitpick loops.
> - **4-Part Protocol:**
>   1. Captions-OFF Blind Reverse-Captioning (no script given first → compare literal blind description to locked script line → `SCRIPT_MISMATCH FAIL`).
>   2. Anchored Visual Calibration (pass Anchor A = Golden Standard + Anchor B = Known Reject → binary `CRAFT_PASS`, `EXPRESSION_PASS`, `COMPOSITION_PASS`, `CONTINUITY_PASS`).
>   3. Evidence-Only Rejection JSON (must cite concrete visual defect; vague praise discarded).
>   4. Hard Loop Cap (max 2 auto fix-and-recheck cycles per shot → escalate to human).
>
> ### 3. Preventing "QA Theater" (Testing the QA System Itself)
> - Maintain 1 frozen 4-shot Golden Test Episode (daylight, dusk, dark interior, 2D insert) + Mutation Harness injecting 1 isolated fault at a time (`y - 0.12m` → `FEET_CLIPPED`; dust at `actorZ + 0.3m` → `FX_WASHING_ACTOR`; `0.9` white overlay → `CANARY_WHITEOUT`; zero key light → `CANARY_BLACKOUT`; un-reset global light → `DETERMINISM_FAIL`; comedy track in horror → `AUDIO_GENRE_VIOLATION`; green box prop → `VISION_CRITIC_CRAFT_FAIL`; swapped script line → `VISION_CRITIC_SCRIPT_MISMATCH`).
> - **Meta-Rule:** A QA gate does not exist until its mutation test is red-to-green proven.
>
> ### 4. True Compounding Reuse (Promote-on-Ship Loop)
> - 5-min post-publish ritual: tag 1–3 strongest winners → extract into versioned Golden Shot Template with 3–5 bounded parameters → Visual Catalog Manifest (`templateId`, `version`, `thumbnail`, `narrativeTags`, `requiredSet`, `lightingPreset`, `expectedLuma`, `regressionBaselineHash`).
> - Template-First Authoring Rule: assemble `>= 70%` of each new episode from proven Golden Templates, spending creative budget only on 2–3 new hero beats.
>
> ### 5. Single Biggest Remaining Crack: Temporal Motion & Beat-Sync Blindness
> - Still-frame QA misses VO-to-visual punchline drift, foot-sliding/speed mismatch, and mid-shot entry/exit clipping.
> - Fix: Word-level forced alignment (`±0.15s` sync tolerance for cuts/SFX/action peaks), kinematic stride-to-displacement lock (`arcLengthTraveled / strideLengthMeters`), and 3-point shot sampling (`u = 0.10, 0.50, 0.90`).


---

## 5. Final Review Corrections (13 Points + 4 Technical Additions + Colab Tunnel Mode)

Validated against our actual repository (`colab/runner.ipynb` checked in full: Cell 2 already installs `ffmpeg`, `libvulkan1`, `vulkan-tools`, `libnvidia-gl-{major}`, and `playwright install chromium`; Cell 3 runs `engine/build_episode.py` — so **`colab/runner.ipynb` stays 100% frozen untouched**).

### Execution Environment Note (Colab Tunnel)
- Starting with M1, rendering and GPU verification run **directly on Google Colab (T4 GPU) via Colab Tunnel** — eliminating local CPU SwiftShader bottlenecks and Windows-vs-Linux drift while still using the exact same fresh-page-per-shot driver everywhere.
- Repo baseline tagged before any shared engine edits: **`v5.1-pre-v6-baseline`** (at commit `73f7440`), guaranteeing old episodes remain reproducible as they were.

### Mandatory Corrections Folded Into M1, M2 & M3

**Before & During Milestone 1 (Build First, Then STOP for Human Review):**
1. **Step 0 Diagnostic First (`engine/diag_colab_frame.py`):** Before changing rendering architecture, render 1 whiteout frame (`S06`, `28.18s`) and 1 blackout frame (`S02b`, `7.25s`) on a **fresh Colab page**, capturing BOTH `page.screenshot()` AND raw `canvas.toDataURL('image/png')`, logging `UNMASKED_RENDERER_WEBGL`, and dumping full light/sprite/CSS overlay/envMap state JSON (plus `?noCssOverlay=1`, `?noSprites=1`, `?noDust=1` bisect). If a fresh page is still bad, fresh-page isolation alone won't fix it — fix the proven root cause first.
2. **Same Shot Driver + Fresh Page Per Shot (Drop `resetAllToBaseline()`):** Do NOT maintain a fragile manual `resetAllToBaseline()` list that misses unlisted state. Use the **same fresh-page-per-shot driver** for canary reference generation and full rendering, inject `transition: none !important`, and explicitly call `gl.getExtension('WEBGL_lose_context')?.loseContext()` before every `page.close()` to prevent EGL context leaks across 15+ shots.
3. **Canary Reference & Parity:** Create the canary's reference frames in M1 (the 12fps animatic doesn't exist until M2). Hard-lock `deviceScaleFactor: 1`, verify bundled `@font-face` caption fonts (zero OS fallback), and compare reference-vs-Colab canary frames using perceptual/blurred-L1 or SSIM tolerance (not exact pixel equality, accounting for AA differences). Treat canary timing as measured empirically (not assumed 15–20s).
4. **Audio Guardrails (M1):** Assert `normalization_type == "linear"` in FFmpeg `loudnorm` pass-2 (raise target LRA to `15–18` or fall back to static gain + limiter so horror silence drops never pump hiss), and assert `|mixedAudioDuration - episodeEndSec| <= 0.05s`.
5. **Ship Mutation Tests Starting in M1 (Do NOT Defer to M3):** Every gate added in M1 ships *immediately* with a clean passing case AND broken mutant cases that it MUST fail (e.g., whiteout overlay, blackout light-off, wrong-genre audio track, SFX hit on spoken word, non-linear loudnorm pump, duration mismatch).

**Corrections Logged for Milestone 2 (Blueprint Only — Do NOT Build Until M1 Review Passes):**
6. **Dust/FX Depth Placement (Not `renderOrder` Alone):** Because cutout actors are opaque (`alphaTest: 0.45`, `transparent: false`), transparent dust draws after them regardless of `renderOrder`. Background dust/FX MUST enforce **actual Z-placement strictly behind actors** (`z < minActorZ - 0.6m`) AND `depthTest: true, depthWrite: false`.
7. **Unique Object ID Colors for Occlusion:** All-black solids cannot identify *which* object occluded the actor. Give every solid/prop its own **unique flat RGB ID color**, rendered with **`antialias: false`, `NoToneMapping`, and linear output** so ID colors never blend at silhouette edges — enabling the exact "undeclared occluder" rule.
8. **Temporal Sampling & Per-Frame Motion Telemetry:** 3 samples/shot is too few. Sample **every 6th frame plus event timestamps**, and verify planted-foot sliding + sudden position pops from pose/transform data on **every frame**.
9. **Multi-Support Grounding Anchors:** Sitting and kneeling poses must export **seat and knee anchors** (`contactType: "floor" | "seat" | "knee"`), not just shoe soles.
10. **Human Asset Approval Gate:** Generated organic/horror art counts as approved **only after the human explicitly picks it**.
11. **M2 Dependency Fix (No M3 Circularity):** Since `episode.json` DSL + staging slots land in M3, M2's **Approval Hash Lock** hashes the episode's JS + JSON + audio + assets + fonts + engine version, and M2 declares allowed occluders per shot/actor in the episode config until slots migrate them in M3.

**Correction Logged for Milestone 3 (Blueprint Only):**
12. **Golden Templates as a Goal:** Treat `70%` Golden Shot Template reuse as a **progressive goal** as the library grows — never force fake reuse before real proven templates exist.

---

## Appendix E — Verbatim Final Review (13 Points + 4 Technical Additions)

> **Yes to starting Milestone 1, but not as written.**
>
> **Before and during M1**
> 1. Add step zero: render one white and one black frame on a fresh Colab page and log the GPU renderer. If a fresh page is still bad, Plan 1 won't fix it.
> 2. Use the same shot driver locally and on Colab, and create the canary's local reference frames now. The animatic doesn't exist until M2.
> 3. Drop `resetAllToBaseline()`. A fresh page already resets everything.
> 4. Confirm the frozen notebook can stay untouched, since GPU flags or driver setup may need a change. Treat the 15–20 s canary figures as unmeasured.
> 5. Tag the repo, so old episodes can still be rendered as they were after shared engine files change.
>
> **Errors in M2**
> 6. `renderOrder` won't keep dust behind actors. Your cutouts are opaque, so transparent dust draws after them. Place the dust behind the actor in depth.
> 7. All-black solids can't show *which* object is occluding, so the "undeclared occluder" rule can't work. Give each object its own ID color.
> 8. Three samples per shot is too few. Use every sixth frame plus events, and check sliding and pops from pose data on every frame.
> 9. Sitting and kneeling need seat and knee anchors, not just soles.
> 10. Generated art counts as approved only after **you** pick it.
>
> **Sequencing**
> 11. M2 depends on M3: the hash lock uses `episode.json`, and occlusion permissions live in staging slots. In M2, hash the episode's JS files and declare occluders there.
> 12. Don't leave mutation tests to M3. Each gate should ship with a broken test case that it must fail, starting in M1.
> 13. Make "70% golden templates" a goal until you actually have a library.
>
> **4 Technical Additions:**
> 1. **Step 0 expansion:** Capture BOTH `page.screenshot()` and raw `canvas.toDataURL()`, plus dump light/CSS/envMap state JSON on the fresh Colab page.
> 2. **Fresh-page WebGL cleanup & parity:** Fresh-page-per-shot on BOTH local canary and Colab, inject `transition: none !important`, and call `gl.getExtension('WEBGL_lose_context')?.loseContext()` before every `page.close()`.
> 3. **Windows-vs-Linux canary parity:** Hard-lock `deviceScaleFactor: 1`, verify bundled `@font-face` caption fonts, and compare local-vs-Colab canary frames with perceptual/blurred-L1 or SSIM tolerance.
> 4. **Audio guardrails:** Assert `normalization_type == "linear"` in FFmpeg `loudnorm` pass-2 (raise target LRA to 15–18 or fall back to constant gain), and verify `|mixedAudioDuration - episodeEndSec| <= 0.05s`.
> - **M2 Blueprint Notes:** Color-ID occlusion pass uses `antialias: false`, `NoToneMapping`, and linear output; background dust/FX enforces Z-placement behind actors AND `depthTest: true, depthWrite: false`.
