# EP04 Part 1 ("Ang Mabigat na Kahon") — Director Rationale & Zero-Defect Contract

> **Series:** *RETURN TO SENDER* (EP04 Part 1 of 2, `74.998s`, `25` shots across `15` locked script cuts, `3` reusable sets)  
> **Mode & Locks:** 2.5D Engine v5.1 (`H1_p1p4_bold` × `E3_cinematic_mood_25d` × `earl_bold_gold_pop`)  
> **Ending Mandate:** Full-animation horror cut-off in Cut 15 (`cutToBlackAtU: 0.86`, `finalCard: false` — ZERO `"Abangan"` card, zero internal IDs).

---

## Failure-Ledger Acknowledgment

- **Current Total Recorded Failures (`FAILURE_LEDGER.md`):** **`26`** (`F-001`–`F-026`: `24` in 2.5D + `2` Shared/Pipeline).
- **Most Relevant Past Failures & Concrete Preventions in EP04 Part 1:**
  1. **`F-026` & `F-025` (D-Grade Horror Craft, Sightline Bulb Occlusion, `shocked` Auto-Blink & Text Endings):**
     - Cut 15 uses genuine 3D reverse-POV framing from *inside* `boxGarage` (`boxInteriorMode: true`, animated hinged `flapL`/`flapR` framing screen edges) while positioning `garageBulb` high above Narrator's crown (`y = 3.30` vs head `y = 1.88`) so the swinging bulb backlights without occluding his horrified face.
     - `cutout_people_v2_ph.js` and `runtime_25d.js` suppress automatic blinks during `shocked`/`scared`; Cut 15 ends on `cutToBlackAtU: 0.86` with `finalCard: false` (zero text cards).
     - Cut 09 restricts camera shake strictly to `impactPunch: true` (`rawU < 0.12`, `<= 0.29s`) followed by dead A24 dread stillness in `S09b`.
  2. **`F-016`, `F-010`, `F-009` & `F-008` (Detached Held Props, Sunken Feet, Treadmills & Solid Collisions):**
     - Every held prop (`duffelBag`, `spareKey`, `boxPorch` in Cut 05, `boxGarage` in Cuts 06–08, `utilityCutter` in Cut 14) locks to live rig anchors via `attachToActorHand` / `attachToActorTwoHands` (`offsetDistM <= 0.12m`, `xyGapM <= 0.09m`); when grounded (`S09a/b`, `S10`, `S11`, `S12`, `S14`, `S15a/b`), `attachedToHand` resets to `false` and `snapToFloor` seats the box flush on the driveway (`0.02m`) or garage slab (`0.03m`).
     - `spatial_guard_25d.js` registers all `21` solids and walkable slabs (`porch`, `driveway`, `garage_interior_slab`, `hallway` floor) with `snapActorToSupport()`.
     - Cut 05 street-crossing walks (`S05a`: `2.00u / 3.60s = 0.56 u/s`; `S05b`: `0.85u / 1.85s = 0.46 u/s`) satisfy real locomotion thresholds with non-lockstep camera motion.
  3. **`F-022`, `F-019`, `F-017` & `F-006` (Frame-1 Margin, Scene-State Continuity, Motivated Dark-Room Contrast & 9:16 Safe Zones):**
     - `S01a` enforces `enforceFrame1Margin: true` (`|headX| <= 0.90`); close-ups (`S06`, `S10`, `S14`, `S15a/b`) obey exact `PlaneGeometry` frustum math (`dz >= 1.68m` at `fov 64` or `>= 2.45m` at `fov 48`, keeping `|maxX| <= 1.70`) and clear the `66%–80%` subtitle band.
     - `createSceneStateLedger()` enforces deterministic `propTimeline` (`duffelBag`, `spareKey`, `utilityBills`, `boxPorch`, `utilityCutter`) and `beatLocationLocks`, with `enforceCastContinuity: true`.
     - Cut 12 (`bulbOnAtU: 0.39`), Cut 14, and Cut 15 run `darkRoom: true` with active emitters (`garageBulb`, `garageMoonSpill`) ensuring `HEAD_BG_CONTRAST_LOW` (`>= 0.08`) and `DARK_ROOM_UNMOTIVATED_LIGHT` compliance.
- **Explicit Zero-Neglect Confirmation:** Zero props, faces, backgrounds, surfaces, or motions are treated as "minor" or "filler." Every hero and secondary prop across Cuts 01–15 uses procedural PBR textures (`map` + `bumpMap`/`roughnessMap`) and deterministic motion.

---

## Asset Reuse & Promotion Plan

