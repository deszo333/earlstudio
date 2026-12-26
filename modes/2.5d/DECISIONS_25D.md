# Earl Studio (2.5D Mode) — Decision & Iteration Log

Every 2.5D mode decision point is logged here (`DP25-XXX`) and mirrored in the repository root [`DECISIONS.md`](../../DECISIONS.md).

---

## DP25-001 — Scaffold Isolated 2.5D Mode & HITL People/Environment Design Selection (`DP-036`)
- **Date:** `2026-12-26 04:25 UTC`
- **Prompt Category:** Architecture / Mode Isolation / Style HITL
- **Improvement Category:** Feature / Governance / Visual Exploration
- **User Expressed:** Shared 3 `@jaonimations` (*STORYAHE*) screenshots confirming true **2.5D (expressive 2D paper-cutout characters standing inside real 3D worlds with foreground occlusion & ground shadows)** is the desired direction; asked to read all original MDs & decision points, replicate every studio standard and replicability lock inside an isolated 2.5D mode, and present **People Design** and **Environment Design** choices for Human-in-the-Loop (HITL) selection before locking.
- **Agent Actions:**
  - Updated `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md` with an explicit **3D vs 2.5D Mode Router** so future agents strictly read ONLY the mode requested.
  - Created complete isolated `modes/2.5d/` governance & replicability suite (`AGENT_RULES.md`, `HANDOVER.md`, `DECISIONS_25D.md`, `assets/registry.json`, `design-system/{HITL_DESIGN_REVIEW_PROTOCOL.md,STYLE_BIBLE.md,tokens.json,PRE_FLIGHT_ZERO_DEFECT_MEMORY.md,ORCHESTRATOR_QA_PROTOCOL.md,ONE_SHOT_EPISODE_BLUEPRINT.md}`).
  - Built 3 articulated 2.5D People candidates (`P1_storyahe_bold`, `P2_chibi_anime_cel`, `P3_webtoon_drama` in `cutout_people_candidates.js` — cached 1024px canvas, articulated waving/pointing arms, live blink/mouth/gaze, zero pink tongues, alpha-tested silhouette cast shadows) and 3 Environment candidates (`E1_toon_inked_3d`, `E2_storybook_pbr_3d`, `E3_cinematic_mood_25d` in `env_25d_candidates.js` — Outdoor Barrio Road, Indoor Dining Table w/ Foreground Chair Occlusion, and Front Gate Doorway w/ Warm Bulb).
  - Rendered and visually inspected all 4 HITL review sheets via `modes/2.5d/engine/render_hitl_25d.py`.
- **Gate Status:** **`in_review`** — awaiting user confirmation (`LOCK` or hybrid tweak) for People Design + Environment Design.

