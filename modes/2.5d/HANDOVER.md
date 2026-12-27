# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-27` (**EP03 Part 2 COMPLETE FINALE — Horror Craft Overhaul (`DP25-017`, `F-026`)** — Full rebuild after honest `D`-grade review: Part 1 canon Tatay + new `expr: 'suspicious'` (`S12–S34`), unmistakable ash-pale human-like horror hand in pure first-person ceiling POV (zero floating hatch box, zero claw-machine prongs), smooth deterministic creeping soot-ink droplet bloom (`buildAnimatedSootRevealSheet`), calm A24 dread stillness (no frantic jitter), hero-detail kitchen props (`litsong manok`, `TASTY` loaf bag, hollow `BISKWIT` tin, layered sandwich), 4 distinct escalating ending beats (`S44–S47`), and **full-animation hard cut to pitch black (`cutToBlackAtU`, ZERO text ending)**)
> **Current Gate:** **`EP03 PART 2 COMPLETE FINALE READY FOR COLAB 24FPS RENDER (production/manifest.json -> ep03-ang-mantsa-sa-kisame-pt2-finale-25d-v2)`**
> **Turn-1 Resource Map:** **[`modes/2.5d/RESOURCE_CATALOG.md`](./RESOURCE_CATALOG.md)** (`catalog.json` + `engine/query_catalog.py`)
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People + `drawLocked25DPortrait`) + **`E3_cinematic_mood_25d`** (Environment)
> **Live Failure Ledger Count:** **`26`** (`FAILURE_LEDGER.md` — `F-001`–`F-026`)

## Reusable 2.5D Engine v5 Core Modules & Self-Growing Library
| Module / Tool | Purpose |
| :--- | :--- |
| `RESOURCE_CATALOG.md` + `assets/catalog.json` | Auto-generated compact Turn-1 index (`82 lines`) + machine-readable JSON catalog (`engine/generate_catalog.py`, `engine/query_catalog.py`) |
| `stage_25d.html?scene=<mod>` + `stage_25d.css` + `core/runtime_25d.js` **(NEW v5.1)** | Shared HTML shell (`14.7%` safe-zone `#part-pill`, locked `earl_bold_gold_pop`, `#final-card`, post-FX) + `createEpisodeRuntime25D()` harness so EVERY future episode (EP04+) inherits all 21 Engine v5 forensic QA gates, motivated dark-room lighting, deictic IK, safe captions & head-rim sampling with zero copy-paste |
| `core/lighting_engine_25d.js` **(NEW v5)** | `applyMotivatedDarkRoomLighting()` (`darkRoom` fill cap `<=0.12`, now auto-enforced inside `applyE3LightingPreset()`), inverse-square `updateActorMotivatedShading()`, pixel-level `sampleActorHeadRimContrast()`, `makeSmoothMattePlasterMat()`, `makePlywoodListonCeilingMat()`, `makeContactAOShadow()` |
| `core/illustration_renderer_25d.js` **(NEW v5)** | `buildOverheadSketchSheet()` (strict opaque back-to-front Z-stack, 4 progressive LODs `1..4`, `perspective: 'TOP_DOWN_90'`, top-left safe-zone dates) & `buildTopDownSleepingBedOverlay()` |
| `core/scene_state_ledger_25d.js` **(NEW v5)** | Deterministic `createSceneStateLedger()` tracking `isPropMountedAt`, `isPropRevealedAt`, `isPropEquippedAt`, `isEmitterOnAt`, `validateLocationUniqueness()`, and `auditFrameState()` |
| `core/captions_25d.js` **(NEW v5)** | `SAFE_ZONE_9_16`, sentence-boundary-safe `buildSafeCaptionChunks()` / `renderSafeCaptionChunk()`, `sanitizeViewerText()`, and internal-ID-stripped `applyCleanEndCard()` |
| `core/{cutout_people_*, spatial_guard_25d, env_25d_helpers, props_25d_kit, camera_25d}.js` | `34` cross-theme props (`PROPS_USAGE.md`, incl. `buildFloorEntryHatch`, `buildPitchedAtticTrusses`, `buildCeilingCrackPovFrame`, `buildCeilingWithPortal`, `buildForSaleSign`, `buildEmptyWallNailMark`, unified-socket `buildFlashlight`, organic fBm `buildCeilingHatch`, grounded `buildSteamingMug`), tightened `<= 0.14m` / `<= 0.09m` palm-to-prop Box3 socket gate, and `21` hard Engine v5 QA gates |
| `assets/characters/{characters.json, character_presets.js, USAGE.md}` | `14` verified, gender-validated `H1_p1p4_bold` PH archetypes (`buildCharacterPreset(id, overrides)`) + `12` hairstyles, `13` outfits, `35` poses, `7` hand shapes |
| `library/{staging_recipes.json, USAGE.md}` + `STUDIO_METRICS.json` | `6` Grade-A frustum-safe camera/blocking/audio recipes + compounding self-learning studio telemetry & auto-escalation rules |
| `themes/{_schema, _template, ph_suburban_home, ph_barrio_dusk}` | DRY parametric Theme Pack system (exteriors + `buildInteriorRoomShell` / `buildSuburbanInterior` / `buildBarrioInterior`), per-theme `USAGE.md`, `_template/`, and `engine/scaffold_asset.py` CLI |
| `engine/validate_library.py` & `tests/test_engine_v5_qa_gates.py` | Enforces `USAGE.md`, ES import/export resolution, `PH_HAIR_CATALOG` gender match, `characters.json`↔JS sync, CC0 audio disk checks, `CATALOG_STALE`, `--audit-episode` trapped-builder checks, AND automatically runs all `22` permanent adversarial Engine v5 QA gate tests! |

