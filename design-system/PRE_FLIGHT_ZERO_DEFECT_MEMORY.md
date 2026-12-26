# Earl Studio — Pre-Flight Zero-Defect Memory (Feed to Main Creator BEFORE Building)

> **Why this file exists (`DP-025`):** Every single QA finding and visual defect caught across **EP01 Part 1**, **EP01 Part 2**, and **EP02** is distilled here as **exact upfront engineering rules**.
>
> The **Main Creator / Orchestrator** MUST internalize every rule below *before* writing code so the episode passes **Independent Adversarial QA & Polish** on **Attempt #1 with ZERO findings (`0` defects, `0` polish iterations)**.
>
> **Living Memory Rule:** Whenever the Independent QA & Polish Agent catches ANY new defect on a future episode, that defect pattern MUST be added to this file immediately after fixing it so no future model ever repeats it.

---

## 1. Audio-First Timing & Shot Count Math (Prevents Stale Holds)
- **Rule:** Transcribe/align the real voiceover MP3/WAV *first* (`faster-whisper`, zero pause crushing on ElevenLabs / Fish Audio / user voice) before writing `episode.json`.
- **Shot sizing formula:** Target **`~1 shot per 2.5–3.3s`** of real audio (`25s` → `12–16` shots; `60s` → `20–24` shots; `100s` → `30–35` shots).
- **Hard ceiling:** **ZERO shots `> 5.5s`** (target `<= 4.2s`). Split long spoken sentences into visual beat changes (MCU → prop insert → reaction → angle shift).
- **Final Title Card pattern:** Never add a fake empty text line (breaks `tts_alignment`). Instead, pad the WAV with `voice_tail_s` (e.g., `3.6s`), give the last spoken line `gap_after: 3.6`, set the penultimate shot `end_offset: -3.6`, and give the Final Card shot `start_offset: +<last_line_dur>`, `actors: {}`, `final_card: true`.

## 2. 9:16 Vertical Frustum & Camera Distance Math (Prevents `actor_bbox_cropped` on Shot #1!)
- **Trap caught in EP02 v1:** Portrait `1080×1920` (`aspect = 0.5625`) has a very narrow horizontal FOV (`~32°` at `fov=52`). Cameras placed by 16:9 intuition crop actor arms/shoulders on the left/right edges!
- **Exact safe defaults (for `r6_v4` height `~1.85u`):**
  - **Single standing/seated actor MCU:** `fov: 54–58`, camera distance **`3.4–4.2u`** from actor.
  - **Single actor with wide arms (`fix_hair`, `crouch_cry`, `think_worry`, `spin_twirl`):** `fov: 58–62`, camera distance **`4.0–4.8u`**.
  - **Two actors side-by-side (`x` separated by `1.4–1.8u`):** `fov: 62–68`, camera distance **`4.4–5.4u`**.
  - **Three actors across a table/porch:** `fov: 64–68`, camera distance **`5.0–5.8u`**.
- **Room boundary clamp:** Inside an `11×11` shell (`z ∈ [-5.5, +5.5]`), keep camera `z <= +5.0` so the camera NEVER backs behind the enclosed `+Z` reverse wall!

## 3. Interior Kit Doorways & Furniture Collision Prevention (Prevents Blocked Cameras & Leg Clipping!)
- **Trap caught in EP02 v1 (`S16`/`S17`/`S20`):** `buildHouseInterior()` in `interior_sets_kit.js` has a solid interior hallway partition + door at **`z = +0.52`**! Any camera placed at `z > +0.40` stares straight at the back of the brown door!
  - **Rule:** Inside `buildHouseInterior()`, place cameras at **`z <= +0.35`** looking into the open sala (`z = -2.2` to `-4.6`). Always inspect set doorway coordinates before staging!
- **Trap caught in EP02 v1 (`S22`, `S25`, `S29`, `S31`, `S32`):** Static desks left in the middle of a bedroom floor slice right through walking/standing actors' legs.
  - **Rule:** Wrap optional/beat-specific furniture (`rmDeskGrp`, `dawnDeskGrp`) in a `THREE.Group` and toggle `.visible = true` ONLY on shots that actually use that desk! Keep walking paths 100% unobstructed.
- **Trap caught in EP01 Pt1 (`S03`) & Pt2 (`S04`):** Actors standing `< 1.1u` apart clip arms/hands during `rage_point` or `pawn_handover`.
  - **Rule:** Minimum horizontal spacing between gesturing actors is **`>= 1.45u`**.

## 4. Gender, Hair & Outfit Fidelity (`r6_v4` — Zero Accidental Caps or Varsity Jackets!)
- **Trap caught in EP02 v1:** Calling `buildR6V4()` without valid `hairStyle` or `outfit` silently falls back to a **male baseball cap + green varsity jacket**!
- **Rule:** ALWAYS specify BOTH `hairStyle` AND `outfit` explicitly on EVERY actor:
  - **Valid `hairStyle` values (`r6_v4.js`):** `'long_hair'` (alias `'long'`), `'bun'` (mom/lola), `'pigtails'` (girl), `'parted'` (clean male/youth), `'swept'` (older dad), `'clerk_neat'` (glasses + temple arms), `'baby_curls'`.
  - **Valid `outfit` values (`r6_v4.js`):** `'hoodie'`, `'office_polo'`, `'dress_glam'`, `'school_girl'`, `'school_boy'`, `'clerk_vest'`, `'sando_tatay'`, `'baby_overalls'`, `'varsity'`.
