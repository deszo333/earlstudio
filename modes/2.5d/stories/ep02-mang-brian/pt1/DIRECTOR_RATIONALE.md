# EP02 Part 1: "Si Mang Brian" — Director Rationale & Pre-Build Rationalization

> **Mode:** `2.5D` (`H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment — LOCKED per `DP25-004` / `DP-038`)
> **Episode / Part:** `ep02-mang-brian` / `pt1` (`ep02-mang-brian-pt1-25d`)
> **Voiceover:** User-supplied ElevenLabs male narrator (`John Henry - Calm and Natural`, `41.796s` raw + `0.15s` lead + `2.25s` tail = **`44.196s`** total)
> **Target:** Submission #1 **`0` new failures, `0` polish passes**

---

## Failure-Ledger Acknowledgment (Anti-Skim Proof of Read)

- **Current Total Recorded Failures in [`FAILURE_LEDGER.md`](../../../../../FAILURE_LEDGER.md):** **`5`** (`3` 2.5D + `2` Shared)
- **3 Most Relevant Past Failures & Concrete Preventions in This Part:**
  1. **`F-001` (Simplified / Placeholder Hero Photo Instead of Real Character Cutout):**
     - *Concrete Prevention:* Exporting `paintPHCutout` directly from `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` via `cutout_people_locked.js` (`drawLocked25DPortrait`), and compositing the **real locked `H1_p1p4_bold` cutouts** of `dad`, `boy`, and `girl` into **every** pictured-person prop in Part 1: (a) the framed family portrait emerging from the moving box on the porch (`sunny_street`), and (b) the framed family photo hanging on the kitchen wall (`kitchen_window`). **Zero** primitive ovals/circles/rects or blank frames.
  2. **`F-002` (Bypassed Pre-Colab Visual Inspection & Automated QA Audits):**
     - *Concrete Prevention:* Before updating `production/manifest.json`, we will run `--stills-only`, `engine/qa_env_audit.py --episode ...` (0 failures, 0 warnings), `engine/qa_audio_audit.py` (PASS), visually inspect `contact_sheet.jpg` + full-res stills via `view_file`, AND execute a fresh **Role 2 Independent Adversarial QA Agent** writing `qa_scorecard.json`. Also verified all 4 `window.__qaInspectScene` schema fields required by `qa_env_audit.py` (`shadowStats.keyCastShadow`/`mapSizeW`/`meshesCasting`, `actorNdc.id`/`headX`/`headZ`/`minX`/`maxX`/`inFrustum`/`overlapsSubtitleBand`, `actorOverlaps` objects, and `cam_from`/`cam_to` + `actors[aid].action` in `episode.json`).
  3. **`F-003` (Single-Pass Scope Overload Caused Neglected Secondary Details & Motion):**
     - *Concrete Prevention:* Building **Part 1 only** (`44.196s`, 14 shots, 5 focused E3 sets). Every hero prop, secondary prop, facial detail, texture, and character motion is listed and rationalized below BEFORE writing scene code. Nothing is triaged as "unimportant."
- **Additional Pipeline Check (`F-004`, `F-005`):** `voice/timings.json` is already generated and validated with `duration`, `word_count` (`94`), `wps` (`2.13`), and `lines` (`L01`–`L13`), and `build_episode.py` already treats retried screenshots as warnings only (`23887ed`).
- **Explicit Confirmation:** Zero props, faces, photos, backgrounds, ceilings, reverse walls, or shot motions are skipped as "minor."

---

## Complete Prop Inventory (Zero Neglected Props)

### Locked `H1_p1p4_bold` Cast
| Actor ID | Story Role | Hair & Face Distinction | Outfit & Palette | Height |
| :--- | :--- | :--- | :--- | :---: |
| `dad` | Narrator (Filipino father, late 30s) | `barbers_part` (`#181312`), `square_jaw`, clean-shaven | `office_polo` (`#4f6d8a` slate blue), dark slacks (`#1f2937`) | `2.86` |
| `brian` | Mang Brian (older neighbor, late 50s) | `tatay_short` silver-gray (`#6b7280`), `warm_round`, wire-rim `glasses`, `mustache`, `ageLines` | `pambahay_tee` muted sage (`#6b7c65`), brown slacks (`#3f362d`) | `2.74` |
| `paul` | Neighbor Paul (cautious, 40s) | `barbers_part` (`#231b19`), `square_jaw`, `ageLines`, darker skin (`#bc7f54`) | `street_hoodie` rust-maroon (`#7c3f34`), dark pants (`#1e293b`) | `2.82` |
| `boy` | Son (lively 7yo) | `barbers_part` (`#1b1413`), `chubby` (fixed from `bata_bangs` pigtails per `F-007`) | `sando_shorts` cobalt blue (`#2563eb`), dark shorts | `1.98` |
| `girl` | Daughter (quiet 9yo — foreshadowing!) | `long_wavy` (`#1b1413`), `soft_oval`, feminine lashes | `floral_daster` dusty rose (`#d9778b`) | `2.04` |

### Every Visible Prop Across All 5 E3 Sets
| Set | Prop (Hero / Secondary) | Texture / Real-Cutout Detail | Motion (`updateAmbient` / shot) |
| :--- | :--- | :--- | :--- |
| `sunny_street` | New house facade, tiled roof, fascia, gutter, recessed wood door w/ brass knob, house plaque `"24"` | `makePlasterMat`, procedural clay tile roof CanvasPBR, `makeWoodMat`, brass metal, crisp painted plaque | Static architecture, casting real shadows |
| `sunny_street` | Window w/ mullions, sill & blue-white curtains | Wood jamb/mullions, striped fabric PBR | Curtain subtle breeze sway |
| `sunny_street` | 3 stacked moving boxes (`FRAGILE`, `KITCHEN`, `TOYS`) w/ packing tape | Cardboard kraft PBR w/ crisp stenciled labels + glossy tape strips | Loose top box flap subtle breeze flutter |
| `sunny_street` | **Framed family portrait leaning on open porch box** | **REAL `drawLocked25DPortrait()` compositing `dad` + `boy` + `girl` cutouts inside walnut frame & glass glint!** | Subtle sun sheen drift |
| `sunny_street` | Lawn grass, asphalt street, curb, concrete walkway, bougainvillea shrubs, palm/tree branch FG | Multi-octave organic grass PBR, `makeAsphaltMat`, concrete PBR, leaf cluster PBR | Swaying foreground branch, shrubs, gliding birds, drifting clouds, sunlit pollen motes |
| `brian_lawn` | Brian's older house facade, porch steps & wood railing, plaque `"26"`, side window w/ lace **curtains** | Muted sage stucco PBR, weathered wood PBR, lace curtain CanvasPBR (foreshadows Part 2!) | Curtain gentle drift |
| `brian_lawn` | Garden hose coil + **galvanized watering can w/ brass rose** (attached to Brian's right hand via `spatialGuard.attachToActorHand`) | Matte green rubber hose PBR, `buildWateringCan` metal PBR w/ drops parented inside `waterGrp` | Live animated arcing water droplets tracking hand-attached can (`F-007`, `F-008`) |
| `brian_lawn` | Terracotta flowerpots w/ marigolds & gumamela | Terracotta PBR, dark soil PBR, leaf & flower petal textures | Gentle breeze sway on stems |
| `brian_lawn` | Porch wood table w/ **wooden apron + lower shelf**, woven runner + **wrapped gift box** | Woodgrain PBR, woven mat PBR, mint patterned gift wrap + red crossed ribbon + bow + handwritten tag `"Para sa'yo :)"` | Soft tag sway; apron/shelf hides awkward leg gap (`F-008`) |
| `brian_lawn` | Boy's red/cream rubber ball on lawn + mailbox `"26"` | Striped rubber PBR ball, painted metal mailbox PBR | Ball slight roll/settle in S05 |
| `paul_fence` | Low concrete-and-picket dividing fence w/ cap rail & ivy | Stucco footing PBR, weathered vertical wood slats w/ gaps, leaf ivy PBR | Swaying ivy leaves |
| `paul_fence` | Paul's house behind fence + warm lit window w/ curtains + plaque `"22"` | Cream stucco PBR, tile roof, glowing curtain CanvasPBR | Subtle warm interior lamp flicker |
| `paul_fence` | Streetlamp post & glowing bulb + dusk porch sconce | Painted iron PBR, frosted bulb practical light w/ halation cone | Gentle moth/firefly orbit + subtle bulb flicker |
| `paul_fence` | Ceramic coffee mug & folded newspaper on fence cap rail | Glazed ceramic PBR w/ coffee rim, newsprint headline CanvasPBR | Steam wisps rising from mug (`buildSteamSystem`) |
| `kitchen_window` | Full enclosed interior: textured **ceiling** (`y=5.2`), **+Z reverse wall**, wainscot walls, tile floor, baseboard | `makeAcousticCeilingMat`, `makePlasterMat`, `makeWainscotMat`, `makeTileFloorMat` | Enclosed architecture |
| `kitchen_window` | Multi-pane wooden window w/ sill, mullions & parted curtains looking out to glowing twilight backyard & fence | Wood PBR, floral curtain PBR, glass pane sheen, real exterior backyard visible behind glass! | Curtains gently shifting |
| `kitchen_window` | **Wall-mounted framed family portrait** | **REAL `drawLocked25DPortrait()` compositing `dad` + `boy` + `girl` cutouts inside walnut frame!** | Caught in subtle warm bulb halation |
| `kitchen_window` | **Working analog wall clock** + kitchen counter edge w/ steaming mug | `buildStoryClock`, `makeWoodMat`, ceramic mug + `buildSteamSystem` | Live clock hands ticking + rising steam + dust motes |
| `backyard_fence` | Sightline-safe weathered wooden plank fence (`y=0..1.40`) w/ horizontal rails & posts (`F-006`) | Vertical cedar/pine woodgrain PBR + subtle knothole shadow detail | Overhead tree branch dappled shadow sway |
| `backyard_fence` | Twilight backyard lawn, dark neighboring house gable behind Brian, glowing distant streetlamp | Organic dusk grass PBR, dark siding PBR, warm rim light cone | Swaying tall grass blades, drifting fireflies/motes, swaying overhead branch |
| `backyard_fence` | Small wrapped paper gift bag resting near fence post | Kraft paper PBR w/ twisted twine handles & red tag | Subtle wind sway on tag |

---

## Every-Shot Rationalization (14 Shots, `0.00–44.196s`, Avg `3.16s`)

| Shot | Window | Dur | Set | Actors & Poses (`action`) | Active Motion | Camera Move | Hero Prop / Detail Focus | Story Beat |
| :---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `S01` | `0.00–3.33` | `3.33s` | `sunny_street` | `dad` (`carry_wave`), `boy` (`walk`), `girl` (`shy_stand`) | `boy` walks `1.75u` toward porch; `dad` waves warmly; `girl` blinks & shifts quietly | Slow push-in `(-0.3, 1.95, 6.2) → (-0.05, 1.85, 5.1)` | Moving boxes (`FRAGILE`/`TOYS`), **real family photo frame**, plaque `"24"`, birds | Opening sunny suburban move-in (`t=0.0` = `S01`!) |
| `S02` | `3.33–6.09` | `2.76s` | `sunny_street` | `dad` (`point_smile`), `boy` (`wave`), `girl` (`shy_stand`) | `dad` gestures right toward Brian's yard; `boy` waves excitedly; `girl` gazes sideways | Pan right `(0.2, 1.85, 5.0) → (1.05, 1.80, 4.65)` | Box flap fluttering, foreground branch parallax | Introducing neighbor Brian |
| `S03` | `6.09–10.65` | `4.56s` | `brian_lawn` | `brian` (`water_wave`) | `brian` waters flowerpots w/ live water spray arc, turns head & waves awkwardly | Gentle push-in `(-0.6, 1.85, 5.3) → (0.05, 1.80, 4.3)` | Hose, watering can, live water arc, lace curtain window, plaque `"26"` | Brian older, alone, overly polite |
| `S04` | `10.65–14.03` | `3.38s` | `brian_lawn` | `brian` (`wave`), `boy` (`walk_play`) | `boy` walks `1.80u` chasing red ball across lawn while `brian` watches & waves | Tracking lateral `(-1.0, 1.8, 5.1) → (0.6, 1.75, 4.55)` | Red ball roll, marigolds, Brian's watching gaze | Brian always outside when the boy plays |
| `S05` | `14.03–17.89` | `3.86s` | `brian_lawn` | `brian` (`gentle_watch` bg soft depth) | Subtle glint sweep on ribbon, water mist drifts, `brian` slight head nod in BG | Slow creeping push-in on porch table `(0.85, 1.55, 2.95) → (0.55, 1.48, 2.15)` | **Small wrapped gift box** w/ bow & `"Para sa'yo :)"` tag (subtle unsettling chord!) | Foreshadowing: small gifts to the kid |
| `S06` | `17.89–19.65` | `1.76s` | `paul_fence` | `paul` (`lean_warn`), `dad` (`listen_turn`) | `paul` leans in slightly at dusk fence; `dad` turns toward him | Dusk reveal slide `(-0.9, 1.85, 5.2) → (-0.35, 1.80, 4.5)` | Low fence, ivy, warm dusk streetlamp & coffee mug steam | Transition to afternoon warning |
| `S07` | `19.65–22.93` | `3.28s` | `paul_fence` | `paul` (`point_warn`), `dad` (`worried_listen`) | `paul` talks & gestures cautiously; `dad` brows furrow slightly | Smooth push-in `(-0.35, 1.80, 4.5) → (0.15, 1.78, 3.85)` | Newspaper on fence, glowing porch sconce, half-shadowed lighting | Paul warns narrator |
| `S08` | `22.93–27.33` | `4.40s` | `paul_fence` | `paul` (`serious_talk`) | Tight half-shadow face, tense blinking, talking lips, slight lean forward | Tight dramatic push-in `(-0.15, 2.02, 2.65) → (-0.08, 2.00, 2.15)` | Paul's serious eyes & half-shadowed dusk streetlamp rim | "Alam daw ng buong kalye na may mali kay Brian" |
| `S09` | `27.33–30.89` | `3.56s` | `paul_fence` | `paul` (`head_shake`), `dad` (`shocked_listen`) | `paul` shakes head warningly; `dad` glances down thoughtfully | Slow pull-back to two-shot `(0.12, 1.88, 3.5) → (-0.4, 1.84, 4.45)` | Dusk sky deepening teal, steaming mug, swaying ivy | "Walang nagpapalapit ng anak sa kanya" |
| `S10` | `30.89–33.33` | `2.44s` | `kitchen_window` | `dad` (`window_peek`) | `dad` walks slowly/shifts by window holding mug edge, glancing outside | Over-shoulder push toward window `(-0.85, 1.88, 3.85) → (-0.35, 1.92, 2.75)` | **Wall clock ticking**, **REAL family portrait frame**, steaming mug, parted curtains | "Hindi ko muna pinansin..." |
| `S11` | `33.33–36.73` | `3.40s` | `kitchen_window` | `dad` (`look_shocked`), `boy` (`fence_talk` outside window!) | `dad` recoils slightly (`worried→shocked`) staring through window pane at `boy` | Rack push toward window glass `(-0.28, 1.90, 2.65) → (0.08, 1.86, 1.85)` | Window mullions framing backyard fence & `boy` outside | "...hanggang sa nakita ko 'yung anak kong lalaki sa bakod." |
| `S12` | `36.73–39.23` | `2.50s` | `backyard_fence` | `boy` (`reach_talk`), `brian` (`shadow_lean`) | `boy` gestures & talks across fence; `brian` shadowed figure nods & leans slightly | Eerie lateral drift `(-0.7, 1.78, 4.8) → (0.15, 1.75, 4.15)` | Tall wooden fence planks, twilight rim backlight, paper gift bag by post | "Nakikipag-usap siya kay Brian..." |
| `S13` | `39.23–41.95` | `2.72s` | `backyard_fence` | `boy` (`fence_talk`), `brian` (`shadow_lean`) | Slow tightening framing; subtle `0.28s` impact pulse on "kaalam-alam"; swaying branch shadows | Tense tight push-in `(0.15, 1.78, 4.0) → (0.30, 1.82, 3.15)` | Brian's rim-lit glasses glint behind fence rail + boy silhouette | "...nang wala akong kaalam-alam." (Climax!) |
| `S14` | `41.95–44.196` | `2.25s` | `backyard_fence` | `boy` (`fence_talk`), `brian` (`shadow_lean`) | Ambient fireflies/branch sway slowly dim under Part 2 teaser card | Slow pullback `(0.30, 1.82, 3.15) → (0.0, 1.92, 4.8)` | Crisp serif Part 2 teaser card (`Itutuloy — Part 2: Ang Nawawalang Kurtina`) | Clean episodic cliffhanger ending |

---

## Audio & Timing Verification Plan

- **`voice/timings.json` verified:** `duration=44.196`, `word_count=94`, `wps=2.13`, `lines=L01..L13`, max line duration `3.82s` (`<= 5.5s`).
- **Relaxed CC0 Audio Cue Plan (`<= 0.40 cues/sec`, `assets/audio/cue_map.json` only, `license_ok=True`):**
  - Music progression: `chill` (`S01–S04` sunny suburban) → `omen` / `suspense_dark` (`S05` subtle unsettling chord) → `suspense_dark` (`S06–S10` dusk warning) → `horror_drone` (`S11–S14` backyard fence reveal).
  - Ambience progression: `morning_birds` (`S01–S05`) → `street_night` (`S06–S09`, `S12–S14`) → `house_porch` (`S10–S11`).
  - Sparse story-matched SFX (`10` cues across `44.2s` = **`0.23 cues/sec`** — ultra clean, zero spam!):
    1. `S01` (`t=0.45`): `bag_crinkle` (moving box rustle)
    2. `S03` (`t=6.45`): `wind_gust` (gentle afternoon lawn breeze, quiet `-0.4`)
    3. `S05` (`t=14.40`): `shock_stinger` (subtle unsettling chord on gift box!)
    4. `S06` (`t=18.00`): `footstep_pavement` (narrator stepping near Paul's fence)
    5. `S08` (`t=23.20`): `horror_riser` (low quiet tension rise under Paul's warning)
    6. `S10` (`t=31.05`): `clock_tick` (kitchen wall clock ticking)
    7. `S11` (`t=33.80`): `horror_gasp` (quiet startled intake seeing boy at fence)
    8. `S12` (`t=36.85`): `heartbeat` (tense pulse as silhouettes talk)
    9. `S13` (`t=39.40`): `shock_stinger` (tense boom on *"nang wala akong kaalam-alam"*)
    10. `S14` (`t=42.10`): `door_latch` (subtle distant click/chime under closing card)
- **Mix targets:** `-14.0 ± 1.5 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`, `0` clips.
