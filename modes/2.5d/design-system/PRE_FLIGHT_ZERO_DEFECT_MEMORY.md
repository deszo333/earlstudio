# Earl Studio (2.5D Mode) — Pre-Flight Zero-Defect Memory

> **Purpose:** Distills EVERY past visual, spatial, pacing, audio, and QA failure from Earl Studio (`DP-001`–`DP-035`) into exact upfront **2.5D Paper-Cutout-in-3D-World** engineering rules so Role 1 (Main Creator) passes Independent Adversarial QA on **Attempt #1 (`0` findings, `0` polish iterations)**.
>
> **Living Memory Rule:** Whenever the Independent QA & Polish Agent catches ANY new 2.5D defect, append the rule here immediately after fixing it!

---

## 1. 2.5D Paper-Cutout Depth, Layering & Anti-Clipping Math (Why 2.5D Eliminates 3D Collisions)
- **Z-Plane Separation (Zero Paper Slicing / Z-Fighting):**
  - Every 2D cutout actor sits on a clean world `z` plane. Two actors passing or standing side-by-side MUST maintain either **horizontal spacing `>= 1.15u`** OR **depth spacing `|dz| >= 0.22u`** (never intersect two perpendicular/angled paper planes through each other!).
  - When an actor stands behind foreground furniture (chair backrest, dining table, steel gate, doorway frame), keep **`z_actor <= z_furniture - 0.35u`** so foreground depth occlusion looks clean and crisp without slicing through the tabletop.
