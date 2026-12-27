# EP03 Part 2 — "Mga Daga sa Kisame" · Director Rationale & Zero-Defect Contract

## Failure-Ledger Acknowledgment
- **Current Total Recorded Failures (`FAILURE_LEDGER.md`):** **`23`** (`F-001`–`F-023`: `21` 2.5D + `2` Shared).
- **3 Most Relevant Past Failures & Concrete Preventions in This Part:**
  1. **`F-013`/`F-014` (Unreachable Hatch / Unpunched Portal Ceiling):** `upstairs_hallway_bolt` and `child_bedroom_night` both build punched 4-panel ceilings via `buildSuburbanInterior({ portalCutout })` + `buildCeilingHatch()`, and `tatay` stands at `y=1.18..1.20` on `buildStepLadder({ height: 1.66 })` physically reaching the `3.38m` hatch trim.
  2. **`F-008` / `F-016` (Detached Held Props / Loose Sockets):** `insulationRoll`, `powerDrill`, and `secretBackSheet` are strictly parented every frame via `spatialGuard.attachToActorTwoHands()` / `attachToActorHand()` within the tightened `<= 0.14m` offset and `<= 0.09m` live palm-to-prop Box3 XY gap.
  3. **`F-018`/`F-020` (Cross-Cut Continuity & Premature Drawing Reveal):** `present_hallway_table` preserves the exact empty wall nail mark from Part 1, `sceneLedger` keeps `hatchBolt` mounted from `S16` onward (`revealAt: 42.10`), and Ate Bea's bottom secret drawing (`secretBackSheet`) strictly faces **blank yellowed back to camera** until Part 3 (`S24`–`S29`).
- **Explicit Confirmation:** Zero props, faces, foods, backgrounds, or motions are skipped as "minor." Straight stop at `77.087s` — **NO `"Abangan"` end card** per user directive.

## Asset Reuse & Promotion Plan
- **Reused Core/Theme Modules:**
  - `stage_25d.html?scene=ep03_kisame_pt2_scene` + `core/runtime_25d.js` (`createEpisodeRuntime25D`)
  - `themes/ph_suburban_home/architecture.js` (`buildSuburbanInterior`)
  - `ep03_kisame_cast.js` (`narrator`, `ate_bea`, `tatay`, `kid_narrator`, `kid_bea`, `teen_narrator_2004`, `teen_bea_2004`)
  - Existing `props_25d_kit.js`: `buildBed`, `buildCeilingHatch`, `buildChair`, `buildEmptyWallNailMark`, `buildJalousieWindow`, `buildMovingBox`, `buildPaperStack`, `buildStairwellModule`, `buildSteamingMug`, `buildStepLadder`, `buildSwingDoor`, `buildTable`
  - Existing `illustration_renderer_25d.js`: `buildOverheadSketchSheet`, `buildTopDownSleepingBedOverlay`
  - **New Distinct Non-Redundant Kaino CC0 Music Tracks (`assets/audio/kaino/music/`):** `omen` (`dark-ambient-03`), `horror_eerie` (`suspense-01`), `tense_memory` (`solo-piano-09`), `melancholy` (`solo-piano-01`), `dark_reveal` (`game-stealth-07`), `tragic_cliff` (`game-dungeon-03`)
- **Newly Built & Already Promoted into `props_25d_kit.js` (`34 -> 41` cross-theme props):**
  - `buildCeilingFan`, `buildTornBreadBag`, `buildBiscuitTin`, `buildRoastChickenPlatter`, `buildInsulationRoll`, `buildMetalSlideBolt`, `buildPowerDrill`

