# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26` (`DP25-007` / `DP-041` — 2.5D Engine v2 Deep-Upgrade Sprint)
> **Current Gate:** **`2.5D ENGINE v2 VERIFIED & ACTIVE — EP02 PT 1 UPGRADED (14/14 PASS) + STRESS SUITE (6/6 PASS)`**
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People + `drawLocked25DPortrait`) + **`E3_cinematic_mood_25d`** (Environment)
> **Live Failure Ledger Count:** **`8`** (`FAILURE_LEDGER.md` — `F-001`–`F-008`, with `F-008` permanent prevention implemented & adversarial-tested!)

## Reusable 2.5D Engine v2 Core Modules (`modes/2.5d/engine/web/core/`)
| Module | Purpose |
| :--- | :--- |
| `cutout_people_locked.js` / `cutout_people_v2_ph.js` | `H1_p1p4_bold` + articulated hands (`relaxed`/`open`/`point`/`wave`/`grip`/`fist`/`cover_face`), proportional 2-seg IK (`sit`/`lean`/`peek`/`hold_prop`/`hand_off`/`pickup`), secondary motion, `PH_HAIR_CATALOG` (12 gender-validated styles), `getHandWorldPos()` |
| `spatial_guard_25d.js` | Real 2.5D slab-vs-`Box3` collision, Z-clearance `>= 0.25m`, `attachToActorHand()`, `placeOnTop()`, `resolveActorCollisions()`, `checkHairGenderSanity()`, `SphereGeometry` grounding, anti-stub `solidGuardActive: true` |
| `env_25d_helpers.js` | `makeCanvasPBR`, `makeSubtleAsphaltMat`, `SKY_PRESETS`, `buildSkyBackdrop`, `applyE3LightingPreset`, `buildPracticalBulb`, `buildWindowLightShaft`, `setup25DSet` |
| `props_25d_kit.js` | `buildFramedPortrait`, `buildDetailedWindow` (curtain z-gap), `buildSwingDoor`, `buildTable` (apron + `surfaceY`), `buildChair`, `buildFence` (`sightlineSafe <= 1.40m`), `buildWateringCan`, `buildSteamingMug`, `buildWrappedGift`, `buildMovingBox`, `buildMailbox`, `buildReadableProp` |
| `camera_25d.js` | `frameActorsSafe`, `checkHeadClearance`, `applyCameraMotion` (`maxYaw <= 28deg`, impact punch `<= 0.35s`) |

## Active 2.5D Episodes & Suites
| Episode / Part | Status | Duration / Shots | Verification |
| :--- | :---: | :---: | :--- |
| `ep01-my-twin` | `rendered_limit_test` | `292.5s` / 82 shots | Limit test rendered on Colab (`228.94 MB`); lessons captured in `F-001`–`F-005` |
| `ep02-mang-brian/pt1` | **`upgraded_v2_pass`** | `44.196s` / 14 shots (5 sets) | **PASS** `qa_env_audit` (`14/14, errors=0, warnings=0, solidGuardActive=true`), F-008 fixes + adversarial collision-injection test verified |
| `stress-test-25d` | **`regression_pass`** | `18.0s` / 6 shots (5 sets) | **PASS** `qa_env_audit` (`6/6, errors=0, warnings=0`), 6/6 adversarial negative gates verified |

## Next Step
- Run Colab 24fps MP4 render for upgraded `ep02-mang-brian/pt1` (`production/manifest.json`) when ready.
- Build **Part 2: Ang Nawawalang Kurtina** reusing `spatial_guard_25d.js`, `props_25d_kit.js`, `env_25d_helpers.js`, `camera_25d.js`, and `ep02_mang_brian_cast.js`!
