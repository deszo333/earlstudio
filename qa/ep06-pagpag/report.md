# Visual Inspection Report (Round 2 Re-Audit) — `ep06-pagpag` (*'Yung Hindi Nag-Pagpag*)

## 1. Verdict & Grade
- **Verdict:** **`PASS`** (**GO**)
- **Grade:** **`A-`**
- **Score:** **`92 / 100`**
- **Defect Counts:** **`0 P0` | `1 P1` (minor) | `3 P2` (polish)**
- **Round-1 → Round-2 Delta:** **`49 / 100` (`D`, `FAIL`, `8 P0 / 6 P1 / 2 P2`) → `92 / 100` (`A-`, `PASS`, `0 P0 / 1 P1 / 3 P2`)**. All 16 Round-1 defects (`D1`–`D16`) were independently verified as **RESOLVED** in the freshly rendered pixels.
- **Pillar Scores:**
  - `visual_craft_e3_matte`: **91 / 100**
  - `character_acting_framing`: **92 / 100**
  - `hero_props_zero_neglect`: **94 / 100**
  - `pacing_and_camera_grammar`: **93 / 100**
  - `subtitles_and_readability`: **91 / 100**

---

## 2. Round-1 Defect Resolution Verification (`D1`–`D16`)

| R1 ID | Severity | Resolution Verified in Rendered Pixels | Status |
| :---: | :---: | :--- | :---: |
| `D1` | `P0` | `qa_sheet_03.jpg` `#20/#23` & Strip 5 (`#20 S06b`): Two dark dragging feet silhouettes glide smoothly left→center across the amber under-door spill and stop dead-center in `#23 S06e`, cleanly above subtitles. | **FIXED** |
| `D2` | `P0` | `qa_sheet_05.jpg` `#37` & Strip 8 (`#37 S10b`): Clear dark concave oval depression forms smoothly on the empty left mattress side beside the narrator, cleanly above `"LUMUBOG YUNG"`. | **FIXED** |
| `D3` | `P0` | Strips 3 & 4 (`#10 S04a`, `#16 S05e`): Zero door/doorknob clipping (`tumatagos`); narrator walks cleanly through center doorway, carries recognizable folded blue zip jacket, tosses toward hamper with worried expression. | **FIXED** |
| `D4` | `P0` | `qa_sheet_03.jpg` `#25–#27`: Glowing smartphone with lit chat screen is clearly held in narrator's hands at chest height across all three S07 frames alongside crisp `"Bahay GC"` → `"Delivered"` UI. | **FIXED** |
| `D5` | `P0` | `qa_sheet_04.jpg` `#33–#35` & Strip 7 (`#33 S09b`): Dark glossy wet `#0D121A` barefoot decals with subtle specular rim catch the phone spotlight; counts match script (`2` on `#33` `"dalawang basang bakas"`, `3` on `#34`, `5` reaching bed edge on `#35`). | **FIXED** |
| `D6` | `P0` | `qa_sheet_01.jpg` `#05, #06, #09` & Strip 2 (`#09 S03b`): Cousin's mouth visibly opens on `"SEVEN-ELEVEN"` (`#05`) and `"BAHALA KA / HUWAG KANG / LILINGON / NIYO"` (`#09`); Narrator opens on `"IKAW NA"` (`#06`); locked shut during narration. | **FIXED** |
| `D7` | `P0` | `qa_sheet_01.jpg` `#01–#09` & Strip 2: Layered painted stormy moonlit clouds replace flat sky; covered *lamay* porch with overhead fluorescent tube, checkered wet tiles, iron gate bars, 4-pane house windows, and `"TODA 04"` Philippine sidecar tricycle departing with narrator aboard (`#08`, Strip 2). | **FIXED** |
| `D8` | `P0` | `qa_sheet_02.jpg` `#12–#18`: All 7 S05 panels feature the narrator acting out every beat (lamp off → smelling mist → sitting up → holding jacket → hallway toss → returning to bed → shocked by stronger odor) with curling `smell_wisps` and zero recycled empty door stills. | **FIXED** |
| `D9` | `P1` | `qa_sheet_02.jpg` `#11–#13` & `qa_sheet_05.jpg` `#36–#40`: Narrator reclines naturally onto pillow in `#11–#13`, clearly sits upright in `#14`, and pulled-up blanket in `#36–#40` is a sculpted curved draped mesh rather than a razor-edged box slab. | **FIXED** |
| `D10` | `P1` | `qa_sheet_01.jpg` `#03` & `qa_sheet_05.jpg` `#37–#40`: Full headroom and clean framing restored on `#03` and `#37–#40` (zero edge slicing). Shot lengths comply with repo `qa_md_rules.py` `<= 5.5s` cap with steady calm camera grammar. | **FIXED** |
| `D11` | `P1` | `#04`, `#20`, `#23`, `#33–#35`, `#37`: Subtitles sit cleanly below Cousin's reaching arm (`#04`), under-door shadows (`#20/#23`), wet footprints (`#33–#35`), and sunken mattress depression (`#37`). | **FIXED** |
| `D12` | `P1` | `qa_sheet_04.jpg` `#29, #31, #33` & Strip 6 (`#29 S08b`): Door swings smoothly from `0° → ~52°` half-open, revealing empty amber-lit dark hallway in `#29/#31` with exact angle continuity into `#33`. | **FIXED** |
| `D13` | `P1` | `qa_sheet_03.jpg` `#19–#24` & `qa_sheet_04.jpg` `#30–#35`: Faces are clearly legible with moon-blue rim lighting, and diagonal moonlit jalousie slat shadows fall visibly across the bedroom floor and walls. | **FIXED** |
| `D14` | `P1` | `qa_sheet_05.jpg` `#39–#40`: Harsh circular forehead spotlight blob replaced with a soft, delicate translucent cold-breath wisp drifting cleanly from behind narrator's left ear. | **FIXED** |
| `D15` | `P2` | `qa_sheet_04.jpg` `#32 S09a`: Phone displays a bright lit chat screen matching S07, held cleanly in left hand with natural bent arm posture. | **FIXED** |
| `D16` | `P2` | `qa_action_strips.jpg`: Expanded to all `8` hero 4-frame kinetic strips (`#04, #09, #10, #16, #20, #29, #33, #37`). | **FIXED** |

