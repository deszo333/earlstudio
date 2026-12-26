# Earl Studio (2.5D Mode) — EP01 *"My Twin"* Director's Rationale (Golden Base Limit Test)

> **Mode:** `2.5D` (`H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment — `DP25-004` / `DP-038`)
> **Audio Source:** ElevenLabs *John Henry — Calm and Natural* (`288.522s` spoken + `0.15s` lead + `3.85s` closing card tail = `292.522s`)
> **Credit:** Adapted to Tagalog from *"My Twin"* (`youtube.com/watch/zWeRxqxbcEQ`)
> **Architecture Goal:** Stress-test every limit of our locked 2.5D mode across **12 narrative scenes, 9 bespoke `E3` sets, 15 cast/costume states, 82 dynamic shots (`max <= 5.28s`), and 46 relaxed CC0 SFX cues (`0.16 cues/sec`)**, aiming for **First-Pass Zero-Defect QA (`0` errors, `0` warnings)**.

---

## 1. Visual Craft & Replicability Rationale
1. **Strict Locked Module Imports:** [`ep01_my_twin_scene.js`](../../engine/web/episodes/ep01_my_twin_scene.js) imports exclusively from [`cutout_people_locked.js`](../../engine/web/core/cutout_people_locked.js) (`H1_p1p4_bold`). All story costumes (`school_uniform`, `hunter_coat`, `mailman`, `skeleton_costume`, `chicken_costume`, `shadow_child`), dramatic action poses (`run`, `kneel`, `climb`, `aim_rifle`, `hold_hands`, `reach_cheeks`, `hold_face`), and the signature forehead-to-neck **`monster_split`** transformation were added directly into the reusable 2.5D character engine so **every future 2.5D episode inherits them automatically**.
2. **True 3-Plane 2.5D Depth on Every Set:**
   - **Foreground occlusion plane (`z` closest to camera):** Wrought-iron town arch (`town_arch`), chair with draped school uniform (`twin_bedroom`), red wooden mailbox (`mailman_street`), Fried Chicken counter & steaming drumstick (`halloween_fair`), roller coaster front car & lap bar (`roller_coaster`), wooden crib slats (`crib_flashback`), and standing framed photo on the warm table (`fair_finale`).
   - **Midground hero plane:** Grounded `H1_p1p4_bold` 2D cutouts (`y = 0` standing/kneeling, `y = 0.68` inside crib) maintaining `dx >= 1.15u` or `|dz| >= 0.22u` so flat cutouts never z-fight or slice through furniture.
   - **Background atmosphere plane:** Textured matte PBR 3D architecture (`Zero Solid Colors`), enclosed ceilings & `+Z` reverse walls on every interior, practical glowing streetlamps/fair bulbs/warm hanging bulbs, floating dust motes, rotating Ferris wheel, spinning bumper cars, and ticking wall clock.
3. **Zero-Defect Pacing & Captions:**
   - `faster-whisper` (`small`, Tagalog) aligned all 608 spoken words with zero pause crushing, mapped cleanly back onto typo-free Tagalog text across **81 crisp spoken beats** (`<= 5.28s` max) + `S81_final_card`.
   - Captions strictly obey locked `earl_bold_gold_pop` (`73%` safe band, `<= 14`-char line budget, danger-red highlights on key horror beats like `HALIMAW`, `NUEBE`, `OTSO`, `BUMUKA`, `FLASH`).

---

## 2. Scene-by-Scene Staging Rationale (`S01`–`S82`)
- **Scene 1 (`S01`–`S04`, `town_arch`):** Opens through the foreground wrought-iron town arch pushing slowly into cobblestone mist as armed hunters patrol (`walk` locomotion across `1.7u`), establishing the town's lethal rule with the on-screen credit pill visible cleanly at top.
- **Scene 2 (`S05`–`S11`, `twin_bedroom`):** Introduces identical twins `ben` and `twin`, pushes past the foreground uniform-draped chair onto the readable `SI BEN — PALITAN` (`LUNES–SABADO`) wall calendar, and contrasts lively Sunday laughter with Ben's quiet heartbreak (`hopeful → sad`) over experiencing only 3 Sundays.
- **Scene 3 (`S12`–`S15`, `twin_bedroom`):** Swings the heavy wooden `aparador` door smoothly (`aparadorOpen` keyframed) showing Ben tucked into the shadowed back room while his twin walks cleanly across the room to school and recounts every detail on return.
- **Scene 4 (`S16`–`S21`, `school_corridor` + `town_arch`):** Uses 3 floating polaroid day cards (`MARTES / MIYERKULES / HUWEBES`) floating softly above the hallway while `gf` smiles → shocks → storms away (`walk` `-2.0u`) and somber `mama` does not laugh.
- **Scene 5 (`S22`–`S30`, `mailman_street`):** High-energy dual-mailman chase (`run` locomotion `4.0u` across the street!), sudden kneeling hunter standoff with glowing red countdown HUD (`1..9`), impact-punched vertical **`monster_split`** (`splitRamp: 0.22 → 1.0`) revealing a jagged tooth-lined maw (zero pink tongues!), and next-morning aftermath with trembling `mailmanA` surrounded by scattered white letters beside the red mailbox.
- **Scene 6 (`S31`–`S38`, `twin_bedroom` → `halloween_fair`):** Mama's strict rule → twin revealing two Halloween fair tickets → midnight window escape (`climb` pose) in `skeleton_costume` + `skull` mask and `6-foot chicken_costume` + `chicken_head` → bursting into the glowing night perya with spinning 3D bumper cars and a rotating Ferris wheel!
- **Scene 7 (`S39`–`S43`, `halloween_fair`):** Frames the glowing `FRIED CHICKEN` stand with a steaming golden drumstick as the 6ft chicken screams *"Papa!"*, making `fairKid` crouch and cry, before both brothers walk and laugh together for the first time.
- **Scene 8 (`S44`–`S50`, `roller_coaster`):** Twins holding hands behind the foreground coaster lap bar (`"Best Tuesday ever"`) → plunging drop where `maskFlyRamp` rips the chicken head AND skull mask off in the wind → crisp white **`cameraFlash`** → cut to the glowing giant **`FAIR RIDE PHOTO #042 — UNANG LITRATO`** screen showing both identical faces side-by-side right before the whistle blows!
- **Scene 9 (`S51`–`S64`, `halloween_fair` → `ferris_alley`):** Full sprint past bumper cars (`run` `4.3u`) into the dark shadowed concrete alley behind the looming Ferris wheel → hunters aim rifles → intense `1..8` red countdown HUD → crowd (`mama` + `fairKid`) retreating (`walk` `1.6u`) → twin cupping Ben's cheeks (`reach_cheeks`) whispering *"Siguraduhin mong ikwento mo kay Mama yung manok"* → on **`8` (`OTSO`)**, twin's face splits forehead-to-neck (`splitRamp: 0.25 → 1.0`) as hunters drag him away and drape a dark coat (`coatDrape: true`) over Ben's shoulders!
- **Scene 10 (`S65`–`S68`, `ferris_alley`):** Tight, devastating POV close-up of Ben kneeling in the hunter's coat pressing both trembling hands tightly over his own cheeks (`hold_face` pose) as a tiny hairline `0.14` split threatens — revealing the gut-punch twist that **both** brothers were monsters and Kuya sacrificed himself because he knew Ben would split first!
- **Scene 11 (`S69`–`S75`, `crib_flashback`, `sepia: true`):** Warm sepia-toned flashback to Mama mourning by the empty wooden crib beneath Baby Ben's framed portrait → two eerie shadowy monster-children (`shadowA`/`shadowB`) climbing through the moonlit window → pointing at the portrait → transforming into two adorable `babyBenA`/`babyBenB` holding hands behind the crib slats as Mama smiles and goes to prepare two milk bottles!
- **Scene 12 (`S76`–`S81`, `fair_finale`):** Quiet warm lamp-lit wooden table holding the **standing framed uncropped fair photo** of both identical sons holding hands, Mama gently shaking her head in quiet love, slowly pulling back into deep vignette and the closing tribute card.

---

## 3. Audio Mix Rationale (Verified CC0 Only)
- **4 Seamless Music Arcs:** `horror_drone` (Scenes 1–5) → `music_box` (Scenes 6–8 bittersweet childhood joy) → `suspense_dark` (Scenes 9–10 fatal countdown) → `melancholy` (`sad_emotional_piano`, Scenes 11–12 emotional twist & mother's love).
- **3 Subtle Ambience Beds:** `dark_town` → `fair_crowd` → `street_night`.
- **46 Curated CC0 SFX (`0.16 cues/sec`):** Zero clutter; every cue directly anchors a visible action (wind, clock ticks, closet creak/latch, school bell, chase footsteps, countdown heartbeats/risers, jaw-split stingers, camera flash, coat rustle).
