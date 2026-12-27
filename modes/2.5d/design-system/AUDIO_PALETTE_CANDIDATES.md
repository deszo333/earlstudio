# Earl Studio — Audio Palette Candidate Shortlist (For 2-Minute Human Audition)

> **Purpose:** Pick **~8–12 tracks** below (just check the boxes or tell me the IDs tomorrow) to lock into `assets/audio/approved_palette.json`.
> All ~480 other tracks (including `acoustic-folk-01.mp3`, `a_chill_fever_0.mp3`, `8bit_20bossa.mp3`, `happy_polka`) will be **hidden from episode authoring agents** so acoustic guitar can NEVER land on a horror story again.

---

## 1. Psychological Horror / Dread (Recommended: Pick 3–4)
| Pick | Suggested ID | Existing CC0 File | Current Role / Notes |
|---|---|---|---|
| [ ] | `horror_drone_01` | `assets/audio/music/horror_ambient/ambient_horror_track01.ogg` | Classic dark horror ambient drone (check phone audibility!) |
| [ ] | `dark_ambient_03` | `assets/audio/kaino/music/dark-ambient-03.mp3` | Kaino dark ambient bed (`omen`) |
| [ ] | `suspense_01` | `assets/audio/kaino/music/suspense-01.mp3` | Kaino eerie suspense (`horror_eerie`) |
| [ ] | `suspense_05` | `assets/audio/kaino/music/suspense-05.mp3` | Kaino rising tension (`rage` / climax) |
| [ ] | `darkest_hour` | `assets/audio/music/suspense_darkest_hour/darkest_20hour_0.mp3` | Moody suspense bed (`suspense_dark`) |
| [ ] | `dungeon_03` | `assets/audio/kaino/music/game-dungeon-03.mp3` | Low dark claustrophobic cue (`tragic_cliff`) |
| [ ] | `stealth_07` | `assets/audio/kaino/music/game-stealth-07.mp3` | Creeping reveal pulse (`dark_reveal`) |
| [ ] | `spooky_waltz` | `assets/audio/music/sad_music_box/musicbox1_spooky_waltz.ogg` | Creepy music box (supernatural/childhood horror only) |

## 2. Grounded Mystery / Tense Memory / Drama (Recommended: Pick 3–4)
| Pick | Suggested ID | Existing CC0 File | Current Role / Notes |
|---|---|---|---|
| [ ] | `solo_piano_01` | `assets/audio/kaino/music/solo-piano-01.mp3` | Restrained melancholy solo piano (`melancholy`) |
| [ ] | `solo_piano_03` | `assets/audio/kaino/music/solo-piano-03.mp3` | Clean neutral solo piano (`default`) |
| [ ] | `solo_piano_09` | `assets/audio/kaino/music/solo-piano-09.mp3` | Tense reflective solo piano (`tense_memory`) |
| [ ] | `sad_piano_loop` | `assets/audio/music/sad_emotional_piano/piano_20loop.ogg` | Emotional family-loss piano (`somber_loss`) |
| [ ] | `contemplation` | `assets/audio/music/sad_contemplation/contemplation.mp3` | Quiet somber reflection (`contemplation`) |
| [ ] | `ambient_03` | `assets/audio/kaino/music/ambient-03.mp3` | Minimal neutral ambient pad (`time_skip`) |
| [ ] | `courtroom_tense` | `assets/audio/music/tense_courtroom/courtroom_0.ogg` | Investigative / interrogation tension |

## 3. Continuous Room-Tone / Ambience Beds (For Ambience-Only Hook Option)
| Pick | Suggested ID | Existing CC0 File | Best For |
|---|---|---|---|
| [ ] | `amb_haunted` | `assets/audio/kaino/ambience_beds/amb-haunted-01.mp3` | Dark interior / garage / attic |
| [ ] | `amb_horror` | `assets/audio/ambience/horror_beds/ambient_horror_0.ogg` | Psychological dread room tone |
| [ ] | `amb_night_crickets` | `assets/audio/ambience/crickets_night/crickets_1.mp3` | PH subdivision night / porch |
| [ ] | `amb_dark_town` | `assets/audio/ambience/dark_ambiences/ambience_1.ogg` | Quiet dusk street / empty driveway |
| [ ] | `amb_office_quiet` | `assets/audio/kaino/ambience_beds/amb-office-01.mp3` | Subtle indoor room tone (kills dead digital silence) |
| [ ] | `amb_village_day` | `assets/audio/kaino/ambience_beds/amb-village-01.mp3` | Normal PH afternoon before the twist |

---

## What We Will Record Per Approved Track in `approved_palette.json`
Once you pick your favorites tomorrow, we will tag each track with:
- `startOffsetSec`: exact second where the mood actually starts (zero 15s empty intro!)
- `loopRangeSec`: clean loop window `[start, end]`
- `hasPercussion` / `hasMelody`: boolean flags (banned under quiet horror narration)
- `phoneAudible`: verified audible on phone speakers (not sub-60Hz rumble only)
- `allowedGenres`: e.g. `["psychological_horror"]`, `["grounded_drama"]`, `["supernatural_dread"]`