1. **Core Engine v5.1 & Theme Pack Reuse:**
   - Runtime & QA: `runtime_25d.js` (`createEpisodeRuntime25D`), `spatial_guard_25d.js`, `camera_25d.js`, `lighting_engine_25d.js` (`makeSmoothMattePlasterMat`, `makePlywoodListonCeilingMat`, `makeContactAOShadow`), `scene_state_ledger_25d.js`, `captions_25d.js`.
   - Theme Pack: `modes/2.5d/themes/ph_suburban_home` (`buildSuburbanYard`, `buildSuburbanHouse`, `buildSuburbanFence`, `buildSuburbanInterior`, `buildPottedPlant`, `buildStreetLamp`, `createSuburbanTextures`).
   - Character Presets: `kuya_teen` (`narrator`) and `dad_office` (`kuya_dan`) from `character_presets.js`, validated via `validateHairGender` & `PH_HAIR_CATALOG`.
2. **10 Promoted Reusable Hero Props (`modes/2.5d/engine/web/core/props_25d_kit.js` + `PROPS_USAGE.md`):**
   - `buildReturnToSenderBox` (hollow multi-state box: tape slice, crooked crimson stamp, corner dent, bottom seepage stain, hinged openable flaps, interior POV mode)
   - `buildRollUpGarageDoor` (corrugated steel slats, rust streaks, U-tracks, drum hood, `setOpenAmount`, `setJamTilt` — Part 2 callback ready)
   - `buildGateMailbox` (hinged lid, mail slot, `setOpen`)
   - `buildUtilityBills` (3 fanned utility envelopes: `KURYENTE · BILL`, `TUBIG · NOTICE`, `DUE · STATEMENT`)
   - `buildTravelDuffelBag` (canvas duffel with leather end caps, zipper, handles)
   - `buildKeyProp` (notched brass spare key + keyring + `DAN` tag)
   - `buildGarageShelf` (steel/plywood garage rack stocked with paint can, storage bin, motor oil jug)
   - `buildGardenHose` (wall bracket + 5 coiled hose loops + brass nozzle)
   - `buildUtilityCutter` (retractable yellow/black cutter with metallic snap-off blade)
   - `buildBuzzingFlies` (3 articulated flies with translucent veined wings + `update(t)`)
3. **Promoted `H1_p1p4_bold` Acting Extensions (`modes/2.5d/engine/web/core/cutout_people_v2_ph.js`):**
   - `casual_polo` outfit (collared PH polo without office lanyard), `kick`, `scratch_head`, `cover_nose` poses, `disgust` expression, `sweat`/`knuckleTension`/`paleAmt` traits, heavy-load `walk_carry`, and `patchPoseState()`.
4. **Promoted Audio Stems (`assets/audio/user/` + `assets/audio/cue_map.json`):**
   - `sfx_crack.wav` (`"sfx_crack"`), `sfx_screech.wav` (`"sfx_screech"`), `sfx_fly_buzz.wav` (`"fly_buzz"`), cataloged via `python engine/generate_catalog.py`.

---

## Complete Prop Inventory (Zero Neglected Props)