## Complete Prop Inventory (Zero Neglected Props)
| Prop | Set(s) | Texture / Source | Motion / State |
| :--- | :--- | :--- | :--- |
| Spinning PH ceiling fan | `child_bedroom_night` | `buildCeilingFan` (`makeCanvasPBR` + metal) | Pure `t`-driven continuous rotation |
| Recessed rattling hatch | `child_bedroom_night`, `upstairs_hallway_bolt` | `buildCeilingHatch` (fBm water stain) | Animated `setOpenAngle()` in `S15` |
| Bed + sleeping kids | `child_bedroom_night` | `buildBed` + `buildTopDownSleepingBedOverlay` (real `H1_p1p4_bold` cutouts!) | Grounded Contact-AO |
| Empty wall nail mark | `present_hallway_table` | `buildEmptyWallNailMark` | Cross-cut continuity from Part 1 |
| Matte stairwell + top door | `present_hallway_table` | `buildStairwellModule({ withRunner: false })` | Warm sconce flicker |
| Aged paper stack + revealed sketch | `present_hallway_table` | `buildPaperStack` + `buildOverheadSketchSheet` (`Abr. 2004` real cutouts) | Grounded via `placeOnTop()` |
| Secret blank-back drawing | `present_hallway_table` | Textured aged wood/paper slab (`makeWoodMat`) | Attached two-handed (`S24–S29`), trembles `Math.sin(t*22)` |
| Torn `tasty` bread bag | `morning_ph_kitchen` | `buildTornBreadBag` (`makeCanvasPBR`) | Grounded on counter |
| Vintage `biskwit` tin (open) | `morning_ph_kitchen` | `buildBiscuitTin` (`makeCanvasPBR`) | Grounded on counter w/ crackers & crumbs |
| Half-missing `litsong manok` platter | `morning_ph_kitchen` | `buildRoastChickenPlatter` (`makeCanvasPBR`, banana leaf + bone) | Grounded on counter |
| Steaming coffee mug | `morning_ph_kitchen` | `buildSteamingMug` | Animated rising steam |
| Rolled foam insulation bundle | `upstairs_hallway_bolt` | `buildInsulationRoll` (`makeCanvasPBR`) | Attached two-handed to Tatay (`S14–S15`) |
| Cordless power drill | `upstairs_hallway_bolt` | `buildPowerDrill` (`makeCanvasPBR`) | Attached to Tatay's right hand (`S16`) |
| Heavy iron sliding barrel bolt | `upstairs_hallway_bolt`, `hatch_bolt_macro` | `buildMetalSlideBolt` (metal PBR + screws) | Slides shut crisply (`setLocked`) in `S22` |