- **Real Ground Contact & Shadows (Zero Floating Stickers!):**
  - Every cutout's feet MUST touch `y = 0` (when standing) or exact seat height `y_seat` (when seated), backed by BOTH:
    1. A soft grounded contact shadow oval directly under the feet (`y = 0.012`, `polygonOffset`), AND
    2. Real Three.js directional cast shadow (`customDepthMaterial` alphaTest on cutout planes so the shadow matches the character's exact silhouette, NOT a giant square rectangle!).
- **Camera Angle Discipline for 2D Cutouts:**
  - Flat 2D cutouts look razor-sharp from front / 3/4 angles (`<= 32°` off camera normal). Never swing the camera 90° edge-on to a flat paper cutout (it disappears into a razor line)! Either gently billboard yaw toward the camera (`max 0.35 rad`) or keep camera orbits within `±28°` of the stage front.

## 2. Audio-First Timing & Shot Sizing (`DP-021`, `DP-022`, `DP-024`)
- Transcribe/align the real user voiceover MP3/WAV *first* (`faster-whisper`, zero pause crushing).
- Size shots to real audio duration: **`~1 shot per 2.5–3.3s`**, **ZERO shots `> 5.5s`** (target `<= 4.2s`).
- Frame `0` (`t = 0.0`) MUST open on `S01` (zero ending-shot spoiler flash).
- Final Card uses WAV tail padding (`voice_tail_s`) + `gap_after`, never a fake empty spoken line.

## 3. Zero Solid Colors & Full Architectural Enclosure (`DP-015`)
- **ZERO untextured flat solid-color surfaces** on floors, dirt roads, grass, walls, ceilings, doors, fences, tables, chairs, or sky! Even stylized Toon-Inked 3D sets MUST use procedural Canvas textures (`map` + subtle `bumpMap`/`roughnessMap` or painted cel grain).
- Every interior set MUST include a textured ceiling (`y >= 4.75`) + enclosed `+Z` reverse wall + live ambient motion (`updateAmbient(t, rawU)`: swaying palms, drifting clouds, ticking clock, swaying bulb, flickering porch light, dust motes, rain streaks).

## 4. Character Expression, Mouth & Consistency Locks (`DP-007`, `DP-014`, `DP-023`)
- **ZERO goofy pink tongues.** Mouths use crisp dark cavities (`#18181f`) + clean white teeth (`#f8fafc`).
- **Cached high-res canvas (`1024×1024`) per actor** updated in-place (`tex.needsUpdate = true`), never reallocated per frame.
- **Articulated 2D limbs & secondary motion:** Every cutout animates live — arm waves/gestures, head tilt/nod, staggered blinking, pupil gaze (`lookX`/`lookY`), speech-driven lip-sync (**zero phantom talk on silent actors!**), and smooth `hopeful → heartbroken` emotion fades.
- **Explicit casting:** Always specify `hairStyle`, `outfit`, `palette`, `ageGroup` (`adult`, `child`, `elder`) explicitly on every actor.

## 5. Real Locomotion & Anti-C+ Craft (`DP-022`)
- **Zero treadmills:** Walking cutouts MUST translate visibly across the ground (`>= 1.10u` & `>= 0.50 u/s`) with synchronized lively 2.5D walk-hop/leg-swing bounce — never walk in place!
- **Rich beat acting:** `<= 25%` generic idle poses, `>= 8` unique visual actions/gestures, and `4–6+` bespoke readable story props per episode so the story reads clearly **even on mute**.
- **Zero literal thought/memory bubbles** and **zero continuous idle camera shake** (impact punch `<= 0.35s` only).

## 6. 9:16 Portrait Framing & Locked Subtitles (`earl_bold_gold_pop`)
- Never touch `assets/subtitles/styles.json` (`78px` bold uppercase, `73%` safe band).
- Enforce `<= 14`-char caption chunking in `renderCaptions()` so long Tagalog words never clip off `1080px` edges.
- Keep actor faces and key hero props completely clear of `top: 66–80%`.

## 7. Relaxed & Fitting CC0 Audio (`DP-019`)
- Target **`0.25–0.85` SFX cues/sec** (hard fail `> 1.5/s`); every cue matches a visible action or emotional beat.
- Prefer verified CC0 clips from `assets/audio/` (`cue_map.json`, `license_verified: true`) over harsh procedural synths.
- Mix target: `-14.0 ± 1.5 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`, `0` clips.

## 8. Nothing Neglected — Hero Props, Photos & Part 1–3 One-Shot Lock (EP01 "My Twin" Lesson)
- **Zero placeholder props / plain photos:** Any framed photo, Polaroid, screen, poster, ID card, or mirror showing a person MUST render/composite the actual locked character cutout design (`cutout_people_locked.js`: real hair, eyes, eyebrows, nose, mouth, outfit, shading) — **NEVER** primitive ovals/circles/rects or a blank colored frame!
- **Every visible prop gets full detail before coding:** Before writing scene code, list every visible hero and background prop (including secondary props like calendars, uniforms, food, utensils, latches, signs) and commit its exact texture, silhouette, and motion. Nothing is skipped because it feels "minor."
- **Active movement every shot:** No frozen mannequins — even quiet/still beats carry subtle breathing/blink/gaze/hand drift plus living set motion (`updateAmbient`).
- **Part 1–3 one-shot discipline:** Long stories split into **Parts 1–3**, and **each part is built independently at full Grade A detail** (never compressed or rushed into one giant pass). Main Creator must aim for **0 defects / 0 polish passes** on Submission #1 so Role 2 QA is a single clean verification pass.

## 9. 2.5D EP02 Pt 1 Learned Rules (`F-006`, `F-007`)
- **Unisex hair trap:** In `cutout_people_v2_ph.js`, **`bata_bangs` renders female side pigtails with red `#ef4444` ties** — NEVER assign it to a male boy! Use `barbers_part` (or inspect `drawPHBackHair`) for boys.
- **Exact H1 portrait crop math:** On the `1024×1536` canvas, adult `H1` `headCY` is `~664` (not top of canvas!). Always reuse `drawLocked25DPortrait()` (`srcY = isChild ? 580 : 380`).
- **Parent FX inside toggleable prop groups:** Water droplets, sparks, or glow particles tied to a prop (e.g., watering can) MUST be children of that prop's toggleable group (`dropsGrp.visible = Boolean(sh.showWatering)`), never orphaned directly on the set root.
- **Curtain vs mullion z-gap:** Keep window curtains `>= 0.02m` in front of mullion front faces (`z = +0.062` when `mh` half-depth is `+0.04`) to eliminate horizontal z-fighting stipple.
- **9:16 portrait framing & fence height:** Keep hero two-shots within `x ∈ [-0.75, +0.75]` (`z >= 4.6`), hero wall props (clock/photo) within `|x| <= 1.15m`, and fences `<= 1.40m` tall whenever faces/upper bodies read behind them.

## 10. 2.5D Engine v2 Reusable Systems & Anti-Stub QA (`F-008`, `DP25-007`)
- **Mandatory real 2.5D Spatial Guard (`modes/2.5d/engine/web/core/spatial_guard_25d.js`):**
  - Never hardcode `solidCollisions: []` or `propFloating: []`! Every 2.5D scene MUST call `createSpatialGuard25D()`, register every solid table/counter/fence/box/wall/pot/ball (`registerSolid`), and return `spatialGuard.auditScene(actors, camera, sh.set, { t })` from `window.__qaInspectScene(t)`.
  - `engine/qa_env_audit.py` now enforces hard anti-stub gates for all 2.5D scenes: `STUB_SPATIAL_GUARD` (`solidGuardActive !== true`), `NO_REGISTERED_SOLIDS` (`registeredSolidsCount <= 0`), `HAIR_GENDER_MISMATCH`, and `PLACEHOLDER_PORTRAIT_PROP` (`usesLockedCutout === false`).
- **World-Space Hand-Attached Props (`attachToActorHand`):**
  - Never float held props (watering cans, mugs, letters, phones, umbrellas, flashlights, gift bags) at hardcoded world coords. Use `spatialGuard.attachToActorHand(actor, 'left'|'right', prop, offset, rotOffset)` backed by `actor.userData.getHandWorldPos()` (handles `flipX` negative scale and nested `prop.parent` automatically).
- **Articulated Hands, Proportional 2-Seg IK & Secondary Motion (`cutout_people_v2_ph.js`):**
  - Use explicit hand shapes (`relaxed`, `open`, `point`, `wave`, `grip`, `fist`, `cover_face`) and reusable poses (`sit`, `lean`, `peek`, `hold_prop`, `hand_off`, `pickup`, plus existing poses). Always derive 2-seg IK lengths from actual joint spans (`hip -> ankle` / `shoulder -> wrist`) with canvas Y-down perp sign so legs never X-cross or bow.
  - Validate every character's `hairStyle` against `PH_HAIR_CATALOG` (12 styles with explicit `female`/`male`/`unisex` metadata).
- **Reusable Set, Prop & Camera Kits:**
  - `modes/2.5d/engine/web/core/env_25d_helpers.js`: `makeCanvasPBR`, `makeSubtleAsphaltMat` (no garish yellow road stripes!), `SKY_PRESETS`, `buildSkyBackdrop`, `applyE3LightingPreset`, `buildPracticalBulb`, `buildWindowLightShaft`, `setup25DSet`.
  - `modes/2.5d/engine/web/core/props_25d_kit.js`: `buildFramedPortrait` (`drawLocked25DPortrait`), `buildDetailedWindow` (guaranteed `curtainZ >= mullionFrontZ + 0.025`), `buildSwingDoor`, `buildTable` (with apron + `surfaceY`), `buildChair`, `buildFence` (`sightlineSafe` clamp `<= 1.40m`), `buildWateringCan` (drops parented inside!), `buildSteamingMug`, `buildWrappedGift`, `buildMovingBox`, `buildMailbox`, `buildReadableProp`.
  - `modes/2.5d/engine/web/core/camera_25d.js`: `frameActorsSafe`, `checkHeadClearance`, `applyCameraMotion` (`maxYaw <= 28deg`, impact punch `<= 0.35s`).
- **Regression Suite:** Run `python engine/qa_env_audit.py --episode modes/2.5d/stories/stress-test-25d` after any core 2.5D engine edit.

## 11. 2.5D Engine v3 Theme Packs, Walkable Elevation, Doorway Physics & Next-Gen Motion (`F-010`, `DP25-009`)
- **Reusable Theme Pack System (`modes/2.5d/themes/`):**
  - Load cohesive `E3_cinematic_mood_25d` sets in 3 lines via `loadThemePack('ph_suburban_home' | 'ph_barrio_dusk')` (`modes/2.5d/themes/_schema/theme_loader.js`, backed by DRY `theme_engine.js`).
  - Every house facade built via `theme_engine.js` automatically includes wainscot plinth, porch columns, railings, roof overhang/fascia/gutter, shutters, lace/striped curtains (`curtainZ >= mullionFrontZ + 0.025`), raised porch slab registered as a **walkable surface**, recessed outward-swinging doorway registered in `spatialGuard`, and warm porch spill light pool!
  - Validate every theme's schema, JS syntax, and verified CC0 `audio_map.json` paths via `python engine/validate_themes.py`.
- **Walkable-Surface Elevation & Doorway Exit Physics (`spatial_guard_25d.js`):**
  - Register every raised porch, step, ramp, or stage via `guard.registerWalkableSurface(mesh, name, { set, topY, rampEdge: 0.28 })`.
  - Call `guard.snapActorToSupport(actor, activeSet, { defaultY, swayY })` and `guard.snapPropToSupport(prop, activeSet)` — pure deterministic `smoothstep` ramp over `rampEdge` (**zero `prevY` state — 100% parallel-render safe!**).
  - Use `buildSwingDoor({ withRecess: true, swingOut: true })` + `guard.registerDoor()` + `guard.applyDoorwayExit(actor, door, rawU, ...)` (with `renderer.localClippingEnabled = true`) for clean aperture-clipped exits into dark interior recesses!
  - `qa_env_audit.py` now hard-fails on `ACTOR_SUNKEN` (`>0.04m` below support), `DOOR_NO_RECESS` (open door lacking interior recess), and `CRUSHED_BLACK_FRAME` (`meanLuma < 12.0`), and warns on camera-space `ACTOR_OCCLUDING_WALKER` & `LOW_CONTRAST_WASH` (`stdLuma < 10.0`).
- **Deterministic 3/4 Directional Walks & Expanded Acting Library (`cutout_people_v2_ph.js`):**
  - Use `computeWalkState(pf, pt, rawU, dur, { isRun, flipX, t })` for displacement-coupled anti-foot-sliding `walkPhase` and automatic 3/4 walk cues (depth-shaded back limbs, foreground arm layering, subtle gaze lead).
  - 12 new pure-`t` poses available out of the box: `walk_carry`, `walk_sneak`, `door_knock`, `door_open`, `sit_typing`, `sit_sad`, `head_turn_look`, `shrug`, `beckon`, `handshake`, `tremble_fear`, `peek_corner`; plus `actor.userData.getFootWorldPos()`.
- **E3 Dusk/Night Lighting & End-Card Polish (`env_25d_helpers.js`):**
  - `applyE3LightingPreset()` auto-configures a shadowless sky-bounce `DirectionalLight` (`__e3BounceLight`) so roof-shadowed dusk/night stucco retains rich texture without washing out contrast.
  - Use `buildLightPoolDecal()`, `buildDriftingClouds()`, `buildRainStreaks()`, `applyEndCardScrim(cardEl, rawU)`, and `computeCanvasLuminanceStats(renderer)` in `__qaInspectScene`.

## 12. 2.5D Engine v4 Self-Growing Studio Library & Promotion Pipeline (`DP25-010`)
- **Turn-1 Discovery (`modes/2.5d/RESOURCE_CATALOG.md` + `engine/query_catalog.py`):**
  - Always scan `modes/2.5d/RESOURCE_CATALOG.md` (compact tiered index) or run `python engine/query_catalog.py --kind <theme|prop|character|recipe|pose|audio> --search <term>` BEFORE writing episode sets or cast configs. Open only the specific `USAGE.md` you need to preserve context budget.
- **Reusable Character Presets & Staging Recipes:**
  - Spawn verified, gender-validated `H1_p1p4_bold` actors in 1 line via `buildCharacterPreset(id, overrides)` (`modes/2.5d/assets/characters/character_presets.js`, 14 PH archetypes).
  - Reuse frustum-safe camera/blocking templates from `modes/2.5d/library/staging_recipes.json` (6 proven Grade-A recipes) to prevent `F-006`/`F-009`/`F-010` regressions.
- **Deterministic Scaffolding & Mandatory Library Gate:**
  - Scaffold new themes (`_template/`) or gender-checked character presets with `python engine/scaffold_asset.py theme|character ...`.
  - After promoting any reusable asset, regenerate & validate via `python engine/generate_catalog.py && python engine/validate_library.py` (enforces non-empty `USAGE.md`, ES import/export resolution, `PH_HAIR_CATALOG` gender match, `characters.json`↔`character_presets.js` sync, verified CC0 audio paths, and `CATALOG_STALE` freshness!).
- **Auto-Escalation Law (`modes/2.5d/STUDIO_METRICS.json`):** Any failure category occurring `>= 2` times across episodes MUST be promoted into a hard automated gate in `qa_env_audit.py` or `validate_library.py`.

## 13. 2.5D Engine v4.1 Window Framing, Stairwells, Regional Luma & Craft > Reuse (`F-012`, `DP25-012`)
- **Craft > Reuse Law:** Never float or stack mismatched reusable props (like pasting a second `buildDetailedWindow()` in front of a 1-story house's built-in window!) just to avoid writing a custom/upgraded module. Use `buildThemeHouseFacade(..., { stories: 2 })` or `{ withWindow: false }` whenever swapping in a hero window!
- **Actors Watching Inside Windows (`buildWindowActorFrame`):**
  - Always use `buildWindowActorFrame()` (flush opaque interior room recess, wide unobstructed center opening with NO face-bisecting vertical center mullion) and call `win.userData.clipActorToWindow(actor)` every frame (with `renderer.localClippingEnabled = true`) so ZERO skirt/legs/shoes leak below the sill (`WINDOW_ACTOR_LEAKED_LIMBS` hard fail!).
- **Complete Indoor Stairwells (`buildStairwellModule`):**
  - Never place a bare `buildStairs()` climbing into an empty dark back wall! Use `buildStairwellModule()` (dual handrails, matte wood default `withRunner: false`, elevated upper landing + balustrade, recessed `>= 1.32m` 2nd-floor wooden doorway, and warm upper stairwell wall sconce) so interior mid-wall regions pass `REGIONAL_CRUSHED_BLACK` (`minMidLuma >= 10.0`) and `DOOR_NARROW_WIDTH` (`>= 0.95m`).

## 14. 2.5D Engine v5 Forensic Architecture, Lighting, Overhead Illustration & Scene-State Continuity (`F-013`–`F-023`, `DP25-013`)
- **Emotion-Gated Blinks, 3/4 Walks, Deictic World-Vector IK & Max-2s Micro-Acting (`cutout_people_v2_ph.js`):**
  - NEVER allow joyful `^ ^` blink arcs in dark/sad/scared/shocked/angry beats (`getBlinkStyleForExpr()`, hard fail `HAPPY_BLINK_IN_DARK_MOOD`).
  - Use `pointVec = actor.userData.computeAimVectorToTarget(worldTarget, 'right')` + `lookY` for every upward/downward pointing or gazing beat (`MISDIRECTED_POINTING` enforces `dot >= 0.80` and bans pointing sideways at co-actors unless accusing!).
  - Pass `shotElapsedSec` to `setPose()` so poses held `> 1.85s` receive deterministic gaze/blink micro-acting variation, and NEVER use symmetrical `hold_face` goggles poses (auto-routed to `gasp_recoil`, hard fail `HAND_FACE_GOGGLES_POSE`).
- **Motivated Dark-Room Lighting & Head-Rim Contrast (`lighting_engine_25d.js`):**
  - Pitch-dark interiors (`darkRoom: true`) MUST cap global fill `<= 0.12` via `applyMotivatedDarkRoomLighting()` (`DARK_ROOM_UNMOTIVATED_LIGHT`), couple actor shading to active scene emitters via `updateActorMotivatedShading()`, and pass `sampleActorHeadRimContrast()` (`medianDelta >= 0.08`, `HEAD_BG_CONTRAST_LOW`).
  - Use `makePlywoodListonCeilingMat()` for authentic PH residential ceilings (never commercial 2×2 office drop-ceilings) and `makeSmoothMattePlasterMat()` for clean matte interior walls (zero wavy underwater caustic noise).
- **Overhead Illustration & Top-Down Bed Renderer (`illustration_renderer_25d.js`):**
  - All ceiling-POV drawings and sleeping-bed views MUST use `buildOverheadSketchSheet()` (strict opaque back-to-front Z-stack preventing pillow strokes over eyes, multi-stage `lodStage: 1..4` instead of single-image Ken Burns zooms, `perspective: 'TOP_DOWN_90'`, top-left safe-zone dates) and `buildTopDownSleepingBedOverlay()` (`ILLUSTRATION_PERSPECTIVE_MISMATCH`). Include aged character variants across `>= 4`-year story gaps!
- **Persistent Scene-Graph State Ledger & Virtual Camera (`scene_state_ledger_25d.js`, `camera_25d.js`):**
  - Drive cross-cut prop visibility (`removedAt`, `revealAt`, `equippedAt`, `onAt`) and room-uniqueness locks through `createSceneStateLedger()` (`PREMATURE_REVEAL_PROP`, `REHUNG_REMOVED_PROP`, `EARLY_EQUIPPED_PROP`, `CLONED_ROOM_LAYOUT`, `LOCATION_MISMATCH`). Use `buildEmptyWallNailMark()` when wall art is removed.
  - Enable `enforceCastContinuity: true` in `episode.json` so co-actors NEVER vanish on MCU cuts (`CO_ACTOR_VANISHED_SAME_SET`), and verify strict 5% inner actor margin on Frame 1 (`FRAME1_ACTOR_EDGE_CROP`, `|headX| <= 0.90`).
- **Ceiling Portals, Unified Flashlight Sockets & Grounded Props (`props_25d_kit.js`, `spatial_guard_25d.js`):**
  - Pair every open `buildCeilingHatch()` with `buildCeilingWithPortal()` (`HATCH_NO_CAVITY`) and verify climbing reach via `getTopReachWorldPos()` (`CLIMB_UNREACHABLE_PORTAL`).
  - Aim every `buildFlashlight()` via `userData.aimAt(worldTarget)` (`FLASHLIGHT_EMITTER_MISMATCH`, `alignmentDot >= 0.98`), lock two-handed props via `attachToActorTwoHands()` (`HELD_PROP_DETACHED`, `offset <= 0.24m`), and place stacked props via `placeOnTop()` (auto-registered `tolerance: 0.025m`).
- **Safe-Zone UI, Sentence-Safe Captions & Clean End Cards (`captions_25d.js`):**
  - Place top pills `>= 14% H` (`TOP_BADGE_DEADZONE`), keep diegetic dates inside `maxX <= 0.80, maxY <= 0.78` (`DIEGETIC_TEXT_DEADZONE`), render captions via `renderSafeCaptionChunk()` preserving `line_id` + hard sentence breaks (`CAPTION_SENTENCE_MERGE`), and strip all internal IDs (`H1 × E3`, `2.5D`) via `applyCleanEndCard()` (`END_CARD_INTERNAL_ID_LEAK`).