| Prop / Surface | Set | Hero / Secondary | Visual & Material Craft (`E3_cinematic_mood_25d`) | Portrait / Person Check | Motion / State |
|---|---|---|---|---|---|
| `boxPorch` / `boxGarage` (`buildReturnToSenderBox`) | `street_porch`, `garage` | **Hero** | Corrugated kraft grain + flute striations + barcode label + amber tape + crooked crimson `RETURN TO SENDER` stamp (`map` + `bumpMap`/`roughnessMap`) | N/A | Carried (`S05–S08`), corner dent after Cut 09 (`setDented(true)`), bottom seepage stain in Cut 14 (`setStained(true)`), sliced tape (`setTapeCut`), hinged flaps (`setFlapOpen`), hollow interior (`setInteriorMode`) |
| `rollUpDoor` (`buildRollUpGarageDoor`) | `garage` | **Hero** | Weathered rust-streaked corrugated steel slats, corroded U-channel guide tracks, cylindrical drum hood, handle & lock cylinder | N/A | Jammed crooked (`open=0.06, jamTilt=-0.08`) in `S07–S08`, rises smoothly (`0.06->0.85`) in `S11`, closes (`0.08`) in `S12` |
| `gateMailbox` & `utilityBills` | `street_porch` | **Hero** | Rusty sheet-metal mailbox w/ `MAIL` lid + dark cavity; 3 fanned white envelopes (`KURYENTE · BILL`, `TUBIG · NOTICE`, `DUE · STATEMENT`) w/ address windows & postmarks | N/A | Lid swings open (`0->0.90`) in `S02a`; bills rise & fan in `S02b–S02c` |
| `duffelBag` & `spareKey` | `street_porch` | **Hero** | Canvas travel duffel w/ leather caps & handles; brass notched key w/ steel ring & `DAN` tag | N/A | `duffelBag` in Kuya Dan's left hand (`S01a–S01b`); `spareKey` handed to Narrator (`S01b`) |
| `utilityCutter` (`buildUtilityCutter`) | `garage` | **Hero** | Tapered yellow/black grip cutter w/ slider & metallic snap-off blade | N/A | Attached to Narrator's right hand slicing tape (`S14`) |
| `flies` (`buildBuzzingFlies`) | `hallway` | **Hero** | 3 tiny articulated dark houseflies w/ translucent veined wings | N/A | Deterministic buzzing flight near `hallwayDoor` (`update(t)`) in `S13a–S13c` |
| `hallwayDoor` (`buildSwingDoor`) | `hallway` | **Hero** | Recessed wood door (`w=1.32m`, `withRecess: true, swingOut: true`) leading to dark garage | N/A | Cracked ajar (`0.22 rad`) in `S13a–S13c` |
| `garageShelf`, `garageShelfFG`, `gardenHose` | `garage` | Secondary | Steel/plywood shelves stocked w/ paint can, cardboard bin, motor oil jug; coiled green rubber hose w/ brass nozzle on rusted hook | N/A | Static foreground/midground framing (`S12`, `S14`) |
| `garageBulb` & `garageBulbPivot` | `garage` | Secondary / Lighting | Ceiling-anchored cord (`y=4.85`) + practical bulb (`y=3.30`) + halation sprite + `garageLightPool` | N/A | Flicker + pendulum swing (`S11–S15`); clicks OFF mid-`S12` (`bulbOnAtU: 0.39`) |
| `dustMotes` (impact puff) + ambient motes | `street_porch`, `garage`, `hallway` | Secondary FX | Soft concrete dust puff & floating ambient motes (`updateAmbient`) | N/A | Impact puff active in `S09a`; ambient motes live on every shot |
| `danHouse` (`#26`), `neighborL` (`#24`), `neighborR` (`#28`), `frontFence`, `gate`, `streetLamp`, `shrubs`, `porchPlant` | `street_porch` | Secondary | `ph_suburban_home` painted stucco, wainscot, shutters, tiled roof, wrought-iron gate, concrete curb, textured asphalt | N/A | Swaying shrubs, drifting clouds, warm lamp flicker |
| `hallTable`, `hallChair`, `hallPortrait` | `hallway` | Secondary | Wood side table w/ runner, wood chair, framed `TAHANAN` landscape portrait (`makeYardPhotoBackdrop` — zero placeholder faces!) | Landscape backdrop only (zero missing faces) | Grounded (`placeOnTop`, `registerSolid`) |

---

## Every-Shot Rationalization (`25` Shots Across Cuts `01`–`15`, All `<= 5.05s`)

