# EP03 Part 2 (COMPLETE FINALE) — "Mga Daga sa Kisame" · Director Rationale & Zero-Defect Contract

> **Series Finale:** **Part 3 is scrapped.** Part 2 (`126.511s`, `47` shots, `6` sets) is now the complete series finale ending on a clean **`WAKAS`** card (**NO `"Abangan"`**, zero internal build codes).

## Failure-Ledger Acknowledgment
- **Current Total Recorded Failures (`FAILURE_LEDGER.md`):** **`25`** (`F-001`–`F-025`: `23` 2.5D + `2` Shared).
- **3 Most Relevant Past Failures & Concrete Preventions in This Finale:**
  1. **`F-013`/`F-014` (Unreachable Hatch / Unpunched Portal Ceiling):** `upstairs_hallway_bolt` and `child_bedroom_night` both build punched 4-panel ceilings via `buildSuburbanInterior({ portalCutout })` + `buildCeilingHatch()`, and `tatay` stands 2 rungs down on actual ladder steps of `buildStepLadder({ height: 1.98, rungs: 6 })` physically reaching the `3.38m` hatch trim.
  2. **`F-024` (Child Face Occlusion / Bed Clone / Dark Macro Bolt):** Lowered `kitchen_hero_counter` (`h=0.78`) keeps `kid_narrator`'s chin & mouth 100% clear (`S12–S13`); `sleepingLayer` hides whenever awake `kid_narrator` is present (`S05–S06`); `macroBolt` uses brushed-steel albedo + honey-oak board + front work-key (`S17`, `S21`).
  3. **`F-025` (Soot-Imprint Quilt Occlusion / Clipped Date Label / Bulb-Blocked Stain / `shocked` Auto-Blink):** Pre-push visual inspection caught all 4 flaws — fixed via `sceneSurround: 'dining_table'` + `hideQuilt` + `hidePillows` + dynamic `measureText()` date box + shifted `hatchReachOverlay` (`hx=0.55*cw`) in `illustration_renderer_25d.js`, `shocked`/`scared` auto-blink suppression in `cutout_people_v2_ph.js` & `runtime_25d.js`, and moving `diningCeilingStain` to `z=-1.55` past the hanging dining bulb (`z=-0.20`).
- **Explicit Confirmation:** Zero props, faces, foods, backgrounds, or motions are skipped as "minor." All 7 acting/visual/polish notes from the user's Finale brief are baked in.

## Asset Reuse & Promotion Plan
- **Reused Core/Theme Modules:**
  - `stage_25d.html?scene=ep03_kisame_pt2_scene` + `core/runtime_25d.js` (`createEpisodeRuntime25D`)
  - `themes/ph_suburban_home/architecture.js` (`buildSuburbanInterior`)
  - `ep03_kisame_cast.js` (`narrator`, `ate_bea`, `tatay` w/ `tiredEyes: true`, `kid_narrator`, `kid_bea`, `teen_narrator_2004`, `teen_bea_2004`)
  - `core/illustration_renderer_25d.js` (`buildOverheadSketchSheet` w/ `awake`, `hatchReachOverlay`, `blackDripSpot`, `sootBleedTint`, `sceneSurround: 'dining_table'`, `hideQuilt`, `hidePillows`) + `buildTopDownSleepingBedOverlay`
  - Existing `props_25d_kit.js`: `buildBed`, `buildBiscuitTin`, `buildCeilingFan`, `buildCeilingHatch`, `buildChair`, `buildEmptyWallNailMark`, `buildFramedPortrait`, `buildInsulationRoll`, `buildJalousieWindow`, `buildMetalSlideBolt`, `buildMovingBox`, `buildPaperStack`, `buildPowerDrill`, `buildRoastChickenPlatter`, `buildStairwellModule`, `buildSteamingMug`, `buildStepLadder`, `buildSwingDoor`, `buildTable`, `buildTornBreadBag`
- **Newly Promoted Core Features & Props (`41 -> 45` cross-theme props):**
  - `props_25d_kit.js`: `buildCurledPaperSheet()`, `buildSandwichPlate()`, `buildDarkDripDrop()`, `buildSpreadingCeilingStain()`
  - `cutout_people_v2_ph.js`: Opt-in `o.tiredEyes` (hollow under-eye shadows + suppressed cheek blush) + `shocked`/`scared` auto-blink suppression
  - `illustration_renderer_25d.js`: `awake` override, `hatchReachOverlay`, `blackDripSpot`, `sootBleedTint`, `sceneSurround: 'dining_table'`, `hidePillows`, `hideQuilt`/`quiltTopNorm`, dynamic `measureText()` date box

## Creative Twist — "Option 2: Soot-Ink Self-Imprint"
- The thick glossy black-brown drop hitting sketched Tatay (`S42a–b`) **is what made the drawings**: on impact it blooms into a wet soot-ink imprint (`S42c`, `finaleSootImprint`) of `narrator` & `ate_bea` staring straight **UP** in wide-eyed terror from behind the wooden dining table beneath the open hatch and 5 gaunt reaching fingers.

## Clean 2-Bed A24 Audio Architecture
- **Root Cause Fixed:** Previous 77s Pt 2 audio switched across 8 music moods and 5 ambiences with fantasy/game SFX (`rpg-spell-shadow-01`, `game-stealth-07`, `game-dungeon-03`).
- **New Mix (`126.511s`):** Strictly **2 cohesive music beds** (`somber_loss` → `horror_drone`), **2 ambiences** (`haunted_room`, `quiet_office`), **`18` sparse realistic foley cues**, `music_db_speech: -22.0`, `ambience_db: -26.5`.
- **Voiceover & Timings:** Real ElevenLabs John Henry recording (`2,041,113 B`, `48000 Hz`, `126.511s`, `306` words, `2.42 wps`, `47/47` exact 20ms RMS acoustic clause boundaries including the real `0.20s` sharp gasp at `105.46–105.66s`).

## Final Verification
- `qa_env_audit.py`: **PASS (`47/47 shots | errors=0 | warnings=0 | max_shot_dur=5.08s | avg=2.69s | 6 distinct sets | 12 unique actions`)**
- `validate_library.py --audit-episode`: **PASS (`0 errors, 0 warnings`)**
- `generate_catalog.py --check`: **PASS (fresh & in sync)**
- Visual sheets inspected clean: `finale_sheet_1_polish.jpg` & `finale_sheet_2_climax.jpg` (all 7 polish notes + soot self-imprint + blooming ceiling stain + `WAKAS` card).