## DP25-002 — Lock `E3_cinematic_mood_25d` Environment + Expand HITL v2 to 5 Authentic PH People Styles (`DP-037`)
- **Date:** `2026-12-26 04:46 UTC`
- **Prompt Category:** Style HITL Lock / Cultural Authenticity / Character Design
- **Improvement Category:** Feature / Governance / Visual Exploration
- **User Expressed:** Selected **`E3`** (`E3_cinematic_mood_25d`) for the 2.5D Environment Design; undecided on People Design and requested **more authentic Filipino (PH) facial/hair/outfit features** plus **more comparison renders** (including live inside `E3`) before locking.
- **Agent Actions:**
  - Locked `active_environment_style: "E3_cinematic_mood_25d"` (`environment_status: "locked"`, `E1`/`E2` marked `rejected_by_user`) and added `ph_character_mandate` + 5 `people_candidates_v2_ph` across `tokens.json`, `registry.json`, `STYLE_BIBLE.md`, and `HANDOVER.md`.
  - Built `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` implementing 5 distinct authentic PH 2.5D cutout styles (`P1_storyahe_ph`, `P2_pinoy_chibi_cel`, `P3_komiks_drama`, `P4_soft_storybook_ph`, `P5_bold_graphic_ph`) across 4 PH family cast presets (`ate`, `kuya`, `nanay`, `bata`) with warm kayumanggi skin tones, dark brown eyes, soft rounded Pinoy noses, authentic PH hairstyles (messy *pusod*, barbers part, *nanay* bun w/ silver streaks, *bata* bangs), everyday PH outfits (*pambahay* tee, floral *daster*, hoodie, *sando*, *tsinelas*), zero pink tongues, and alpha-tested silhouette cast shadows.
  - Updated `modes/2.5d/engine/web/hitl_25d_showcase.js` (`window.renderPHCard` with per-style `faceYMap` + `window.renderPHInE3`) and built `modes/2.5d/engine/render_hitl_25d_v2.py`.
  - Rendered and visually verified all 4 HITL v2 comparison sheets (`hitl_25d_v2_people_5way.jpg`, `hitl_25d_v2_people_in_e3.jpg`, `hitl_25d_v2_ph_cast_range.jpg`, `hitl_25d_v2_closeup_emotions.jpg`), catching and fixing a Canvas2D path-stroke bug (`ctx.restore()` does not restore the active path — fixed by re-tracing `traceHeadPath()` / `traceTorsoPath()` before `ctx.stroke()`) and close-up vertical face framing per style.
- **Verification / Gate:** `node --check`, `py_compile`, and JSON checks passed; all 4 HITL v2 sheets rendered (`errors=0`) and visually verified clean. **Environment Gate:** **`LOCKED (`E3`)`**. **People Gate:** **`in_review`** — awaiting user confirmation (`LOCK P#` or hybrid mix).

## DP25-003 — `P1 × P4` Hybrid PH Cutout Candidates (`H1` / `H2` / `H3`) + 5-Character PH Family Distinction (`HITL v3`)
- **Date:** `2026-12-26 04:58 UTC`
- **Prompt Category:** Style HITL Iteration / Hybrid Character Design
- **Improvement Category:** Character Design / Expressiveness / Cultural Distinction
- **User Expressed:** *"I cant decide i like p1 style but the expressions/features and distinction of each character is p4."*
- **Agent Actions:**
  - Upgraded `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` with 3 custom `P1 × P4` hybrids (`H1_p1p4_bold`, `H2_p1p4_dualweight`, `H3_p1p4_cinematic_rim`) combining `P1`'s bold `14px` espresso silhouette & compact *STORYAHE* proportions with `P4`'s warm radial kayumanggi shading, emotion-reactive eyelids + teardrops (`happy`, `hopeful`, `worried`, `heartbroken`, `angry`, `shocked`), soft rounded Pinoy nose, terracotta lips, and curved organic cheek shading.
  - Expanded `PH_ROLES` to 5 distinct Filipino family archetypes (`ate`, `kuya`, `nanay`, `tatay`, `bata`) with distinct jaw shapes (`soft_oval`, `square_jaw`, `warm_round`, `chubby`), shoulder breadths, subtle feminine lashes, gold/pearl stud earrings, Nanay's wire-rim reading glasses & smile lines, and Tatay's mustache & silver temple hair.
  - Built `modes/2.5d/engine/render_hitl_25d_v3.py`, rendered & visually inspected all 4 HITL v3 comparison sheets (upgraded hard vertical cheek shadow rects to smooth curved crescents after first self-QA check; re-verified `errors=0`).
- **Gate Status:** **Environment:** **`LOCKED (`E3`)`**. **People:** **`in_review`** (`earl_studio_25d_hitl_review_v3.md`) — awaiting **`LOCK H1` / `LOCK H2` / `LOCK H3`**.