---

## 3. Story Check Table (All 40 Panels — Round 2)

| Panel # | Shot ID | Time | Locked Script Line | What Screen Shows (Round-2 Render) | Result |
| :---: | :---: | :---: | :--- | :--- | :---: |
| `#01` | `S01a` | `0.0–4.4s` | "Alas-onse na ng gabi nang umalis kami ng pinsan ko sa lamay ng lolo niya sa" | Covered *lamay* porch with overhead cold fluorescent tube, checkered wet tiles, `LOLO` floral wreath left, tired narrator, `"TODA 04"` Philippine sidecar tricycle right with headlight cone, 4-pane barrio houses, painted stormy moonlit cloud sky. | `MATCH` |
| `#02` | `S01b` | `4.4–8.3s` | "kabilang baryo. Malakas 'yung ambon, pagod na" | Medium close-up of tired narrator in rain; wreath edge left, `"TODA 04"` headlight right, 4-pane lit house window, stormy cloud sky. | `MATCH` |
| `#03` | `S01c` | `8.3–12.1s` | "pagod na ako, at maaga pa 'yung pasok ko kinabukasan." | Cleanly framed medium wide: tired narrator fully inside left-center third on checkered tiles, `"TODA 04"` tricycle right, stormy sky & rain. | `MATCH` |
| `#04` | `S02a` | `12.1–16.5s` | "Paglabas namin ng gate, hinawakan ako ng pinsan ko sa braso." | Two-shot in rain (Strip 1 confirms cousin steps in and reaches arm left above `"HINAWAKAN AKO"` caption; slight small gap before sleeve contact). | `MATCH` |
| `#05` | `S02b` | `16.5–21.4s` | ""Pre, daan muna tayo sa Seven-Eleven sa bayan. Mag-pagpag muna tayo."" | Medium shot of cousin gesturing down-left (`SEVEN-ELEVEN`) with mouth visibly open speaking, `"TODA 04"` tricycle behind. | `MATCH` |
| `#06` | `S02c` | `21.4–25.8s` | "Umiling ako. "Ikaw na lang, pre. Basa na sapatos ko,"" | Narrator speaking with open mouth (`IKAW NA`), iron gate left, checkered wet tiles & shoes visible, cousin edge right. | `MATCH` |
| `#07` | `S02d` | `25.8–29.4s` | "malapit lang naman bahay namin. Diretso uwi na ako."" | Two-shot by iron gate left; tired/dismissive narrator, worried cousin, `"TODA 04"` nose right, wet tiles, stormy sky. | `MATCH` |
| `#08` | `S03a` | `29.4–34.4s` | "Hindi na siya nakipagtalo, pero seryoso 'yung tingin niya bago ako sumakay ng" | Serious furrowed-brow cousin foreground (`PERO SERYOSO`, mouth shut on VO), narrator silhouette visibly seated aboard `"TODA 04"` tricycle behind! | `MATCH` |
| `#09` | `S03b` | `34.4–39.5s` | "tricycle. "Bahala ka. Huwag kang lilingon 'pag pumasok ka ng gate niyo."" | Cousin foreground speaking warning with open mouth (`HUWAG KANG`); Strip 2 confirms `"TODA 04"` departing left into rain and syllable-aligned lip-sync. | `MATCH` |
| `#10` | `S04a` | `39.5–44.5s` | "Pagdating ko sa bahay, patay na lahat ng ilaw. Tulog na sina Nanay." | Dark hallway seen through open bedroom doorway (`PATAY NA`); Strip 3 confirms narrator walks cleanly through center doorway with zero door clipping. | `MATCH` |
| `#11` | `S04b` | `44.5–49.7s` | "Dumiretso agad ako sa kwarto, naghilamos, at nahiga sa kama." | Warm bedside-lamp bedroom; tired narrator reclined naturally against pillow under soft curved blanket. | `MATCH` |
| `#12` | `S05a` | `49.7–54.6s` | "Pero pagpatay ko ng ilaw... biglang may naamoy akong matapang." | Lamp clicked OFF to moonlit indigo; narrator reclined on pillow looking tense/alert as subtle eerie atmosphere sets in. | `MATCH` |
| `#13` | `S05b` | `54.6–59.6s` | "Amoy tunaw na kandila. May kasamang amoy ng lumang bulaklak." | Narrator uneasy on pillow as curling translucent `smell_wisps` drift across the moonlit indigo bedroom. | `MATCH` |
| `#14` | `S05c` | `59.6–64.5s` | "Napaupo ako sa kama. Baka kumapit lang sa jacket ko" | Narrator clearly sits upright in bed looking worried; foreground `smell_wisps` quad slightly hazes his face with faint straight top-right edge (`P1` minor). | `PARTLY` |
| `#15` | `S05d` | `64.5–69.2s` | "galing sa lamay, sabi ko sa sarili ko. Tumayo ako," | Narrator standing in bedroom beside closed door holding folded dark-blue zip jacket (`SARILI KO.`), curling odor wisps visible. | `MATCH` |
| `#16` | `S05e` | `69.2–74.1s` | "binitbit ko 'yung jacket at sapatos ko, at itinapon ko sa labahan sa labas ng kwarto." | Open doorway into hallway (`KO, AT`); Strip 4 shows narrator carrying folded jacket clear of door, tossing into hamper with worried face, transitioning to sleep shirt. | `MATCH` |
| `#17` | `S05f` | `74.1–77.8s` | "Pagbalik ko sa higaan, mas lumakas pa 'yung amoy." | Narrator back beside bed in sleep shirt (`SA HIGAAN,`) looking uneasy as thicker mist curls across dark room. | `MATCH` |
| `#18` | `S05g` | `77.8–81.7s` | "Parang nasa loob mismo ng kwarto ko 'yung kabaong." | Narrator back in bed with sweat drops and shocked expression (`LOOB MISMO`) surrounded by swirling mist (static shocked gasp mouth). | `MATCH` |
| `#19` | `S06a` | `81.7–86.4s` | "Tapos, mula sa madilim na sala sa labas... may narinig" | Alert worried narrator upright in bed (`SA MADILIM`), diagonal moonlit jalousie slat lighting across wall/bed, mouth shut. | `MATCH` |
| `#20` | `S06b` | `86.4–91.2s` | "akong naglalakad. Mabagal. Parang hinihila 'yung tsinelas" | Closed bedroom door with amber under-door spill cleanly above `MABAGAL.`; Strip 5 confirms two dark dragging feet shadows gliding left→center. | `MATCH` |
| `#21` | `S06c` | `91.2–95.8s` | "sa sahig. Akala ko si Tatay lang na nagising para uminom ng tubig." | Clearly lit moonlit close-up of worried narrator in bed (`SI TATAY`), mouth shut. | `MATCH` |
| `#22` | `S06d` | `95.8–100.3s` | "Pero dahan-dahang lumapit 'yung tunog papunta sa pasilyo..." | Tense narrator with 2 sweat drops (`LUMAPIT YUNG`), moonlit slat lighting across face/wall, mouth shut. | `MATCH` |
| `#23` | `S06e` | `100.3–104.2s` | "at huminto sa tapat mismo ng pinto ng kwarto ko." | Closed bedroom door with **two crisp dark feet shadows stopped dead-center** blocking the amber under-door spill, cleanly above `MISMO NG`. | `MATCH` |
| `#24` | `S06f` | `104.2–107.9s` | "Biglang nanlamig 'yung kamay ko. Hindi ako gumalaw." | Clearly legible terrified narrator in bed with 3 sweat drops, frozen stare, diagonal moonlight shadow (static shocked gasp mouth). | `MATCH` |
| `#25` | `S07a` | `107.9–112.4s` | "Kinuha ko 'yung phone ko sa ilalim ng unan at nag-message ako sa group chat" | Narrator sitting in bed gripping glowing smartphone with lit chat screen (`ILALIM NG` slightly touches bottom 25% of phone), blue glow illuminating face. | `MATCH` |
| `#26` | `S07b` | `112.4–116.9s` | "chat ng bahay: "Tay, gising ka pa? Ikaw ba 'yang nasa labas" | Crisp upper-third `"Bahay GC"` chat bubble card + glowing smartphone clearly held in narrator's hands + blue face bounce (`TAY, GISING`). | `MATCH` |
| `#27` | `S07c` | `116.9–121.2s` | "ng kwarto ko?" Sampung segundo. Walang nag-seen." | `"Bahay GC"` card cleanly stamps `"Delivered"` (zero seen icons), 3 sweat drops on narrator gripping glowing phone (`SEGUNDO.`). | `MATCH` |
| `#28` | `S08a` | `121.2–125.1s` | "Tapos biglang umikot nang dahan-dahan 'yung doorknob" | Crisp close-up of metallic brass doorknob rotated downward on dark wooden door (`UMIKOT NANG`). | `MATCH` |
| `#29` | `S08b` | `125.1–129.0s` | "ng pinto ko. Bumukas ito nang kalahati." | Half-open bedroom door revealing dark empty hallway (`BUMUKAS ITO`); Strip 6 shows smooth 0°→~52° inward swing. | `MATCH` |
| `#30` | `S08c` | `128.0–134.1s` | "Nakatitig lang ako sa madilim na siwang ng pinto, halos hindi na humihinga." | Clearly legible terrified narrator staring with 3 sweat drops (`PINTO, HALOS`; static shocked gasp mouth). | `MATCH` |
| `#31` | `S08d` | `134.1–138.1s` | "Walang nakatayo doon. Walang tao sa pasilyo." | Wide half-open doorway revealing completely empty dark hallway with faint amber nightlight glow on left wall. | `MATCH` |
| `#32` | `S09a` | `138.1–142.8s` | "Pero pagtutok ko ng liwanag ng screen ng phone ko sa sahig... nanlaki" | Legible worried/sweating narrator in bed holding bright lit smartphone in left hand pointing light downward (`SCREEN NG`). | `MATCH` |
| `#33` | `S09b` | `142.8–147.6s` | "'yung mata ko. May dalawang basang bakas ng paa na nakaharap papasok" | High-angle moonlit plank floor by half-open door (`BASANG BAKAS`); **2** dark glossy wet footprints (`#0D121A` with specular edge) clearly above subtitle; Strip 7 shows 0→1→2 reveal. | `MATCH` |
| `#34` | `S09c` | `147.6–152.2s` | "sa kwarto ko— at unti-unting nadadagdagan ng isa pang hakbang," | Floor spotlight revealing **3** dark glossy wet footprints advancing toward bed, cleanly above `NADADAGDAGAN`. | `MATCH` |
| `#35` | `S09d` | `152.2–156.8s` | "papalapit sa kama ko, kahit wala akong nakikitang naglalakad." | Floor-to-bed shot revealing all **5** dark glossy wet footprints marching right up to the bed edge, cleanly above `KAHIT WALA`. | `MATCH` |
| `#36` | `S10a` | `156.8–161.8s` | "Mabilis kong hinila 'yung kumot hanggang mata ko, nanginginig nang sobra." | Wide terrified eyes with sweat/tear peeking over softly curved, draped striped blanket (`KUMOT HANGGANG`). | `MATCH` |
| `#37` | `S10b` | `161.8–167.0s` | "Dalawang segundo lang... biglang lumubog 'yung bakanteng side ng kama sa likuran ko." | 3/4 bed profile with narrator peeking right + **clear dark concave oval depression on empty left mattress side** cleanly above `LUMUBOG YUNG`; Strip 8 shows progressive sink! | `MATCH` |
| `#38` | `S10c` | `167.0–172.0s` | "ko. Nanigas 'yung buong katawan ko. Sobrang lamig ng hangin sa loob ng" | Cleanly framed close-up (full headroom) of wide terrified eyes with sweat/tear over softly curved draped blanket. | `MATCH` |
| `#39` | `S10d` | `172.0–176.9s` | "kumot. At doon sa likod ng tenga ko, may bumulong nang mahina at" | Terrified eyes over curved blanket (`NG TENGA`) with delicate translucent cold-breath wisp drifting cleanly from behind narrator's left ear. | `MATCH` |
| `#40` | `S10e` | `176.9–181.7s` | "at paos: "Sabi ko naman sa'yo... sabay na tayong umuwi."" | Terrified frozen eyes over curved blanket (`SAYO...`), subtle cold-breath wisp behind left ear, mouth covered/locked for off-screen whisper. | `MATCH` |

