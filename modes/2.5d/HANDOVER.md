# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26` (`DP25-009` / `DP-043` — **2.5D Engine v3** Theme Packs + Elevation/Doorway Physics + Next-Gen Motion)
> **Current Gate:** **`2.5D ENGINE v3 VERIFIED & ACTIVE — EP02 PT 2 UPGRADED (22/22 PASS) + STRESS SUITE (9/9 PASS) + 2 THEME PACKS VALIDATED`**
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People + `drawLocked25DPortrait`) + **`E3_cinematic_mood_25d`** (Environment)
> **Live Failure Ledger Count:** **`10`** (`FAILURE_LEDGER.md` — `F-001`–`F-010`)

## Reusable 2.5D Engine v3 Core Modules (`modes/2.5d/engine/web/core/` & `modes/2.5d/themes/`)
| Module | Purpose |
| :--- | :--- |
| `cutout_people_locked.js` / `cutout_people_v2_ph.js` | `H1_p1p4_bold` + articulated hands, proportional 2-seg IK, deterministic `computeWalkState()` (anti-foot-sliding + 3/4 directional walk w/ foreground arm layering & depth-shaded back limbs), 12 new v3 poses (`walk_carry`, `walk_sneak`, `door_knock`, `door_open`, `sit_typing`, `sit_sad`, `head_turn_look`, `shrug`, `beckon`, `handshake`, `tremble_fear`, `peek_corner`), `PH_HAIR_CATALOG` (12 gender-validated styles), `getHandWorldPos()`, `getFootWorldPos()` |
| `spatial_guard_25d.js` | Real 2.5D slab-vs-`Box3` collision, Z-clearance `>= 0.25m`, `registerWalkableSurface()`, deterministic smoothstep `snapActorToSupport()` / `snapPropToSupport()`, `registerDoor()` + aperture-clipped `applyDoorwayExit()`, `attachToActorHand()`, `placeOnTop()`, `resolveActorCollisions()`, `checkHairGenderSanity()`, hard QA checks (`ACTOR_SUNKEN`, `DOOR_NO_RECESS`, camera-space `ACTOR_OCCLUDING_WALKER`, anti-stub `solidGuardActive: true`) |
| `env_25d_helpers.js` | `makeCanvasPBR`, `makeSubtleAsphaltMat`, calibrated `SKY_PRESETS` w/ automatic sky-bounce fill (`__e3BounceLight`), `buildSkyBackdrop`, `applyE3LightingPreset`, `buildPracticalBulb`, `buildLightPoolDecal`, `buildDriftingClouds`, `buildRainStreaks`, `buildWindowLightShaft`, `applyEndCardScrim`, `computeCanvasLuminanceStats`, `setup25DSet` |
| `props_25d_kit.js` | `buildFramedPortrait`, `buildDetailedWindow` (curtain z-gap), `buildSwingDoor` (`withRecess: true`, `swingOut: true`, dark interior vestibule), `buildTable`, `buildChair`, `buildFence` (`<= 1.40m`), `buildWateringCan`, `buildSteamingMug`, `buildWrappedGift`, `buildMovingBox`, `buildMailbox`, `buildReadableProp` |
| `camera_25d.js` | `frameActorsSafe`, `checkHeadClearance`, `applyCameraMotion` (`maxYaw <= 28deg`, impact punch `<= 0.35s`) |
| `modes/2.5d/themes/` + `engine/validate_themes.py` | DRY parametric Theme Pack system (`_schema/theme_engine.js`, `_schema/theme_loader.js`, `ph_suburban_home`, `ph_barrio_dusk`, `README.md`) + automated schema/JS/CC0-audio validator (`validate_themes.py`) |

## Active 2.5D Episodes & Suites
| Episode / Part | Status | Duration / Shots | Verification |
| :--- | :---: | :---: | :--- |
| `ep01-my-twin` | `rendered_limit_test` | `292.5s` / 82 shots | Limit test rendered on Colab (`228.94 MB`); lessons captured in `F-001`–`F-005` |
| `ep02-mang-brian/pt1` | **`upgraded_v2_pass`** | `44.196s` / 14 shots (5 sets) | **PASS** `qa_env_audit` (`14/14, errors=0, warnings=0, solidGuardActive=true`), regression re-verified on v3 |
| `ep02-mang-brian/pt2` | **`upgraded_v3_pass`** | `76.816s` / 22 shots (5 sets) | **PASS** `qa_env_audit` (`22/22, 0 err, 0 warn`), `F-010` + `QA-PT2-002/003/004` fixed on `ph_suburban_home` + before/after visual verification |
| `stress-test-25d` | **`regression_v3_pass`** | `28.5s` / 9 shots (7 sets) | **PASS** `qa_env_audit` (`9/9, errors=0, warnings=0`), both Theme Packs + elevation + doorway exit + 8/8 adversarial negative gates verified |

## Next Step
- Re-render upgraded **EP02 Part 2** via `colab/runner.ipynb` (`production/manifest.json` -> `ep02-mang-brian-pt2-25d-v1`) to see the v3 Theme Pack + flush porch + doorway exit upgrades in 24fps MP4.
- Build **Part 3: Maling Anak** directly on the **v3 Theme Pack** system (`ph_suburban_home` / `ph_barrio_dusk`) once voiceover MP3 arrives!