| Shot ID | Dur (s) | Set | Actors & Poses | Active Motion | Camera | Hero Prop | Story Beat |
|---|---:|---|---|---|---|---|---|
| `S01a` | `2.15` | `street_porch` | `kuya_dan` (`wave`->`hand_off`, `casual_polo`, `happy`), `narrator` (`idle`->`hand_off`, `happy`) | Kuya Dan waves w/ duffel bag, clouds/shrubs drift, blinking/gaze | Gentle lateral drift right (`-0.20->+0.18, z:5.15->4.95`) | `duffelBag` | Kuya Dan greets Narrator at gate before trip |
| `S01b` | `2.60` | `street_porch` | `kuya_dan` (`hand_off`, `happy`), `narrator` (`hand_off`, `happy`) | Kuya Dan passes `spareKey` to Narrator (`rawU>=0.62`), nods | Smooth push-in (`0.18->0.38, z:4.95->4.25`) | `spareKey`, `duffelBag` | Handing over spare key & entrusting deliveries |
| `S02a` | `1.54` | `street_porch` | None (`insertOnly`) | Rusty `gateMailbox` lid swings open (`0->0.90`), bills peek up | Push-in onto gate mailbox (`z:2.10->1.45`) | `gateMailbox`, `utilityBills` | Opening Kuya Dan's gate mailbox |
| `S02b` | `1.91` | `street_porch` | None (`insertOnly`) | Stack of 3 white `utilityBills` lifts out of open mailbox | Subtle upward track + push (`z:1.45->1.22`) | `utilityBills` | Pulling out ordinary electricity bill |
| `S02c` | `1.95` | `street_porch` | None (`insertOnly`) | Bills fan slightly (`KURYENTE`/`TUBIG`/`DUE`) against locked gate | Gentle lateral drift & tight hold (`z:1.22->1.08`) | `utilityBills` | Routine water & electric notices |
| `S03a` | `2.01` | `street_porch` | None (`insertOnly`) | Cooler overcast light shift, porch bulb flicker, drifting clouds | Wide reveal push-in past gate (`z:2.85->1.55`) | `boxPorch` | *"Hanggang isang hapon..."* eerie porch reveal |
| `S03b` | `3.74` | `street_porch` | None (`insertOnly`) | Ambient motes drift around porch column & giant box | Slow ominous push-in onto `boxPorch` (`z:1.55->-0.75`) | `boxPorch` | Oversized taped box sitting alone by front door |
| `S04a` | `3.50` | `street_porch` | None (`insertOnly`) | Slow macro glide across coarse cardboard grain & center tape | Overhead macro glide (`y:1.88->1.82, z:-2.22->-2.35`) | `boxPorch` (top flap) | Inspecting top flap & crimson border |
| `S04b` | `1.95` | `street_porch` | None (`insertOnly`) | Snap-cut macro lock + subtle micro-zoom onto stamp | Snap overhead macro (`y:1.98->1.82, fov:40->38`) | `RETURN TO SENDER` stamp | Bold crimson `RETURN TO SENDER` stamp reveal |
| `S05a` | `3.60` | `street_porch` | `narrator` (`walk_carry`, `worried`) | Real locomotion across street (`-1.55->+0.45`, `0.56 u/s`), heavy sag heave | Heavy lateral tracking pan (`-0.75->+0.15, z:6.65->6.25`) | `boxPorch` (2-hand carry) | Carrying absurdly heavy box across street |
| `S05b` | `1.85` | `street_porch` | `narrator` (`walk_carry`, `worried`, `sweat`) | Continues strained walk to curb (`+0.45->+1.30`, `0.46 u/s`) | Tracking push toward driveway curb (`0.15->0.85, z:6.25->5.75`) | `boxPorch` (2-hand carry) | Straining under weight (*"pero grabe ang bigat"*) |
| `S06` | `2.75` | `garage` | `narrator` (`walk_carry`, `angry`, `sweat`, `knuckleTension`) | Heavy breathing sway, white-knuckle corner sag, temple sweat | Tight MCU w/ subtle weight sway (`z:4.15->3.95, fov:48->46`) | `boxGarage` (sagging) | Feels like a massive boulder inside |
| `S07` | `4.30` | `garage` | `narrator` (`hold_two_hands`, `worried`, `sweat`) | Chest heave holding box, slight door rattle | Steady medium-wide push-in (`z:4.85->4.15`) | `rollUpDoor` (jammed) | Rusty roll-up garage door jammed crookedly |
| `S08` | `4.05` | `garage` | `narrator` (`kick`, `angry`->`shocked`, `sweat`) | Dynamic right-leg sneaker kick + `boxGarage` sharp slip tilt | Low-angle downward tilt following slip (`y:0.85->0.68`) | `rollUpDoor`, `boxGarage` | Kicks stuck door; sweaty grip slips off box |
| `S09a` | `2.40` | `garage` | `narrator` (`hold_two_hands`->`gasp_recoil`, `shocked`) | Box slams corner onto concrete (`dented=true`), rolls onto side, dust puff, flinch | Low ground-level w/ `<=0.29s` `impactPunch` (`z:3.85->3.55`) | `boxGarage` (dented), `dustMotes` | Heavy slam + dry **`SFX_CRACK`** inside (`40.08s`) |
| `S09b` | `3.10` | `garage` | `narrator` (`gasp_recoil`, `shocked`, `sweat`) | Dead A24 stillness (`0` shake); micro-gaze fixed on dented box | Slow steady rise from dented box to face (`y:0.52->0.98`) | `boxGarage` (on side, dented) | Narrator frozen hearing faint crack inside |
| `S10` | `4.25` | `garage` | `narrator` (`scratch_head`->`shrug`, `worried`) | Scratches back of head, awkward shrug, gaze shift | Gentle MCU drift (`z:3.65->3.40`) | `boxGarage` (dented FG) | Shrugs it off (*"baka babasagin lang 'yon"*) |
| `S11` | `4.50` | `garage` | `narrator` (`reach_up`, `angry`, `sweat`, `knuckleTension`) | Two-hand upward pry tremor pushing `rollUpDoor` (`0.06->0.85`) | Upward tilt tracking rising rusted slats (`y:1.38->1.72`) | `rollUpDoor` (**MOTIF**) | Lifting screaming rusty door (**`SFX_SCREECH` @ `49.55s`**) |
| `S12` | `4.65` | `garage` | `narrator` (`walk_sneak`, `neutral`, `darkRoom` after `0.39`) | Steps back from corner (`1.22u`), `garageBulb` clicks OFF (`0.39`), door shuts | Slow wide pull-back (`z:0.15->1.25`) past shelf & hose | `boxGarage` in corner, `garageBulb` | Shoves box into shadowed corner, turns light off |
| `S13a` | `2.70` | `hallway` | `narrator` (`cover_nose`, `disgust`) | Collar pulled over nose/mouth, 3 `flies` buzzing near doorframe | Slow creeping push-in (`z:1.10->0.55`) | `hallwayDoor`, `flies` | Days later: foul stench fills the house |
| `S13b` | `2.15` | `hallway` | None (`insertOnly`) | `flies` dart around cracked `hallwayDoor` (`0.22 rad`), sickly spill | Creeping push onto cracked garage door (`z:-1.35->-2.15`) | `hallwayDoor`, `flies` | Buzzing flies & stench seeping from garage door |
| `S13c` | `2.15` | `hallway` | `narrator` (`cover_nose`, `disgust`->`worried`) | Creeping step toward garage door (`0.18u`), disgusted grimace | Tense push-in (`z:0.55->0.05`) | `hallwayDoor`, `hallPortrait` | Deciding it must be rotten meat inside |
| `S14` | `5.05` | `garage` | `narrator` (`pickup`, `worried`, `darkRoom: true`) | Right hand w/ `utilityCutter` slices tape (`0->1`), bulb swings (`0.14`) | High-angle tense push-in (`y:2.35->2.12, z:-0.75->-1.02`) | `utilityCutter`, `boxGarage` (dented + stained) | Slicing center tape over dark-stained box corner |
| `S15a` | `2.30` | `garage` | `narrator` (`lean`, `worried`->`shocked`, `darkRoom: true`) | Box flaps swing wide open (`0.05->1.0`) toward lens, bulb swings above | Reverse POV inside box pushing up (`fov:62->60`) | `boxGarage` flaps (interior POV) | Pulling cardboard flaps apart from inside box |
| `S15b` | `3.85` | `garage` | `narrator` (`gasp_recoil`->`tremble_fear`, `shocked`, `paleAmt:0.25->0.90`) | Stumbles backward (`0.92u`, `|yaw|<=0.22`), drains pale, `cutToBlackAtU: 0.86` | Fast push-out inside box (`fov:64->68`) -> **hard cut to `#000`** | `boxGarage` flaps, swinging `garageBulb` | Sees Kuya Dan inside -> horror recoil -> **black cut** |