**Story Alignment Tally (Round 2):** `39 MATCH` | `1 PARTLY` (`#14`) | `0 NO` (Total: `40 / 40` panels inspected).

---

## 4. Neglect List (5 Weakest Remaining Visible Elements)
1. **Foreground `smell_wisps` Mist Plane in `#14 S05c`:** Slightly too opaque directly across narrator's face and shows a faint straight diagonal sprite edge near his top-right hair.
2. **Subtitle Bottom-Edge Contact on Phone (`#25–#27 S07a–c`):** Captions slightly overlap the lowest ~25% of the glowing phone bezel (upper ~75% and hand stay clearly readable).
3. **Cousin's Sleeve-Grab Contact Gap (`#04 S02a`):** Cousin's outstretched arm cleanly conveys the gesture above captions, but stops a few centimeters short of physically touching Narrator's sleeve.
4. **Static Open-Mouth `"O"` on `expr=shocked` (`#18, #24, #30`):** Reads as a silent gasp (not talking/flapping), though slightly departs from strict `MOUTH_CLOSED` on `NARRATOR_VO`.
5. **Folded Jacket Caption Overlap & Unseen Shoes (`#15–#16 S05d–e`):** Folded zip jacket reads well, though `#15` caption sits across its middle and shoes are not separately prominent alongside the jacket bundle.

