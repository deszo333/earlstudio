# EP01 Concept & Test Plan — *POV ng Anak: "Wala Kang Utang na Loob"*

- **Status:** `draft` *(rough concept & test plan — waiting for user notes before building assets or rendering)*
- **Genre:** Filipino Family Drama / Emotional POV / Cliffhanger
- **Locked Visuals:** `r6_v4` (matte curved Roblox R6) + `faces_v4.js` + `earl_bold_gold_pop` subtitles + `PACING_GUIDE.md`
- **Recommended Split:** **2-Part Mini-Series** (`~45–50s` Part 1 + `~45s` Part 2) for maximum Shorts/TikTok completion & *"Part 2!"* comment surge. *(Option B: single tight `~58s` cut.)*

---

## 1. Suggestions for the `???` Pawned Item (Strongest Emotional Weight)
1. **Singsing / Kwintas ng Nanay ko** *(Recommended — hits hardest emotionally if Mom passed away or left)*
2. **Gintong kwintas ko** *(gift from grandmother / graduation)*
3. **Laptop / cellphone na pinag-ipunan ko** *(relatable modern working-student pain)*

---

## 2. Expanded Rough Script (Raw Tagalog / Taglish — Paced for Retention)

### PART 1 — *"Wala Kang Utang na Loob"* (`~42s`)
| Beat | Time | Narration (Rough Tagalog) | On-Screen Visual (`r6_v4`) | Face / SFX |
| :--- | :---: | :--- | :--- | :--- |
| **Hook** | `0.0–2.5s` | *"Nung bata ako... nahuli ko si Tatay na may kabit."* | Child-height POV peeking past door crack; Tatay hiding glowing phone | `shocked` / `[sfx:boom]` |
| **Setup** | `2.5–7.5s` | *"Akala ko hindi lang siya tapos sa pagkabinata. Pero hanggang paglaki ko... ganun pa rin."* | Quick wipe/time-jump: `child` → `human` (working clothes), Tatay walking out at dusk | `sad` / `[sfx:whoosh]` |
| **Sacrifice** | `7.5–14.5s` | *"Nung nagkatrabaho ako, ako na nagpapa-aral sa mga kapatid ko. Umabot sa point... isinangla ko pa yung **kwintas ng Nanay ko** para may pang-tuition."* | Close-up: handing gold necklace across pawnshop counter → pawn ticket prop | `crying` / `[sfx:chime]` |
| **Turning Point** | `14.5–21.5s` | *"Isang gabi ng sahod ko, hindi muna ako umuwi. Bumili ako ng sarili kong gamit. Hindi ko siya binigyan."* | Warm lit store/bag prop; small rare smile holding shopping bag | `happy` |
| **Conflict** | `21.5–31.0s` | *"Pag-uwi ko, galit na galit siya. Tinapon niya lahat ng damit ko sa labas."* | Night front door! Clothes scattered across wet pavement; Tatay pointing angrily | `angry` + `anger vein` / `[sfx:boom]` |
| **Punch / Cliff** | `31.0–42.0s` | *"Sabi niya: **'Wala kang utang na loob!'** ...Pero ang hindi niya alam, yun na pala yung huling gabing tahimik ang bahay."* | Tight close-up on Anak (`crying`, tremble) looking back at wide-open door → hard cut | `[sfx:powerdown]` |

### PART 2 — *"Hindi Ko Kapatid"* (`~44s` — Strongest Viral Test Clip!)
> *Note: If you want to test **ONE** short video first, **start with Part 2** or the condensed `55s` cut — the twist ending hooks viewers till the very last frame.*

