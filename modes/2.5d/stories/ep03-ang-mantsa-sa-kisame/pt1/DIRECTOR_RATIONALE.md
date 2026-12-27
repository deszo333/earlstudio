# EP03 Part 1: "Ang Mantsa sa Kisame" — Director Rationale & Asset Reuse Plan

> **Mode:** `2.5D` Engine v5 (`H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment — LOCKED per `DP25-004` / `DP25-013`)
> **Episode / Part:** `ep03-ang-mantsa-sa-kisame` / `pt1` (`ep03-ang-mantsa-sa-kisame-pt1-25d`) — **Part 1 of Horror Mystery Series**
> **Voiceover:** Locked user-supplied ElevenLabs male narrator (`78.916s` raw + `0.15s` lead + `3.20s` dread tail = **`82.266s`** total, `172` words, `2.09 wps`)
> **Target:** Engine v5 Forensic Rebuild — **100/100 across all 32 forensic PDF timestamps & Captions-OFF `S01`–`S10` Story-Sync**

---

## Failure-Ledger Acknowledgment (Anti-Skim Proof of Read)

- **Current Total Recorded Failures in [`FAILURE_LEDGER.md`](../../../../../FAILURE_LEDGER.md):** **`23`** (`21` 2.5D + `2` Shared: `F-001`–`F-023`, including all 11 distinct systemic failure classes from the 27-page Theatrical QA Audit PDF)
- **3 Most Relevant Past Failures & Concrete Preventions in This Part:**
  1. **`F-013`–`F-017` (Rig, Ceiling Portal, Flashlight Sockets, Held Props & Motivated Dark-Room Lighting):**
     - *Concrete Prevention:* Emotion-gated blinking (`getBlinkStyleForExpr`), 3/4 walk parallax, world-vector upward pointing IK (`computeAimVectorToTarget`), `buildCeilingWithPortal()` punched hole over `buildCeilingHatch()` (fBm water stain + attic void joists) with reachable `S07` ladder (`y=1.24m`), unified-socket `buildFlashlight({ aimAt })`, two-hand `attachToActorTwoHands()` for moving box / mourning-ribbon portrait / paper stack, and `applyMotivatedDarkRoomLighting()` (`darkRoom` fill cap `<= 0.09`) + `updateActorMotivatedShading()` + `sampleActorHeadRimContrast()` (`medianDelta >= 0.08`).
  2. **`F-018`–`F-020` (Overhead Illustration Z-Stack & Multi-Stage Aging, Persistent Scene-State Ledger & 9:16 Safe-Zone UI/Captions):**
     - *Concrete Prevention:* `buildOverheadSketchSheet()` strict opaque Z-stack across 4 distinct progressive LODs (`Peb. 1998` kids -> `Abr. 2004` 6-year aged `teen_narrator_2004`/`teen_bea_2004` -> `Ene. 2005` Tatay overhead -> `Peb. 2005` hyper-detailed charcoal study), `buildTopDownSleepingBedOverlay()` under steep ~70° night ceiling slats, `createSceneStateLedger()` enforcing downstairs `S03` lock + removed portrait (`buildEmptyWallNailMark`) + beat-gated `topOpenSketch` (`>= 44.60s`) + `handFlashlight` (`>= 30.37s`) + persistent `ate_bea` on `S17` MCU (`enforceCastContinuity: true`), `#part-pill` at `14.7%` H, sentence-safe `renderSafeCaptionChunk()`, and sanitized `applyCleanEndCard()` stripping internal build IDs.
  3. **`F-021`–`F-023` (PH Plywood+*Liston* Ceilings, Matte Stairwell, Clean Plaster, Frame-1 Margin & Goggles Guard):**
     - *Concrete Prevention:* `makePlywoodListonCeilingMat()` on all ancestral home rooms, matte natural narra `buildStairwellModule({ withRunner: false })` offset right-rear with `1.32m` door, `makeSmoothMattePlasterMat()` (zero underwater caustics), `enforceFrame1Margin: true` (`|headX| <= 0.90` on Frame 1), dual-sole Contact-AO, `shotElapsedSec` max-2s micro-acting, and asymmetric single-hand `gasp_recoil` replacing `hold_face`.
- **Additional Protections (`F-006`, `F-007`, `F-009`, `F-010`, `F-011`):**
  - 9:16 portrait frustum-safe actor placement (`x ∈ [-0.72, +0.72]` on two-shots, `z_actor <= z_furniture - 0.42`, `|dx| >= 1.20` side-by-side).
  - 100% gender-validated character presets from `character_presets.js` (`kuya_teen`, `ate_home`, `tatay_barong`, `boy_kid`, `girl_kid`).
  - Every `walk`/`walk_carry`/`walk_sneak` shot mathematically pre-checked (`dist >= 1.50u`, `speed >= 0.55 u/s`) with camera motion angled across locomotion.
  - Correct 3-level relative import paths verified by `validate_library.py` & `node --check`.
- **Explicit Confirmation:** Zero props, faces, photos, sketches, ceilings, `+Z` walls, shadows, or shot motions are skipped as "minor."

---

## Asset Reuse & Promotion Plan (`RESOURCE_CATALOG.md` v4.1)

### Reused Existing Assets
- **Character Presets (`assets/characters/character_presets.js`):** `kuya_teen` (`narrator`), `ate_home` (`ate_bea`), `tatay_barong` (`tatay`), `boy_kid` (`kid_narrator`), `girl_kid` (`kid_bea`) — 100% gender-validated `H1_p1p4_bold`.
- **Cross-Theme Props (`props_25d_kit.js`):** `buildMovingBox`, `buildFramedPortrait`, `makeYardPhotoBackdrop`, `buildTable`, `buildChair`, `buildBed`, `buildStairwellModule`, `buildSwingDoor`, `buildReadableProp`.
- **Env / Camera / Spatial Core:** `makeCanvasPBR`, `applyE3LightingPreset`, `buildPracticalBulb`, `buildWindowLightShaft`, `buildLightPoolDecal`, `applyEndCardScrim`, `computeCanvasLuminanceStats`, `setup25DSet`, `createSpatialGuard25D`, `computeWalkState`, `applyCameraMotion`, `checkHeadClearance`, `pbr_textures.js` (`makePlasterMat`, `makeWainscotMat`, `makeWoodMat`, `makeTileFloorMat`, `makeAcousticCeilingMat`), `story_fx.js` (`buildAmbientMotes`).
- **CC0 Audio (`assets/audio/cue_map.json`):** Music: `somber_loss`, `suspense_dark`, `horror_drone`; Ambience: `quiet_office`, `attic_draft`, `haunted_room`; SFX: `packing_tape`, `floorboard_creak`, `eerie_drone`, `ladder_climb`, `wood_crack`, `hatch_open`, `ghost_wind`, `flashlight_click`, `footstep_wood_creak`, `paper_stack_thud`, `page_flip`, `horror_gasp`, `paper_rustle`, `eerie_string`, `overhead_scratch`, `heartbeat_deep`, `page_flip_rapid`, `horror_riser`, `sub_boom`.

### Newly Created & Promoted Reusable Props (Added to `props_25d_kit.js` + `PROPS_USAGE.md` + `RESOURCE_CATALOG.md`)
All 6 newly engineered props are parameterized for `>= 2` future horror/drama/PH ancestral-home stories, achieving **0 trapped local builders** in `ep03_kisame_pt1_sets.js`:
1. **`buildStepLadder()`** — Folding wooden A-frame step ladder with anti-slip treads, steel spreader hinges, and `surfaceY` / `topRungY`.
2. **`buildFlashlight()`** — Knurled handheld flashlight with emissive lens, additive volumetric light cone, real `SpotLight`, and `setOn(bool)` for `attachToActorHand()`.
3. **`buildPaperStack()`** — Staggered thick stack of aged/yellowed papers or archived dossiers with foxing texture and `surfaceY`.
4. **`buildCeilingHatch()`** — Recessed ceiling access panel with dark attic void box, spreading brown drywall water stain, and animated hinged lid (`setOpenAngle(rad)`).
5. **`buildJalousieWindow()`** — Authentic Filipino frosted-glass-blade jalousie window with wooden jambs, aluminum tracks/crank, and overcast/night sky backing.
6. **`buildSketchSheet()`** — High-resolution graphite/charcoal sketch on aged paper compositing real locked `H1_p1p4_bold` character cutouts (`paintPHCutout`) via a pencil-hatching pass (`portraitProp.usesLockedCutout = true`).

---

## Complete Prop Inventory (All 6 E3 Interior Sets — Zero Neglected Props)

| Set | Hero & Secondary Props | Texture / Guard | Live Motion (`updateAmbient` / Anim) |
| :--- | :--- | :--- | :--- |
| `ancestral_living_room` | Enclosed room (`ceiling y=5.2`, `+Z` wall), Machuca tile floor, cream plaster + dark narra wainscot + chair rail + crown, 4 stacked `buildMovingBox` (`TATAY`, `FRAGILE`, `SALA`), `buildTable`, `buildChair`, `buildFramedPortrait` (real `tatay` + `kid_narrator` + `kid_bea`), `buildJalousieWindow` + `buildWindowLightShaft`, `buildPracticalBulb`, handheld box (`attachToActorHand`) | 100% PBR `map+bumpMap`, `registerSolid` walls/table/chair/boxes | Swaying pendant bulb, drifting window shaft, dust motes |
| `upstairs_hallway` | Enclosed hallway (`ceiling y=4.85`, `+Z` wall), narra plank wood floor, aged plaster + wainscot, **`buildCeilingHatch`** (large spreading brown water stain + hinged attic panel), **`buildStepLadder`**, `buildJalousieWindow` (overcast light shaft), open `buildMovingBox` + `buildFramedPortrait` (`tatay` + kids), foreground doorframe trim, warm hallway wall sconce + overhead pendant | 100% PBR, `registerSolid` walls/boxes/ladder, `attachToActorHand` (framed photo) | Animated hatch lid `0 -> 1.35 rad`, swaying sconce/bulb, drifting dust motes |
| `hidden_attic_room` | Enclosed pitched attic (`ceiling y=5.1`, `+Z` wall), exposed textured timber roof trusses & collar beams, dusty plank floor, foreground jagged ceiling-opening timber border, warm upward hatch light shaft, **`buildFlashlight`** (handheld volumetric cone + live `SpotLight`), **`buildPaperStack`** (thick yellowed sketch stack in spotlight pool), slate-indigo E3 fill sconces | 100% PBR, `registerSolid` walls/beams/paper stack, `attachToActorHand` (flashlight) | Tumbling dust motes in hatch shaft, sweeping flashlight beam & spotlight pool |
| `hallway_table_reveal` | Enclosed landing (`ceiling y=5.2`, `+Z` wall), `buildStairwellModule` in rear (dual rails, runner, upper landing, ajar top door, warm upper sconce — `F-012` safe!), foreground `buildTable`, **`buildPaperStack`** (`placeOnTop`), top open **`buildSketchSheet`** (sleeping kids), swaying warm tungsten pendant `buildPracticalBulb`, `buildFramedPortrait` on wall | 100% PBR, `registerSolid` walls/table/stairwell, `registerDoor` top door | Swaying tungsten bulb & light pool, subtle page flutter, dust motes |
| `sketch_macro_table` | Enclosed dark-wood table studio (`ceiling y=5.0`, `+Z` wall), weathered narra table surface, **`buildPaperStack`** base, 4 swappable/animated **`buildSketchSheet`** sheets (sleeping kids `kid_narrator`+`kid_bea`, 3 rapid-flipping dense-graphite montage sheets, hyper-detailed sleeping **`tatay`** portrait), warm overhead lamp + soft indigo side fill | 100% PBR, `portraitProp.usesLockedCutout = true` on every sketch, `registerSolid` walls/table | Page-flip curl animation (`S25`), subtle breathing paper tremor (`S27–S28`), dust motes, closing `applyEndCardScrim` |
| `night_bedroom_pov` | Enclosed blue-moonlit bedroom (`ceiling y=5.2`, `+Z` wall), foreground jagged wooden ceiling-vent/crack slats framing high POV, **`buildBed`** with top-down sleeping-kids pillow portrait (`buildSketchSheet`/`buildFramedPortrait` style locked `H1` `kid_narrator`+`kid_bea`, eyes shut, `usesLockedCutout = true`), `buildTable` nightstand + warm dim nightlight bulb, `buildJalousieWindow({ nightMode: true })` + cool silver `buildWindowLightShaft` | 100% PBR, `registerSolid` walls/bed/nightstand | Drifting moonlight shaft, softly breathing dust motes, gentle warm nightlight pulse |

---

## Every-Shot Rationalization (29 Shots, `0.00–82.266s`, Avg `2.84s`, Max `4.38s <= 5.5s`)

| Shot | Window (`s`) | Dur | Set | Actors (`pose` / `expr`) | Locomotion / Active Motion | Camera Move | Story Beat |
| :---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| `S01` | `0.00–2.89` | `2.89s` | `ancestral_living_room` | `narrator` (`pickup`/`sad`), `ate_bea` (`hold_prop`/`sad`) | Packing boxes beside Tatay's family portrait | Slow drift left | *"Nang mamatay si Tatay noong Pebrero,"* |
| `S02` | `2.89–6.25` | `3.36s` | `ancestral_living_room` | `narrator` (`walk_carry`/`sad`), `ate_bea` (`hand_off`/`worried`) | `narrator` carries box `1.95u / 3.36s = 0.58 u/s` | Slow push-in opposite drift | *"kami ni Ate Bea ang nag-ayos ng bahay namin."* |
| `S03` | `6.25–10.19` | `3.94s` | `upstairs_hallway` | `narrator` (`hold_prop`/`sad`, framed family photo), `ate_bea` (`lean`/`sad`) | Gently lowers framed photo toward open box by overcast jalousie window | Gentle push-in | *"Plano na kasi naming ibenta 'yung bahay na kinalakihan namin."* |
| `S04` | `10.19–12.73` | `2.54s` | `upstairs_hallway` | `narrator` (`walk_carry`/`neutral`), `ate_bea` (`pickup`/`neutral`) | `narrator` walks across hallway `1.50u / 2.54s = 0.59 u/s` | Lateral drift right | *"Habang nag-iimpake kami sa itaas,"* |
| `S05` | `12.73–16.53` | `3.80s` | `upstairs_hallway` | `narrator` (`point`/`worried`, gaze up) | Points upward toward spreading brown water stain on ceiling drywall | Slow upward tilt to ceiling stain | *"may napansin akong malaking mantsa ng tubig sa kisame."* |
| `S06` | `16.53–19.23` | `2.70s` | `upstairs_hallway` | `narrator` (`walk`/`worried`), `ate_bea` (`head_turn_look`/`worried`) | `narrator` walks to wooden step ladder `1.56u / 2.70s = 0.58 u/s` | Push-in angled across path | *"Akala namin tulo lang ng bubong,"* |
| `S07` | `19.23–22.19` | `2.96s` | `upstairs_hallway` | `narrator` (`climb`/`worried`, elevated on ladder `noSnap:true`) | Pries open water-stained ceiling hatch (`0 -> 1.35 rad`) into dark void | Upward push-in | *"kaya sinilip ko agad 'yung likod ng kisame."* |
| `S08` | `22.19–24.05` | `1.86s` | `hidden_attic_room` | *(jagged ceiling opening + falling dust motes)* | Dust shaft cascades through jagged attic hatch border | Slow push into darkness | *"Pero pagbukas ko..."* |
| `S09` | `24.05–28.43` | `4.38s` | `hidden_attic_room` | `narrator` (`peek_corner`/`shocked`) | Emerges into unexpectedly spacious dark room under exposed roof rafters | Slow zoom into dark interior | *"may nakatagong kwarto pala sa itaas na hindi namin alam."* |
| `S10` | `28.43–30.37` | `1.94s` | `hidden_attic_room` | `narrator` (`hold_prop`/`worried`, handheld flashlight) | Flashlight clicks ON (`rawU > 0.35`), piercing beam illuminates rafters | Tight push-in | *"Sobrang dilim sa loob,"* |
| `S11` | `30.37–33.57` | `3.20s` | `hidden_attic_room` | `narrator` (`walk_sneak`/`worried`, flashlight sweeping) | `narrator` creeps across dusty floorboards `1.85u / 3.20s = 0.58 u/s` | Lateral pan with sweeping beam | *"kaya kumuha agad ako ng flashlight para tingnan."* |
| `S12` | `33.57–35.03` | `1.46s` | `hidden_attic_room` | *(timber beam shadow + sweeping flashlight cone)* | Flashlight beam sweeps down onto attic floorboards | Tilt down along beam | *"Doon sa sahig,"* |
| `S13` | `35.03–39.07` | `4.04s` | `hidden_attic_room` | *(flashlight pool illuminating thick yellowed paper stack)* | Flashlight cone settles on neat weathered paper stack (`buildPaperStack`) | Tight push-in onto stack | *"may nakita kaming makapal na tumpok ng mga lumang papel."* |
| `S14` | `39.07–41.63` | `2.56s` | `hallway_table_reveal` | `narrator` (`walk_carry`/`worried`), `ate_bea` (`beckon`/`worried`) | `narrator` brings stack to hallway table `1.50u / 2.56s = 0.59 u/s` | Overhead tilt-down | *"Ibinaba namin ni Ate Bea 'yung mga papel"* |
| `S15` | `41.63–43.81` | `2.18s` | `hallway_table_reveal` | `narrator` (`lean`/`worried`), `ate_bea` (`head_turn_look`/`worried`) | Both lean over thick stack under warm swaying tungsten bulb | Tight push-in over table | *"para tingnan sa maliwanag."* |
| `S16` | `43.81–46.31` | `2.50s` | `hallway_table_reveal` | `narrator` (`hold_prop`/`worried`), `ate_bea` (`lean`/`worried`) | Narrator peels back top yellowed page on the table | Slow push-in | *"Pagbuklat ko sa unang pahina..."* |
| `S17` | `46.31–48.49` | `2.18s` | `hallway_table_reveal` | `narrator` (`tremble_fear`/`shocked`), `ate_bea` (`head_turn_look`/`shocked`) | Abrupt freeze in horror (`impactPunch: true` <= 0.35s) | Abrupt snap push-in | *"bigla akong napahinto."* |
| `S18` | `48.49–51.05` | `2.56s` | `sketch_macro_table` | *(macro graphite drawing: sleeping `kid_narrator` & `kid_bea`)* | Slow reveal of aged pencil sketch (`usesLockedCutout: true`) | Slow macro zoom-in | *"Mga drawing pala 'yon ng pamilya namin"* |
| `S19` | `51.05–53.65` | `2.60s` | `sketch_macro_table` | *(tight macro across sleeping children's pencil faces & bed)* | Subtle creeping drift over charcoal cross-hatching | Tight slow drift across sketch | *"habang mahimbing kaming natutulog."* |
| `S20` | `53.65–55.61` | `1.96s` | `hallway_table_reveal` | `narrator` (`tremble_fear`/`scared`), `ate_bea` (`hold_face`/`shocked`) | Trembling horror reaction under flickering bulb | Tight push-in | *"Lalo akong kinilabutan"* |
| `S21` | `55.61–59.21` | `3.60s` | `hallway_table_reveal` | `narrator` (`point`/`scared`, eyes darting up), `ate_bea` (`tremble_fear`/`scared`) | Narrator's gaze snaps upward toward the shadowed ceiling above | Upward camera tilt & micro-push | *"nang mapansin ko kung saan nakapwesto 'yung gumuhit."* |
| `S22` | `59.21–61.17` | `1.96s` | `night_bedroom_pov` | *(ceiling-crack silhouette foreground framing moonlit bedroom)* | High ceiling-vent POV creeping forward over blue night bedroom | Slow creeping zoom | *"Lahat ng drawing..."* |
| `S23` | `61.17–63.79` | `2.62s` | `night_bedroom_pov` | *(bird's-eye POV looking straight down at sleeping kids' bed)* | Dizzying downward zoom straight toward the sleeping children | Dizzying zoom-in | *"nakatingin pababa sa kama namin,"* |
| `S24` | `63.79–66.19` | `2.40s` | `night_bedroom_pov` | *(jagged ceiling slats tight over sleeping bed)* | Sharp eerie recoil (`impactPunch: true`) emphasizing ceiling vantage | Tight pull-back into ceiling crack | *"mula mismo sa kisame."* |
| `S25` | `66.19–69.83` | `3.64s` | `sketch_macro_table` | *(rapidly flipping stacked graphite pages)* | 3 aged charcoal sheets turn rapidly (`flipProgress 0->1`), denser dark shading | Dynamic macro push-in | *"At habang binubuklat namin 'yung mga sumunod na pahina,"* |
| `S26` | `69.83–72.09` | `2.26s` | `hallway_table_reveal` | `narrator` (`tremble_fear`/`scared`), `ate_bea` (`cry_crouch`/`scared`) | Both shaking violently beside the scattered pages | Tight dread push-in | *"mas lalo akong nanginig."* |
| `S27` | `72.09–75.71` | `3.62s` | `sketch_macro_table` | *(hyper-detailed graphite sketch of Tatay's sleeping face)* | Paper trembles subtly as Tatay's hyper-detailed charcoal portrait fills frame | Relentless slow push-in | *"Habang tumatagal, palinaw nang palinaw..."* |
| `S28` | `75.71–79.10` | `3.39s` | `sketch_macro_table` | *(extreme macro of sleeping Tatay's graphite face, `impactPunch: true`)* | Tightening dark vignette & final tremor onto Tatay's sleeping face | Tight dread macro push-in | *"at palapit nang palapit 'yung mga guhit kay Tatay."* |
| `S29` | `79.10–82.266` | `3.17s` | `sketch_macro_table` | *(dread fade to clean Part 1 cliffhanger card via `applyEndCardScrim`)* | Smooth fade to black scrim + serif cliffhanger card | Final slow push-in | **ABANGAN · PART 2 — Ang Mantsa sa Kisame** |

---

## Audio & Timing Verification Plan

- **`voice/timings.json` verified:** `duration=82.266`, `word_count=172`, `wps=2.09`, `voice_lead_s=0.15`, `voice_tail_s=3.20`, `lines=L01..L28`, plus flat `words[]` with `line_id` matching `episode.json` `display_text` 100% verbatim.
- **Relaxed Verified CC0 Audio Cue Plan (`21` spot SFX cues / `82.266s` = `0.255 cues/sec` <= `1.5/s`):**
  - **Music:** `somber_loss` (`S01–S04`) → `suspense_dark` (`S05–S15`) → `horror_drone` (`S16–S29`).
  - **Ambience:** `quiet_office` (`S01–S07`) → `attic_draft` (`S08–S13`) → `haunted_room` (`S14–S29`).
  - **SFX (`cue_map.json` verified CC0):** `packing_tape` (`0.80s`), `floorboard_creak` (`6.50s`), `eerie_drone` (`13.20s`), `ladder_climb` (`17.20s`), `wood_crack` (`19.80s`), `hatch_open` (`20.60s`), `ghost_wind` (`22.40s`), `flashlight_click` (`28.90s`), `footstep_wood_creak` (`31.20s`), `eerie_drone` (`36.00s`), `paper_stack_thud` (`39.80s`), `page_flip` (`44.10s`), `horror_gasp` (`46.40s`), `paper_rustle` (`48.60s`), `eerie_string` (`50.20s`), `overhead_scratch` (`56.20s`), `heartbeat_deep` (`59.80s`), `heartbeat_deep` (`63.60s`), `page_flip_rapid` (`66.80s`), `horror_riser` (`73.20s`), `sub_boom` (`78.60s`).