---

## Audio & Timing Verification Plan

- **Decoded Source Truth (`voiceover.mp3`):** `48000 Hz`, `74.997542s` (`74.998s`), `184` words (`2.45 wps`), `15` sentence lines (`L01`–`L15`) decoded sample-accurately via Chromium Web Audio API (`voice/timings.json` == `out/audio/timings.json`).
- **Schema & Caption Parity:** `timings.json` provides `duration`, `word_count`, `wps`, `voice_lead_s: 0`, `voice_tail_s: 0`, top-level `words[]` with `line_id`, and `lines[i].words[]`. `episode.json` `lines[i].display_text` copies `timings.json` `lines[i].text` token-for-token with zero `[calm]`/`[strained]` stage tags.
- **Signature Motifs & Cue Budget:**
  - **`SFX_CRACK` (`"sfx_crack"`):** Triggered at **`40.08s`** (`gain: 0.72`) inside `S09a`'s `0.41s` silence valley (`39.990–40.400s`) right after box impact (`duffel_thump` @ `38.45s`).
  - **`SFX_SCREECH` (`"sfx_screech"`):** Triggered at **`49.55s`** (`gain: 0.76`, `2.45s` duration) across `S11`'s rusty roll-up door lift.
  - **`fly_buzz` (`"fly_buzz"`):** Triggered at **`57.30s`** (`gain: 0.44`) in `S13a` matching visible `buildBuzzingFlies()`.
  - Total SFX cues: **`29`** (`29 / 74.998s = 0.387 cues/sec <= 1.5/s`), every shot has `music_mood` + `ambience`, and every cue is CC0/`user` verified in `assets/audio/cue_map.json`.
