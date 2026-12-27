# Earl Studio — Online CC0 SFX Research & Expansion Index

> **License Rule:** Only **verified CC0 / Public Domain** sources are indexed here (zero CC-BY-NC, zero unlicensed grabs).
> **Master Local Beat Guide:** [`assets/audio/SFX_BEATS_INDEX.md`](./SFX_BEATS_INDEX.md) · **Wired Episode Cues:** [`assets/audio/cue_map.json`](./cue_map.json)

## 1. Kaino.dev CC0 1.0 Universal Library (`1,397` Indexed Sounds)
- **Source:** [`https://kaino.dev/library/sfx`](https://kaino.dev/library/sfx) · **License:** `CC0 1.0 Universal`
- **Catalog:** All `1,397` sounds across `21` categories are indexed with story-beat tags (`horror_dread`, `suspense_tension`, `packing_moving`, `paper_letter_diary`, `flashlight_switch`, `doors_locks_hatch`, `footsteps_movement`, `kitchen_dining`, `water_rain_storm`, `tools_workshop`, `phone_modern_ui`, etc.) in [`_kaino_sources.json`](./_kaino_sources.json) and [`SFX_BEATS_INDEX.md`](./SFX_BEATS_INDEX.md).
- **Rate-Limit Polite Batch Ingest (`tools/ingest_kaino.py`):** `kaino.dev` enforces ~55–60 downloads per 7.5-minute window (`HTTP 429 Retry-After: 450`). Pull targeted story beats politely anytime:
  ```bash
  # Example: fetch Horror & Suspense + Household foley (respects 429 automatically)
  python tools/ingest_kaino.py --category "Horror and suspense" --limit 35
  python tools/ingest_kaino.py --category "Household and office" --limit 55
  python tools/ingest_kaino.py --beat paper_letter_diary --limit 30
  python tools/ingest_kaino.py --id hor-creak-01,hor-drone-01,hor-scratch-01,home-box-01,mach-drill-01,move-ladder-01
  ```
- **Highest-Value Kaino CC0 IDs for *Ang Mantsa sa Kisame* (Pts 1–3) & Future PH Stories:**
  - Packing & Moving: `home-box-01/02` (packing tape ripping + box opening), `home-slippers-01/02` (tsinelas on wood floor)
  - Horror & Attic Dread: `hor-creak-01/02/03`, `hor-drone-01/02/03`, `hor-stinger-01/02/03`, `hor-scratch-01/02/03`, `hor-wind-01/02/03`, `hor-heartbeat-01/02/03`, `hor-flicker-01/02/03`, `hor-door-slam-01/02/03`
  - Papers, Switches & Domestic: `home-page-01/02`, `home-paper-01/02`, `ui-journal-page-01/02/03`, `home-switch-01/02`, `home-cup-01/02`, `home-phone-buzz-01/02`, `home-phone-ring-01/02`
  - Stairs, Ladders & Tools: `move-ladder-01/02/03`, `foot-wood-stairs-01/02/03`, `mach-drill-01/02`
  - Ambience Beds (already downloaded locally in `assets/audio/kaino/ambience_beds/`!): `amb-haunted-01/02`, `amb-cave-01/02`, `amb-rain-window-01/02`, `amb-thunderstorm-01/02`, `amb-village-01/02`, `amb-city-01/02`, `amb-cafe-01/02`, `amb-office-01/02`, `amb-night-01/02`

## 2. Verified OpenGameArt CC0 Packs (Already Ingested Locally via `tools/ingest_oga.py`)
16 new CC0 packs ingested in v4.2 (on top of the original 26 OGA packs):
- **Paper & Pages:** `various-paper-sound-effects` (Luckius), `10-book-page-flips` (StarNinjas)
- **Horror & Tension:** `horror-hit-soundpack-1` (psychhead_), `horror-sfx` (TinyWorlds), `horror-breathing` (primbal), `jumpscare-sound` (Orcblood Finegold), `ambient-horror` (techiew)
- **Scratching, Clicks & Foley:** `scrapes` (AntumDeluge), `equipment-click` (LFA), `zippo-click-sound` (dawith), `different-steps-on-wood-stone-leaves-gravel-and-mud` (TinyWorlds)
- **Weather & Water:** `water-drops` (CeoxBlackj), `dripping-water-loop` (Independent.nu), `wind1` (Luke.RUSTLTD), `rain-long-thunder` (WuxiaScrub), `rain-loopable` (Ylmir)

## 3. Verified Freesound.org CC0 Online Shortlist (For `FREESOUND_KEY=... python tools/ingest_freesound.py`)
All entries below were verified **Creative Commons 0 (CC0 / Public Domain)** on Freesound.org:

| Story Beat | Verified CC0 Sound Title | Freesound Author | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Packing Tape** | `PackingTape.wav` | `crookedletter` | Sealing/ripping wide packing tape on moving boxes |
| **Flashlight Click** | `Small_Flashlight_Click_on_Fast.wav` | `Rudmer_Rotteveel` | Crisp mechanical flashlight toggle in dark attic/kisame |
| **Floorboard Creaks** | `Creaking Floorboards` (18-file pack) | `qubodup` | Slow hardwood/ancestral house floorboard creaks |
| **Floorboard Creak** | `Creaking Wood 4 Steps` | `Rudmer_Rotteveel` | Isolated creaking wood steps overhead |
| **Attic Ladder Steps** | `steps on squeeky wooden attic ladder.wav` | `pointnemoprod` | Climbing squeaky wooden attic/kisame ladder |
| **Wooden Stairs** | `Footsteps Wooden Stairs Squeaking 2.wav` | `RutgerMuller` | Nighttime footsteps climbing creaky wooden stairs |
| **Wood / Plywood Crack** | `Wood crack` | `Diramus` | Prying open water-stained ceiling plywood panel |
| **Page Turn / Flip** | `paper sheets flip through turn page nice various.wav` | `kyles` | Flipping yellowed sketches / letters / diaries |
| **Single Page Flip** | `paper flip 1.wav` / `page_turn.mp3` | `gynation` / `sunflora` | Stiff notebook or sketch page turn |
| **Paper Rustle** | `Paper rustle` / `rustling paper.wav` | `halojee` / `keweldog` | Holding trembling sketch sheets |
| **Deadbolt / Metal Latch** | `deadbolt;lock.wav` | `Abir19` | Heavy metal bolt sliding & locking ceiling hatch |
| **Rusty Iron Latch** | `METLFric_Rusty Iron Door Latch Opening And Closing x15` | `harrisonlace` | Heavy rusty metal latch/bolt mechanics |
| **Power Drill** | `Drill` (`sounds/877267`) | `adamdavidsmith` | Mounting metal sliding bolt onto ceiling hatch |
| **Water Drop / Sink** | `Drip, Water Faucet Leak` (`858488`) / `water_drop.aif` (`458849`) | `CHallSmith` / `KevinHilt` | Single slow water drop plink in stainless steel sink |
| **Ceramic Cup / Mug** | `ceramic-cup-sounds` pack (`787265`, `787254`) | `Patitodilluvio` | Ceramic cup/plate clink on wood or saucer |
| **Sub Boom / Riser** | `Scary Riser w/Boom` / `Boom Low Freq` | `SoundEffectsForAll` | Sharp muted sub-boom & horror cliffhanger drop |
| **Horror Strings** | `Dark & Horror SFX` pack (string crescendos) | `MathewHenry` | Faint eerie string swell / dread reveal |
| **Hollow Eerie Wind** | `Eerie Wind` | `BenjaminNelan` | Hollow echoing air draft when opening hidden room |
| **Low Piano Hit** | `Wood, Hit, Inside Piano, Very Low` | `VizAion` | Deep muted low piano dread note |
| **Rain & Distant Dogs** | `Rain (Heavy)_Dogs barking.wav` / `Distant Dog Barking 1_1` | `KaleidacousticsAudio` / `Joao_Janz` | Authentic late-night PH neighborhood storm & askal dogs |
| **Phone Vibrate / Text** | `Phone vibration` / `Typing_Sending_Text_Message.wav` | `Breviceps` / `vcspran` | Modern PH chat/text mystery beats |