---

## 5. Remaining Defects (Round 2)

| ID | Panel # & Shot ID | Severity | What Is Wrong | What It Should Look Like | Engine/MD Check To Prevent Permanently |
| :---: | :--- | :---: | :--- | :--- | :--- |
| `R2-D1` | `#14 S05c` | **`P1`** (minor) | Foreground `smell_wisps` alpha plane passes across narrator's face with slightly heavy opacity and a faint straight diagonal quad edge visible across top-right of his hair, mildly hazing facial contrast. | Keep `smell_wisps` feathered with soft radial alpha falloff (`0` hard quad edges), lower peak opacity (`<= 0.22`) in front of faces, and bias curl to midground around bed/shoulders. | Enforce radial edge-alpha = `0.0` at UV perimeter on all mist/smoke billboard textures and cap foreground face-overlapping particle opacity at `0.22`. |
| `R2-D2` | `#25–#27 S07a–c` | **`P2`** | `earl_bold_gold_pop` captions slightly overlap the bottom ~25% of the held smartphone prop. | Raise phone hold height slightly (`+0.08m`) or pitch camera marginally down so the entire phone sits cleanly above `y = 76%`. | Extend critical-prop ROI clearance check to include `hero_phone` bottom edge above subtitle safe band (`y <= 0.76`). |
| `R2-D3` | `#04 S02a` | **`P2`** | Cousin's outstretched hand stops a small visible gap (~10–15cm) short of physically touching Narrator's jacket sleeve. | Shift Cousin slightly closer (`-0.12m` X) or extend forearm pivot so hand visually makes clean sleeve contact. | Add contact-distance threshold check (`<= 0.08m`) on `SLEEVE_GRAB_TURN` two-actor blocking keyframes. |
| `R2-D4` | `#18 S05g`, `#24 S06f`, `#30 S08c` | **`P2`** | Static `expr=shocked` sprite renders a small open `"O"` silent gasp mouth during `NARRATOR_VO` frames (not lip-sync flapping, verified by `#24`, but strict spec calls for closed mouths on `NARRATOR_VO`). | Use closed-mouth tense/wide-eyed terror variant (`shocked_closed`) during `NARRATOR_VO` if strict zero-open-mouth compliance is desired. | Map `shocked` during `NARRATOR_VO` to `shocked_mouth_closed` sprite variant in `lip_sync_gate`. |