## Every-Shot Rationalization (`29` Shots, `77.087s`, Max `4.42s`, Straight Stop)
| Shot | Dur | Set | Actors / Poses | Active Motion | Camera Move | Hero Focus / Story Beat |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| S01 | 3.02s | `child_bedroom_night` | Insert | Fan spinning + dust motes | Upward tilt toward hatch | Cold open: 6 yrs of "rats" |
| S02 | 2.84s | `child_bedroom_night` | Insert | Fan spinning + hatch shadows | Tight push onto hatch | "daga lang 'yung nasa kisame" |
| S03 | 3.44s | `present_hallway_table` | `narrator`, `ate_bea` (`lean`) | Breathing + pendant sway | Push-in over table | Drawings start connecting |
| S04 | 3.46s | `present_hallway_table` | `narrator` (`head_turn_look`), `ate_bea` (`tremble_fear`) | Upward dread glance | Close push-in | Everything clicks |
| S05 | 1.76s | `child_bedroom_night` | `kid_narrator` (`head_turn_look`) | Wide-eyed upward turn | Gentle drift in | Flashback childhood |
| S06 | 4.04s | `child_bedroom_night` | `kid_narrator` (`tremble_fear`) | Micro-tremor + fan | Low upward tilt | Not just scratching at night |
| S07 | 3.50s | `morning_ph_kitchen` | Insert | Steam + sunbeam sway | Lateral pan across counter | Missing kitchen food |
| S08 | 1.68s | `morning_ph_kitchen` | Insert | Sunbeam motes | Push onto bread bag | "Minsan tinapay," |
| S09 | 1.74s | `morning_ph_kitchen` | Insert | Sunbeam motes | Push onto biscuit tin | "minsan biskwit..." |
| S10 | 1.64s | `morning_ph_kitchen` | Insert | Motes | Reveal pan right | "at isang beses," |
| S11 | 3.86s | `morning_ph_kitchen` | Insert | Motes | Tight push on half chicken | Half litsong manok vanished |
| S12 | 1.82s | `morning_ph_kitchen` | `kid_narrator` (`point`), `tatay` (`idle`) | Pointing to platter + steam | Drift right | Asking Tatay |
| S13 | 3.60s | `morning_ph_kitchen` | `kid_narrator` (`lean`), `tatay` (`shrug`) | Dismissive shrug | Push onto Tatay | "Daga lang daw 'yon" |
| S14 | 2.68s | `upstairs_hallway_bolt` | `tatay` (`walk_carry`) | 3/4 walk w/ insulation (`0.58 u/s`) | Tracking pan | Thick insulation foam |
| S15 | 3.04s | `upstairs_hallway_bolt` | `tatay` (`hold_two_hands`, ladder) | Lifting roll into opening | Upward tilt | Muffle the noise |
| S16 | 1.74s | `upstairs_hallway_bolt` | `tatay` (`reach_up` + drill) | Drilling hatch trim | Push-in upward | "Pero isang araw," |
| S17 | 4.42s | `hatch_bolt_macro` | Insert | Lamp flicker + dust | Macro push across iron bolt | Mounting heavy metal lock |
| S18 | 1.94s | `upstairs_hallway_bolt` | `kid_narrator` (`point_up`), `tatay` (ladder) | Pointing at bolt + talk | Low-angle tilt up | Direct question to Tatay |
| S19 | 3.38s | `upstairs_hallway_bolt` | `kid_narrator` (`shrug`), `tatay` (ladder) | Questioning shrug + talk | Tight upward push | Rats can't open ceilings |
| S20 | 2.90s | `upstairs_hallway_bolt` | `kid_narrator` (`lean`), `tatay` (ladder) | Motionless back / dread hold | Slow creep up | Doesn't even turn around |
| S21 | 1.76s | `upstairs_hallway_bolt` | `kid_narrator` (`tremble_fear`), `tatay` (`reach_up`) | Trembling + tense talk | Tighter push-in | "Ang sagot niya lang..." |
| S22 | 1.60s | `hatch_bolt_macro` | Insert | Iron bolt SNAP shut + punch | Sharp close-in | `"Kaya nga."` |
| S23 | 4.30s | `present_hallway_table` | `narrator` (`head_turn_look`), `ate_bea` (`gasp_recoil`) | Hard recoil + punch | Whip pan to Bea | Ate Bea gasps |
| S24 | 1.42s | `present_hallway_table` | `narrator` (`tremble_fear`), `ate_bea` (`hold_two_hands`) | Pale wide eyes + trembling sheet | Tight MCU push on Bea | Pale face |
| S25 | 2.40s | `present_hallway_table` | `narrator` (`lean`), `ate_bea` (`hold_two_hands`) | Trembling blank-back drawing | Slight pull back | Holding bottom drawing |
| S26 | 2.28s | `present_hallway_table` | `narrator` (`tremble_fear`), `ate_bea` (`hold_two_hands`) | Trembling blank-back drawing | Drift left | From bottom of stack |
| S27 | 1.96s | `present_hallway_table` | `narrator` (`hand_off`), `ate_bea` (`hold_two_hands`) | Passing drawing across | Push center | Handing it over |
| S28 | 1.90s | `present_hallway_table` | `narrator` (`hold_two_hands`), `ate_bea` (`gasp_recoil`) | Shocked stare downward | Push onto Narrator | "at doon ko nakita" |
| S29 | 2.97s | `present_hallway_table` | `narrator` (`hold_two_hands`), `ate_bea` (`tremble_fear`) | Impact punch + dread push | Tight close-in straight stop | Final line — NO Abangan card! |

## Audio & Timing Verification Plan
- `voice/voiceover.mp3`: real uploaded ElevenLabs John Henry recording (`1,250,334 B`, `48000 Hz`, `77.087s` decoded via Chromium Web Audio API).
- `voice/timings.json`: verified keys `duration=77.087`, `word_count=166`, `wps=2.15`, `lines=29` (exact 20ms RMS acoustic silence boundaries matched 1-to-1 to all 29 Tagalog clauses).
- `sfx_cues`: `15` sparse motivated cues over `77.087s` (`0.19 cues/sec <= 1.5`), all verified CC0 from `assets/audio/cue_map.json` (Kaino SFX + OGA + Freesound).
- `music_mood`: 6 distinct non-redundant Kaino CC0 tracks (`omen`, `horror_eerie`, `tense_memory`, `melancholy`, `suspense_dark`, `dark_reveal`, `tragic_cliff`, `horror_drone`).
