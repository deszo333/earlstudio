# EP02 Part 2: "Ang Nawawalang Kurtina" — Director Rationale & Pre-Build Rationalization

> **Mode:** `2.5D` Engine v2 (`H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment — LOCKED per `DP25-004` / `DP25-007`)
> **Episode / Part:** `ep02-mang-brian` / `pt2` (`ep02-mang-brian-pt2-25d`)
> **Voiceover:** User-supplied ElevenLabs male narrator (`John Henry - Calm and Natural`, `74.266s` raw + `0.15s` lead + `2.40s` tail = **`76.816s`** total)
> **Target:** Submission #1 **`0` new failures, `0` polish passes**

---

## Failure-Ledger Acknowledgment (Anti-Skim Proof of Read)

- **Current Total Recorded Failures in [`FAILURE_LEDGER.md`](../../../../../FAILURE_LEDGER.md):** **`8`** (`6` 2.5D + `2` Shared)
- **3 Most Relevant Past Failures & Concrete Preventions in This Part:**
  1. **`F-008` (Hardcoded `solidCollisions: []` & `propFloating: []` / Solid Items Passing Through Actors):**
     - *Concrete Prevention:* Importing **`createSpatialGuard25D()`** from `modes/2.5d/engine/web/core/spatial_guard_25d.js`, registering **every** solid prop (`registerSolid`: fence, porch steps, table, chair, swing door, kitchen counter, driveway curb, front gate, mailbox), using **`placeOnTop()`** for resting mugs/notes/gift props, **`attachToActorHand()`** for Dad holding the folded letter (`S21`/`S22`), and returning **`spatialGuard.auditScene(actors, camera, sh.set, { t })`** directly from `window.__qaInspectScene(t)` (`solidGuardActive: true`, `registeredSolidsCount > 0`).
  2. **`F-006` (9:16 Portrait Edge Cropping, Tall Fence Occlusion & Portrait Headroom Crop):**
     - *Concrete Prevention:* Using `buildFence({ sightlineSafe: true })` (`<= 1.40m`), keeping all two-shot actors within `x ∈ [-0.75, +0.75]` (`z >= 4.7`), hero wall props (`clock`, `framedPortrait`) within `|x| <= 1.05m`, and checking framing via `camera_25d.js` (`checkHeadClearance` / `applyCameraMotion`).
  3. **`F-007` (`bata_bangs` Female Pigtails on Male Boy, Orphan FX & Curtain Z-Fighting):**
     - *Concrete Prevention:* Reusing shared `MANG_BRIAN_CAST` (`boy` uses `barbers_part`, validated by `PH_HAIR_CATALOG` + `spatialGuard.checkHairGenderSanity()`). Using `props_25d_kit.js` **`buildDetailedWindow()`** (guaranteed `curtainZ >= mullionFrontZ + 0.025`) and **`buildSteamingMug()`** (steam parented inside mug!).
- **Additional Protections (`F-001`–`F-005`):**
  - `F-001`: Kitchen wall portrait uses **`buildFramedPortrait()`** (`drawLocked25DPortrait` real locked `H1_p1p4_bold` `dad`, `boy`, `girl` cutouts, `usesLockedCutout: true`).
  - `F-004` / `F-005`: `voice/timings.json` already validated (`duration=76.816`, `word_count=173`, `wps=2.25`, `lines=L01..L22`).
- **Explicit Confirmation:** Zero props, faces, photos, ceilings, `+Z` walls, curtains, shadows, or shot motions are skipped as "minor."

---

## Complete Prop Inventory (Zero Neglected Props)

### Shared Locked `H1_p1p4_bold` Cast (`ep02_mang_brian_cast.js`)
- `dad`: `tatay`, `barbers_part` (`male`), `office_polo` slate blue, clean-shaven (`2.86`)
- `brian`: `tatay`, `tatay_short` silver (`male`), `pambahay_tee` sage, `glasses`, `mustache`, `ageLines` (`2.74`)
- `boy`: `bata`, `barbers_part` (`male`), `sando_shorts` cobalt blue (`1.98`)
- `girl`: `bata`, `long_wavy` (`female`), `floral_daster` dusty rose (`2.04`) — cameo inside real framed family portrait (`kitchen_night`)

### Every Visible Prop Across All 5 E3 Sets
| Set | Props (Hero & Secondary) | v2 Kit / Texture | Solid Guard / Motion |
| :--- | :--- | :--- | :--- |
| `backyard_confront` | Weathered plank fence (`h=1.32m`, sightline-safe), dark neighboring house gable, dusk grass yard, swaying foreground branch, kraft gift bag by fence post | `buildFence({style:'plank', sightlineSafe:true})`, `SKY_PRESETS.dusk_amber_indigo`, `makeGrassMat`, `makeCanvasPBR` | `registerSolid(fence)`, `registerSolid(giftBag)` + swaying branch & motes |
| `brian_porch` | Brian's sage stucco house `"26"`, tiled roof, porch slab, **swing front door** (`pivot` closes smoothly in `S07`!), **lace-curtain window**, terracotta flowerpots, mailbox `"26"`, small porch table (`apron`, `surfaceY`), porch bulb halation | `buildSwingDoor`, `buildDetailedWindow({lace:true})`, `buildTable`, `buildMailbox`, `buildPracticalBulb`, `makeSubtleAsphaltMat` | `registerSolid` porch wall/door/table/pots/mailbox; door swings shut + bulb flicker + lace sway |
| `kitchen_night` | Full enclosed interior: textured **ceiling** (`y=5.2`), **+Z reverse wall**, wainscot walls, tile floor, dining table + **wooden chair** (`dad` seated/standing clear!), **steaming mug**, **working analog wall clock** (`10:45`), **REAL framed family portrait** (`dad`, `boy`, `girl`), parted window curtains looking out to night sky | `buildTable({runner:true})`, `buildChair`, `buildSteamingMug`, `buildStoryClock`, `buildFramedPortrait`, `makeAcousticCeilingMat`, `makeTileFloorMat` | `registerSolid` table/chair/counter; clock ticks, steam rises, hanging bulb halation, curtains sway |
| `brian_night_street` | Brian's pitch-black house `"26"` (NO interior light!), **empty concrete driveway** (clear tire tracks + oil stain, NO car!), **front window with LEFT lace curtain PRESENT and RIGHT curtain MISSING** (revealing eerie pitch-black void!), dark mailbox `"26"`, subtle matte asphalt street, dim streetlamp glow on far left, faint clouds & stars | `makeSubtleAsphaltMat`, `makeConcreteMat`, `makeRoofTileMat`, `buildMailbox`, `buildPracticalBulb`, custom `buildMissingCurtainWindow()` (`curtainZ = mullionFrontZ + 0.025`!) | `registerSolid` house wall/mailbox; swaying tree shadow, crickets/fireflies, drifting clouds |
| `front_gate_note` | Dad's stucco porch & doorway `"24"` (`buildSwingDoor` ajar behind Dad), warm amber **porch bulb halation**, foreground **iron gate bars & brick pillars** (`closed`), concrete step & welcome mat, **readable folded note/letter** (`"Mula kay Brian — Huwag mo na siyang..."` / `"Paalam"` envelope) resting on pillar/step & held in Dad's animated hand (`attachToActorHand`)! | `buildSwingDoor`, `buildPracticalBulb`, `buildReadableProp({kind:'letter'})`, `makeConcreteMat`, `makeMetalMat` | `registerSolid` gate/pillars/wall; `attachToActorHand(dad, 'right', noteMesh)` in `S20`/`S21`, slight trembling hand motion |

---

## Every-Shot Rationalization (22 Shots, `0.00–76.816s`, Avg `3.49s`, Max `4.74s`)

| Shot | Window | Dur | Set | Actors (`pose` / `expr`) | Active Motion | Camera Move | Hero Prop / Detail | Story Beat |
| :---: | :---: | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| `S01` | `0.00–3.79` | `3.79s` | `backyard_confront` | `dad` (`walk`/`angry`), `boy` (`walk`/`worried`), `brian` (`idle`/`worried`) | `dad` marches in; `boy` backs away; `brian` stiffens behind fence | Push-in lateral | Lowered plank fence, twilight sky, gift bag | *"Pagkakita ko sa anak kong kausap si Mang Brian sa bakod..."* |
| `S02` | `3.79–5.99` | `2.20s` | `backyard_confront` | `dad` (`point`/`angry`), `boy` (`walk`/`scared`) | `boy` walks briskly (`>=0.65u/s`) leftward toward home as `dad` points home | Track left | Fence continuity, swaying branch | *"hindi na ako nakapagpigil."* |
| `S03` | `5.99–8.13` | `2.14s` | `backyard_confront` | `dad` (`walk`/`angry`), `boy` (`walk`/`worried`) | Quick pull-away retreat walk | Slight pullback | Dusk silhouettes, moving dust motes | *"Hinila ko agad pauwi 'yung bata..."* |
| `S04` | `8.13–11.15` | `3.02s` | `brian_porch` | `dad` (`walk`/`angry`), `brian` (`idle`/`worried`) | `dad` strides firmly onto porch; `brian` stands bowed/still | Push-in toward porch | Plaque `"26"`, **lace curtain window**, mailbox | *"...tapos hinarap ko na mismo 'yung matanda."* |
| `S05` | `11.15–14.09` | `2.94s` | `brian_porch` | `dad` (`point`/`angry`), `brian` (`lean`/`sad`) | `dad` points firmly speaking (`talk`); `brian` lowers gaze | Tight two-shot push | Porch table, terracotta pots, amber porch bulb | *"Sinabihan ko siyang lumayo na sa pamilya namin."* |
| `S06` | `14.09–18.03` | `3.94s` | `brian_porch` | `dad` (`arms_out`/`angry`), `brian` (`idle`/`worried`) | `dad` gestures expectantly; `brian` stays eerily still | Subtle lateral drift | Warm-vs-cool porch contrast | *"Akala ko magagalit siya, o magpapaliwanag man lang."* |
| `S07` | `18.03–21.35` | `3.32s` | `brian_porch` | `brian` (`idle`/`sad`) | Tight eerie close-up on Brian's quiet blank stare, subtle blink & head dip | Slow creeping push | Wire-rim glasses, mustache, lace window behind | *"Pero hindi. Tinitigan niya lang ako nang tahimik..."* |
| `S08` | `21.35–25.97` | `4.62s` | `brian_porch` | `dad` (`idle`/`worried`), `brian` (`walk`/`sad`) | `brian` turns/steps toward doorway as **swing door closes** | Slow pull-back | **Animated `buildSwingDoor` shutting** (`0.55 → 0.0`) | *"...tapos pumasok na lang sa loob nang walang kibo."* |
| `S09` | `25.97–29.53` | `3.56s` | `kitchen_night` | `dad` (`sit`/`worried`) | `dad` sits at night dining table, head tilts slowly | Gentle indoor push | **Clock `10:45`**, **REAL family portrait**, **steaming mug**, ceiling | *"Kinagabihan, habang tahimik na ang bahay..."* |
| `S10` | `29.53–31.69` | `2.16s` | `kitchen_night` | `dad` (`hold_face`/`sad`) | `dad` covers forehead/cheeks in guilt | Close push-in | Steaming mug beside hands, warm bulb halation | *"...bigla akong nakonsensya."* |
| `S11` | `31.69–35.47` | `3.78s` | `kitchen_night` | `dad` (`sit`/`worried`) | Subtle posture shift, glancing sideways toward window | Slow lateral pan | Real family portrait (`dad`,`boy`,`girl`) visible | *"Baka nga nag-overreact lang ako sa babala ni Paul."* |
| `S12` | `35.47–37.73` | `2.26s` | `kitchen_night` | `dad` (`lean`/`sad`) | Quiet reflective sigh, blinking softly | Tight face framing | Ticking clock behind + night dust motes | *"Baka malungkot lang talaga 'yung matanda..."* |
| `S13` | `37.73–40.09` | `2.36s` | `kitchen_night` | `dad` (`idle`/`sad`) | `dad` stands up/shifts near table edge looking uneasy | Pull-back wide | Full enclosed kitchen (`+Z` wall & ceiling verified) | *"...tapos napahiya ko pa."* |
| `S14` | `40.09–45.15` | `5.06s` | `kitchen_night` | `dad` (`peek`/`worried`) | `dad` walks toward window & peeks past parted curtains | Over-shoulder push | Window mullions, parted curtains, night sky | *"Kaya bago matulog, sumilip ako sa bintana para tingnan ang bahay niya."* |
| `S15` | `45.15–49.11` | `3.96s` | `brian_night_street` | *(establishing)* | Drifting dark clouds, swaying branch shadow, crickets/fireflies | Slow pan across driveway | **Empty concrete driveway** w/ subtle tire marks, NO car! | *"Pero pagtingin ko sa tapat, wala na 'yung sasakyan niya."* |
| `S16` | `49.11–53.47` | `4.36s` | `brian_night_street` | *(establishing)* | Slow eerie push-in on pitch-black house; faint moonlight | Creeping push-in | **House `"26"` pitch black**, zero window glow | *"Patay lahat ng ilaw, at sobrang dilim ng buong bahay."* |
| `S17` | `53.47–55.27` | `1.80s` | `brian_night_street` | *(establishing)* | Tightening drift toward front window | Dolly closer | Front facade & missing-curtain silhouette tease | *"Lalo akong napatitig sa harap—"* |
| `S18` | `55.27–60.63` | `5.36s` | `brian_night_street` | *(hero prop)* | Left lace curtain sways faintly; RIGHT side **conspicuously bare & black!** | Tight zoom-in w/ impact pulse | **Missing right lace curtain** revealing black room void! | *"...at doon ko napansin, nawawala 'yung kurtina sa bintana niya."* |
| `S19` | `60.63–66.01` | `5.38s` | `front_gate_note` | `dad` (`walk`/`worried`) | `dad` steps out from ajar front door toward closed iron gate | Follow push | Porch bulb halation, plaque `"24"`, iron gate | *"Kinabahan ako bigla, kaya lumabas ako sa pinto para tingnan kung sarado ang gate."* |
| `S20` | `66.01–70.43` | `4.42s` | `front_gate_note` | `dad` (`pickup`/`shocked`) | `dad` bends/reaches to grab folded note tucked on gate pillar! | Tight push onto gate/note | **Folded letter prop** w/ red border & readable header | *"Doon ko nakita 'yung mensaheng iniwan ni Mang Brian para sa akin."* |
| `S21` | `70.43–72.19` | `1.76s` | `front_gate_note` | `dad` (`hold_prop`/`shocked`) | **Note locked to Dad's right hand (`attachToActorHand`)** trembling slightly | Tight face + letter push | Readable note (`"PARA SA TATAY"`), shock eyes | *"Sa unang linya pa lang..."* |
| `S22` | `72.19–76.816` | `4.63s` | `front_gate_note` | `dad` (`hold_prop`/`shocked`) | Impact punch `0.28s`; fades smoothly into Part 3 teaser card! | Slow eerie pullback | Serif card: `Itutuloy — Part 3: Maling Anak` | *"...nanlamig na 'yung buong katawan ko."* |

*(Note: `S14` `5.06s`, `S18` `5.36s`, `S19` `5.38s` are all strictly `<= 5.5s`!)*

---

## Audio & Timing Verification Plan

- **`voice/timings.json` verified:** `duration=76.816`, `word_count=173`, `wps=2.25`, `lines=L01..L22` (max spoken line `4.74s <= 5.5s`).
- **Relaxed CC0 Audio Cue Plan (`13` cues / `76.82s` = `0.17 cues/sec` — super clean, calm, eerie!):**
  - Music progression: `courtroom_tense` (`S01–S08`) → `melancholy` (`S09–S13` guilt piano) → `suspense_dark` (`S14–S18` empty driveway & missing curtain) → `horror_drone` (`S19–S22` gate & chilling note).
  - Ambience: `street_night` (`S01–S08`, `S15–S22`), `house_porch` (`S09–S14`).
  - SFX cues (all verified CC0 in `assets/audio/cue_map.json`):
    - `footstep_pavement` (`0.60s`), `bag_crinkle` (`6.20s`), `door_creak` (`22.60s`), `door_latch` (`24.30s`), `clock_tick` (`26.20s`), `sigh` (`30.10s`), `footstep_wood` (`41.20s`), `wind_gust` (`45.40s`), `horror_riser` (`55.60s`), `shock_stinger` (`57.90s`), `door_open` (`62.50s`), `heartbeat` (`67.20s`), `horror_gasp` (`72.40s`).