## Active 2.5D Episodes & Suites
| Episode / Part | Status | Duration / Shots | Verification |
| :--- | :---: | :---: | :--- |
| `ep01-my-twin` | `rendered_limit_test` | `292.5s` / 82 shots | Limit test rendered on Colab (`228.94 MB`); lessons captured in `F-001`–`F-005` |
| `ep02-mang-brian/pt1` | **`upgraded_v2_pass`** | `44.196s` / 14 shots (5 sets) | **PASS** `qa_env_audit` (`14/14, errors=0, warnings=0, solidGuardActive=true`), regression re-verified on v3 |
| `ep02-mang-brian/pt2` | **`regression_v5_pass`** | `76.816s` / 22 shots (5 sets) | **PASS** `qa_env_audit` (`22/22, 0 err, 0 warn` on Engine v5 — tightened hand socket + fixed `buildSteamingMug()` grounding!) |
| `ep02-mang-brian/pt3` | **`regression_v5_pass`** | `77.146s` / 24 shots (5 sets) | **PASS** `qa_env_audit` (`24/24, 0 err, 0 warn` on Engine v5 — tightened hand socket!), `qa_audio_audit` (`12/12` CC0 SFX, `license_ok=True`) |
| `ep03-ang-mantsa-sa-kisame/pt1` | **`v51_no_abangan_pass`** | `82.266s` / 29 shots (6 sets) | **PASS** `qa_env_audit` (`29/29, 0 err, 1 warn`), straight stop (NO `"Abangan"` card), `"Peb. 2005"` date margin fixed |
| `ep03-ang-mantsa-sa-kisame/pt2` | **`finale_v51_pass`** | `126.511s` / 47 shots (6 sets) | **PASS** `qa_env_audit` (`47/47, 0 err, 0 warn`), `validate_library` (`0 err`), **Part 3 scrapped**, soot self-imprint + clean 2-bed A24 audio + `WAKAS` card, `F-024`/`F-025` fixed & visually verified |
| `stress-test-25d` | **`regression_v5_pass`** | `28.5s` / 9 shots (7 sets) | **PASS** `qa_env_audit` (`9/9, errors=0, warnings=0` on Engine v5), both Theme Packs + elevation + doorway exit verified |

## Next Step
- Render **EP03 Part 2 (Complete Finale): Mga Daga sa Kisame** on Colab (`production/manifest.json` -> `ep03-ang-mantsa-sa-kisame-pt2-finale-25d-v1`). **Part 3 is scrapped.**
- Studio library now holds **`45` promoted cross-theme props**, **`5` dedicated Engine v5 core subsystems (incl. shared `runtime_25d.js` + `stage_25d.html`)**, **`14` character presets**, **`2` Theme Packs**, **`6` staging recipes**, **`22` permanent adversarial QA gate tests**, **`19/19` unique CC0 music tracks (`492` Kaino indexed!)**, and **`80` wired CC0 SFX (`1,397` Kaino indexed)**.