---

## 6. Unverified (Cannot Verify From Static QA Sheets Alone)
- Live 24/30fps motion smoothness and absence of camera shake in S10.
- Audio playback, ElevenLabs VO word-level alignment, SFX timing (`thunder-crack`, dragging slippers L→C pan, 5 wet footstep hits, bed creak, hard audio cut in S10), and `-14 LUFS` mix levels.
- 2-frame `lightning_controller` exposure flashes in S03 and S08.
- Post-whisper `0.8s` hold and hard cut to `#000000` black at end of `#40 S10e`.
- GTX 1050 VRAM ceiling (`< 2.0 GB`) and Lot A `.dispose()` cleanup between S03 and S04.
- Freesound SFX commercial license clearance (`CC0` / `CC BY`).

---

## 7. Coverage
- **Total Shots in Episode:** `40` (`S01a` through `S10e`)
- **Total QA Sheets Inspected:** `5 / 5` (`qa_sheet_01.jpg` .. `qa_sheet_05.jpg`)
- **Total Panels Inspected:** `40 / 40` (`#01` .. `#40`, zero skipped)
- **Action Progression Strips Inspected:** `8 / 8` (`#04 S02a`, `#09 S03b`, `#10 S04a`, `#16 S05e`, `#20 S06b`, `#29 S08b`, `#33 S09b`, `#37 S10b`)