- **Matte lock:** Every character mesh MUST stay `roughness >= 0.88`, `metalness: 0.0` (including glasses frames).

## 5. Subtitle Width Safety (Locked `earl_bold_gold_pop` — Zero Edge Clipping!)
- **Trap caught in EP02 v1 (`S13`, `S20`, `S27`, `S30`):** 3-word Tagalog chunks at `78px` bold uppercase overflow `1080px` width!
- **Rule:** Never touch `assets/subtitles/styles.json` (78px uppercase, `73%` safe band). In every scene's `renderCaptions()`, use **character-budget chunking (`<= 14` chars total per line, max 3 words, auto-dropping to 1–2 words for long Tagalog words)** so every single caption sits comfortably inside the frame with clean side margins!
- Keep actor heads/chins and hero props clear of `top: 66–80%`.

## 6. Real Locomotion, Rich Beat Acting & Smooth Emotion Fades (`DP-022` & `DP-023`)
- **Zero treadmills:**
  - `walk` (`> 2.0s`): must travel **`>= 1.10u`** AND **`>= 0.50 u/s`**.
  - `walk_sad`: must travel **`>= 0.50u`** AND **`>= 0.30 u/s`**.
  - `run` / `sprint`: must travel **`>= 2.20u`** AND **`>= 1.35 u/s`**.
  - Angle cameras **across** the travel vector (3/4 front or lateral pass) — NEVER lockstep-follow a walker/runner!
- **Zero generic pose spam:** Keep `idle_talk` + `caught_freeze` **`<= 25%`** (hard QA fail at `> 32%`; target **`0%`** like EP02!) and use **`>= 10` unique expressive actions** (`spin_twirl`, `fix_hair`, `carry_place`, `open_door`, `sit_wait`, `head_turn_react`, `slump_sway`, `kneel_reach`, `work_type`, `study_write`, `think_worry`, `pawn_handover`, `shop_walk`, `shop_admire`, `crouch_cry`, `walk`, `walk_sad`, `run`).
- **Avoid T-pose-like wide arms:** Never put `flirt_affair` on a solo seated actor (looks like stiff outstretched arms) — use `sit_wait` with `laugh`/`smug`!
- **Smooth emotional transitions:** On emotional reveals or heartbreak beats, use `evalFaceBlend(spec, rawU, t, shotWords)` with `faceFade: { to: 'heartbroken' | 'hopeful' | 'sad', start_u, end_u }` instead of snapping in 1 frame!
- **Every visible actor must move (`actorsMoved: true`):** Even unconscious/lying characters need subtle breathing motion.

## 7. Zero Solid Colors, Bespoke Story Props & Fast PBR Caching
- **Zero solid colors:** Every floor, wall, ceiling (`y >= 4.75`, `>= 10×10`), enclosed `+Z` reverse wall, chair, desk, and custom prop MUST use `pbr_textures.js` (`map` + `bumpMap` + `roughnessMap`) or `makePBRCanvasMat()` with flat bump/rough maps. Only glowing screens, emissive bulbs, dust motes, rain, and volumetric light shafts get `allowEmissiveSolid = true`.
- **PBR cache deduplication:** Reuse **3–4 shared wood/plaster hex colors** across sets instead of 15 slightly different browns so `pbr_textures.js`'s singleton cache makes startup **3× faster** on VM and Colab!
- **Bespoke story props (`4–6+` per episode):** Every episode MUST craft readable Canvas2D props that tell the story even on mute (e.g., phone balance screen, crossed-out notebook, payday calendar, transfer cards, name cards, steaming food, ticking story clock `buildStoryClock`, light sweeps `buildLightSweepSystem`).
- **Fast `__qaInspectScene` hook:** Always add `skipRender = false` to `window.setFrame(t, skipRender)` and call `window.setFrame(t, true)` + `scene.updateMatrixWorld(true)` inside `window.__qaInspectScene(t)` so 30+ shot QA runs in seconds instead of timing out!

## 8. Relaxed & Fitting CC0 Audio (`DP-019`)
- **Less is more:** Target **`0.25–0.85` SFX cues/sec** (hard fail `> 1.5/s`). Quiet emotional dialogue beats SHOULD have `0` spot SFX — let voice + unbroken gentle CC0 music + subtle ambience breathe!
- **100% verified CC0 first:** Pick real files from `assets/audio/` via `assets/audio/cue_map.json` (`license_verified: true`). Never add unlicensed or CC-BY-NC audio.
- **Target mix:** `-14.0 ± 1.5 LUFS`, `TP <= -1.2 dBTP`, `0` clips, `0` unresolved cues, `0` `tts_alignment` mismatches.