| Beat | Time | Narration (Rough Tagalog) | On-Screen Visual (`r6_v4`) | Face / SFX |
| :--- | :---: | :--- | :--- | :--- |
| **Hook** | `0.0–3.0s` | *"Iniwan ko lang saglit yung bunso kong kapatid kay Tatay. Pag-uwi ko... bukas ang pinto."* | Frame 0: rushing up to wide-open dark front door (`brownout_night` / streetlamp) | `scared` / `[sfx:boom]` |
| **Context** | `3.0–10.0s` | *"Dati isinasama ko siya sa trabaho. Pero pinagsabihan ako ng amo ko. Wala akong choice."* | Flashback tint: tiny `young_sister` holding backpack beside Anak at work | `sad` |
| **Drunk Dad** | `10.0–16.0s` | *"Pagdating ko sa kanto... nakita ko si Tatay. Halos di na makatayo sa kalasingan."* | Streetlamp cone; Tatay slumped swaying near curb + empty bottle prop | `angry` / `shocked` |
| **Search** | `16.0–24.0s` | *"Tumakbo ako papasok. Walang laman ang bahay! Lumabas ako—'May nakita po ba kayong batang babae?'"* | Fast pan inside empty lit room → running back out into street, neighbors shaking heads | `scared` / `[sfx:heartbeat]` |
| **Corner Reveal** | `24.0–33.0s` | *"Hanggang sa kabilang kanto... may bata. Babaeng nasagasaan."* | Red/amber hazard glow ahead; stopped blocky car; silhouette on asphalt | `shocked` (music cuts out!) |
| **The Turn** | `33.0–40.0s` | *"Nanginginig ako. Umiiyak. Hinawi ko siya para makita..."* | Tight trembling close-up on Anak kneeling & reaching down | `crying` (`tremble: 1.0`) |
| **TWIST** | `40.0–44.0s` | *"**HINDI SIYA.** Tumayo ako agad... at naghanap ulit."* | Wide gasp! Not the sister → sudden sprint down dark street toward Part 3 | `[sfx:boom]` + smash cut |

---

## 3. Minimal Asset Plan (Reusing Locked Earl Studio Library)
To test **fast** without overbuilding:

| Asset | Source | Work Needed |
| :--- | :--- | :--- |
| **`anak` (adult protagonist)** | Locked `r6_v4` (`human`) | Swap shirt texture to simple work polo/tee + tired dark hair |
| **`anak_young` (child)** | `r6_v4` scaled `0.76×` | Simple home shirt (follows `CHARACTER_ARCHETYPE_GUIDE.md`) |
| **`bunso` (young sister)** | Locked `r6_v4` (`baby`/`child`) | Pink/yellow dress/tee + pigtail/bow hair |
| **`tatay`** | Locked `r6_v4` (`human`) | Slightly taller (`1.06×`), sando/open shirt + mustache decal |
| **`house_front_door` & `living_room`** | Existing `modular_scene_kit` + `detailed_city_kit` | Add opening front door, scattered clothes prop, simple bed/table |
| **`night_street_corner`** | Existing `detailed_city_kit` | Dark dusk/night lighting + parked blocky car w/ glowing headlights & hazard glow |
| **Props (simple & fast)** | New tiny builders | `glowing_phone`, `pawn_ticket`, `shopping_bag`, `scattered_clothes`, `bottle` |

---

## 4. Phased Test Plan (Strict HITL Gates)
1. **Step 1 — Script Lock:** Pick the `???` pawned item + decide **Part 2 alone (`~44s`)** vs **Full compressed (`~58s`)** vs **Part 1 (`~42s`)**.
2. **Step 2 — Quick Cast & Room Preview Sheet (VM, ~20s):** Render `anak`, `bunso`, `tatay`, and the **night open-door / street corner** shots → you inspect PNG & say **`LOCK`**.
3. **Step 3 — Voice Test (CRITICAL for Emotional Drama):**
   - Option A: **Your own Android voice recording** (best raw crying/shaking Pinoy emotion, ₱0!).
   - Option B: **ElevenLabs expressive Filipino** (via Colab Secret key).
   - *Avoid monotone `edge-tts` for final drama upload (only use for silent timing draft).*
4. **Step 4 — Pre-Encode Contact Sheet:** Numbered `S01`–`S12` middle frames with `earl_bold_gold_pop` captions burned in → get your **`ENCODE`** yes.
5. **Step 5 — Colab Full Render:** Push `production/manifest.json` → tap **Run All** on `colab/runner.ipynb` from your phone → download MP4 from Google Drive!