## DP25-004 — FULL 2.5D STYLE LOCK: `H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment (`DP-038`)
- **Date:** `2026-12-26 05:02 UTC`
- **Prompt Category:** Style HITL Lock (Final Approval)
- **Improvement Category:** Governance / Production Lock / Replicability
- **User Expressed:** Confirmed **`H1`** (`H1_p1p4_bold` — bold `P1` espresso silhouette & iconic compact proportions paired with `P4`'s rich PH facial features, emotion-reactive eyelids/tears, and unmistakable 5-character PH distinction) to pair with previously locked **`E3`** (`E3_cinematic_mood_25d`).
- **Agent Actions:**
  - Created canonical locked production wrappers `modes/2.5d/engine/web/core/cutout_people_locked.js` (`buildLocked25DPerson` → `H1_p1p4_bold`) and `modes/2.5d/engine/web/core/env_25d_locked.js` (`buildLocked25DEnvironment` → `E3_cinematic_mood_25d`).
  - Froze `modes/2.5d/design-system/tokens.json`, `modes/2.5d/assets/registry.json`, `modes/2.5d/design-system/STYLE_BIBLE.md`, and `modes/2.5d/HANDOVER.md` to **`style_status: "locked"`** (archiving all unselected candidates).
  - Mirrored lock in root `DECISIONS.md` (`DP-038`).
- **Gate Status:** **`LOCKED`** — 2.5D Mode is now cleared for full episode production (`H1_p1p4_bold` + `E3_cinematic_mood_25d`).

## DP25-005 — EP01 "My Twin" limit test
New costumes/poses/monster_split in locked cutout builder, 9 E3 sets, 82 shots, ElevenLabs John Henry VO, cue_map additions. Stills errors=0; env/audio QA + visual inspection pending.

## DP25-006 — EP02 Part 1 "Si Mang Brian" (`2026-12-26`)
- **Built:** `modes/2.5d/stories/ep02-mang-brian/pt1` (`44.196s`, 14 shots, 5 E3 sets, 5 locked `H1_p1p4_bold` PH actors, real locked cutout family portraits via new `drawLocked25DPortrait()` helper in `cutout_people_locked.js` / `paintPHCutout()` export in `cutout_people_v2_ph.js`, 10 sparse CC0 SFX cues at `0.23/s`).
- **Accountability & QA:** Pre-build `DIRECTOR_RATIONALE.md` included full Proof of Read (`FAILURE_LEDGER.md` count `5`), complete prop inventory, and 14-shot rationalization. Role 2 Independent QA (`qa_scorecard.json`) caught 3 real bugs (`QA-001` `bata_bangs` female pigtails on male boy, `QA-002` orphan water droplets in `S04`, `QA-003` curtain/mullion z-fighting) plus earlier framing/crop fixes. All fixed, logged honestly as **`F-006`** & **`F-007`** in `FAILURE_LEDGER.md` (`5 -> 7`) + §9 in `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`.
- **Verification:** `build_episode.py --stills-only` (`errors=0`), `qa_env_audit.py` (**PASS 14/14, 0 errors, 0 warnings**), `qa_audio_audit.py` (**PASS, -14.96 LUFS, -1.20 dBTP, 0 mismatches**), visual inspection of `contact_sheet.jpg` + `verify_S14.png` (**Grade A**). Queued in `production/manifest.json` (`ep02-mang-brian-pt1-25d-v1`).

## DP25-007 — 2.5D Engine v2 Deep-Upgrade Sprint (`DP-041`, `2026-12-26`)
- **Goal:** Studio-wide reusable 2.5D upgrades fixing `F-008` permanently while keeping locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` visual style and isolating `3D r6_v4` / `assets/subtitles/styles.json` untouched.
- **Upgrades (branch `upgrade/25d-engine-v2`):**
  1. **`1027c59` Character Rig (`cutout_people_v2_ph.js`, `cutout_people_locked.js`):** Articulated `H1` hands (`relaxed`/`open`/`point`/`wave`/`grip`/`fist`/`cover_face`), proportional 2-seg elbow/knee IK (fixed Y-down perp sign & span ratio after visual review), new poses (`sit`/`lean`/`peek`/`hold_prop`/`hand_off`/`pickup`), deterministic secondary motion (breathing, hair/dress sway, full-face `lookX` parallax, `poseFrom`/`poseBlend`, `exprFrom`/`exprBlend`), `PH_HAIR_CATALOG` (12 gender-validated styles + 6 new PH cuts + 3 outfits), and `getHandWorldPos()` / `getActorDimensions()`.
  2. **`a35b9de` Spatial Guard & Anti-Stub QA (`spatial_guard_25d.js`, `engine/qa_env_audit.py`, `engine/build_episode.py`):** Real slab-vs-`Box3` collision, Z-clearance `>= 0.25m`, `attachToActorHand()`, `placeOnTop()`, `resolveActorCollisions()`, `checkHairGenderSanity()`, exact `SphereGeometry` grounding; hard anti-stub QA gates (`STUB_SPATIAL_GUARD`, `NO_REGISTERED_SOLIDS`, `HAIR_GENDER_MISMATCH`, `PLACEHOLDER_PORTRAIT_PROP`); `QA-007` explicit `start`/`end` shot-window sampling fix.
  3. **`aa9926f` Reusable Kit (`env_25d_helpers.js`, `props_25d_kit.js`, `camera_25d.js`):** Guaranteed `makeCanvasPBR`, subtle matte PH asphalt (`makeSubtleAsphaltMat`), `SKY_PRESETS`, `buildPracticalBulb`, `buildWindowLightShaft`, `buildFramedPortrait`, `buildDetailedWindow` (curtain z-gap), `buildSwingDoor`, `buildTable` (apron + `surfaceY`), `buildChair`, `buildFence` (`sightlineSafe <= 1.40m`), `buildWateringCan` (drops parented inside), `buildSteamingMug`, `buildWrappedGift`, `buildMovingBox`, `buildMailbox`, `buildReadableProp`, and 9:16 portrait frustum solver (`frameActorsSafe`, `checkHeadClearance`, `applyCameraMotion`).
  4. **`b1a0e07` EP02 Pt 1 Proving Ground:** Real solids on all 5 sets, `waterGrp` locked to Brian's hand (`S03`), subtle asphalt (`S04`), table apron/shelf (`S05`), Dad clear of kitchen counter (`S10`). Verified: `qa_env_audit.py` **PASS 14/14, 0 errors, 0 warnings** + live collision-injection caught (`kitchen_counter` overlap depth `0.06m`) + BEFORE/AFTER visual inspection.
  5. **`a378742` Regression Suite (`modes/2.5d/stories/stress-test-25d/`):** 6-shot suite exercising all new APIs; `qa_env_audit.py` **PASS 6/6, 0 errors, 0 warnings** + 6/6 adversarial negative gate tests + visual contact sheet inspection.

## DP25-008 — EP02 Part 2 "Ang Nawawalang Kurtina" Built on Engine v2 & Queued (`2026-12-26`)
- **Built:** `modes/2.5d/stories/ep02-mang-brian/pt2` (`76.816s`, 22 shots, 5 E3 sets, shared `ep02_mang_brian_cast.js`, 13 sparse CC0 SFX cues at `0.17/s`).
- **Full Engine v2 Reuse:** `createSpatialGuard25D()` (14 registered solids, `solidGuardActive: true`), `attachToActorHand()` for Mang Brian's readable letter (`S21`–`S22`), `buildFramedPortrait()` (`drawLocked25DPortrait`), `buildDetailedWindow()` + `buildMissingCurtainWindow()` (curtain z-gap `0.028m`), `buildFence({sightlineSafe:true})`, `buildSwingDoor()` shutting in `S08`, `makeSubtleAsphaltMat()`, `buildPracticalBulb()`, `applyE3LightingPreset()`, `applyCameraMotion()`, `checkHeadClearance()`.
- **Verification & Accountability:** `qa_env_audit.py` (**PASS 22/22, 0 errors, 0 warnings**), `qa_audio_audit.py` (**PASS, -14.15 LUFS, -1.20 dBTP, LRA 3.60, 0 mismatches**), Role 2 QA (`qa_scorecard.json`, **Grade A-**, zero blocking defects). Initial Submission #1 spacing/walk-speed polish logged honestly as **`F-009`** in `FAILURE_LEDGER.md` (`8 -> 9`). Queued in `production/manifest.json` (`ep02-mang-brian-pt2-25d-v1`).

## DP25-009 — 2.5D Engine v3 "Theme Packs + Elevation/Doorway Physics + Next-Gen Motion" (`DP-043`, `2026-12-26`)
- **Goal:** Eliminate all EP02 Pt 2 Colab visual defects (`F-010`) permanently via studio-wide reusable v3 systems while preserving locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` style, parallel-render determinism (zero mutable frame state), and strict `3D r6_v4` / `styles.json` isolation.
- **Upgrades (branch `upgrade/25d-engine-v3`):**
  1. **`165feb5` Elevation, Doorway Physics & Hard QA Gates (`spatial_guard_25d.js`, `props_25d_kit.js`, `engine/qa_env_audit.py`):** Normalized `{set/setName, margin/shrink}`, added `registerWalkableSurface()`, deterministic `smoothstep` `snapActorToSupport()` / `snapPropToSupport()`, `buildSwingDoor({withRecess:true, swingOut:true})` with dark interior vestibule, `registerDoor()` + hardware `THREE.Plane` aperture-clipped `applyDoorwayExit()`, and QA gates `ACTOR_SUNKEN`, `DOOR_NO_RECESS`, camera-space `ACTOR_OCCLUDING_WALKER`, and `CRUSHED_BLACK_FRAME` / `LOW_CONTRAST_WASH`.
  2. **`c6c7593` Next-Gen Motion (`cutout_people_v2_ph.js`, `cutout_people_locked.js`):** Pure-`t` displacement-coupled `computeWalkState()`, directional 3/4 walks with foreground arm layering & depth-shaded receding limbs, 12 new acting poses (`walk_carry`, `walk_sneak`, `door_knock`, `door_open`, `sit_typing`, `sit_sad`, `head_turn_look`, `shrug`, `beckon`, `handshake`, `tremble_fear`, `peek_corner`), subtle eye micro-saccades, and `getFootWorldPos()`. Verified visually via 12-panel rendered gallery.
  3. **`eab5227` E3 Lighting & Atmosphere (`env_25d_helpers.js`):** Calibrated dusk/night sky-bounce fill (`__e3BounceLight`), `buildLightPoolDecal()`, `buildDriftingClouds()`, `buildRainStreaks()`, `applyEndCardScrim()`, and `computeCanvasLuminanceStats()`.
  4. **`42494cf` DRY Parametric Theme Packs (`modes/2.5d/themes/`, `engine/validate_themes.py`):** Shared `_schema/theme_engine.js` + `theme_loader.js`, gold-standard `ph_suburban_home` & `ph_barrio_dusk` packs (verified CC0 `audio_map.json`), 1-page `README.md`, and `validate_themes.py` (**PASS: 2 theme packs, 0 errors**).
  5. **`0be3cd9` EP02 Pt 2 Proving Ground & Expanded 9-Shot `stress-test-25d`:** Rebuilt `brian_porch` on `ph_suburban_home`, snapped actors/props onto porch, staged unobstructed `S08` doorway exit, fixed `QA-PT2-002/003/004`, expanded `stress-test-25d` to 9 shots covering both themes + rain + step-up + doorway exit + all new poses.
- **Verification:** `validate_themes.py` **PASS**, `qa_env_audit.py` **PASS** on `ep02-mang-brian/pt2` (`22/22, 0 err, 0 warn`), `ep02-mang-brian/pt1` (`14/14, 0 err, 0 warn`), and `stress-test-25d` (`9/9, 0 err, 0 warn`); **8/8 adversarial negative tests passed** (catching a real `luminanceCheck.checked` bug during testing!); before/after visual comparison sheets inspected clean. Logged `F-010` (`9 -> 10`).
