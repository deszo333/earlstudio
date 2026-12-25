# Earl Studio — Audio, Music, SFX & Mix Guide

> **Status:** **UPDATED — Relaxed & Fitting Audio Standard**
> **Implementation:** `engine/sfx_and_mix.py`, `assets/audio/cue_map.json`, `engine/tts_edge_draft.py`, audited by `engine/qa_audio_audit.py`.
> **Rule #1:** *Less is more.* Every cue must earn its spot on screen. Clean VO + warm gentle CC0 music + subtle ambience beats noisy SFX spam every single time.

---

## 1. The Relaxed & Fitting Audio Standard

After user feedback on EP01 Part 1 (*"a lot of random sounds that don't even fit that made it so messy... Just make it relax and fit"*), Earl Studio enforces a calm, cinematic, story-first audio mix:

- **Cohesive Music First:** Use **one real CC0 track** that matches the episode's emotional tone (e.g., `sad_emotional_piano/piano_20loop.ogg` for heartfelt family drama), smoothly faded in/out and gently ducked under dialogue. Do NOT splice jarring mood switches every 1.5 seconds or drop harsh 132 BPM sawtooth bass under spoken narration.
- **Restrained Spot SFX (`<= 1.5` cues/sec cap, target `~0.7–1.1` cues/sec):** For a 25s episode, **~18–26 tasteful cues** is ideal. Every cue must match a **real visible action** or a **genuine emotional beat**. Quiet dialogue shots with 0 spot SFX (just VO + gentle piano + room tone) are **good**.
- **Gentle, Non-Distracting Ambience:** Quiet warm room tone or soft low-passed night crickets (`street_night`, `house_porch`). No loud 1 Hz clock ticks, no harsh 120 Hz fluorescent buzz, no busy random keyboard chatter, and no cheesy FM muzak competing with the narrator.
- **Anti-Patterns (DO NOT DO):**
  - ❌ Random `whoosh` on every camera cut.
  - ❌ Stacking `tension_riser` + `shock_stinger` + `boom` on the same word.
  - ❌ Dropping `boom` / `slam` impacts on ordinary dialogue words.
  - ❌ Repeating `heartbeat` 3×, `footstep` 4×, or `cloth_whip` 4× in a single 2-second shot.
  - ❌ Harsh synth stingers or loud alarms over emotional dialogue.
  - ❌ Unlicensed / non-CC0 audio files outside `_sources.json` or `_freesound_sources.json`.

---

## 2. 4-Bus Stereo Mix Architecture (`44.1 kHz`, 2ch)

| Bus | Role | Default Level & Processing |
| :--- | :--- | :--- |
| **1. Voiceover (VO)** | Primary narrative anchor (`fil-PH-AngeloNeural` / ElevenLabs / recorded voice) | Center, HPF 85 Hz, gentle presence EQ (+2.2 dB @ 3.2 kHz), soft de-esser, gentle leveling. Always leads clearly. |
| **2. Music Score** | Real CC0 music track (`audio.music_track` or `cue_map.json["music"]`) | Stereo, gently low-passed (`~4.8 kHz`), smooth fade-in/out (`0.65s` / `1.25s`), ducked softly (`music_gap_gain: 0.30`, `music_vo_gain: 0.15`). Consecutive identical tracks merge seamlessly into one unbroken performance. |
| **3. Scene Ambience** | Gentle room tone or soft CC0 exterior bed (`cue_map.json["ambience"]`) | Quiet stereo beds with `0.35s` crossfades (`ambience_gap_gain: 0.26`, `ambience_vo_gain: 0.14`). Never silent dead air, never distracting. |
| **4. Spot SFX & Foley** | Restrained, story-motivated cues (`cue_map.json["sfx"]` or explicit `file`) | Panned (`-1..+1`) to match on-screen action, subtle room IR reverb, `sfx_bus_gain: 0.40`, soft limiting. Procedural synthesis is **fallback only**. |

---

## 3. Curated CC0 Audio Library (`assets/audio/` + `cue_map.json`)

The library contains **55 verified CC0 packs (537 files)** logged in:
- `assets/audio/_sources.json` (OpenGameArt CC0 packs)
- `assets/audio/_freesound_sources.json` (Freesound CC0 files)

**License Guard:** `engine/sfx_and_mix.py` verifies every library file before mixing. Only files listed in `_sources.json` or `_freesound_sources.json` (or explicitly placed in `assets/audio/user/`) are allowed. Unlisted files are rejected with a warning and recorded in `mix_cue_report.json["license_issues"]`, which fails `qa_audio_audit.py`.

### Using `cue_map.json`
`assets/audio/cue_map.json` maps logical cue names to curated CC0 files with safe loudness/filter defaults:
- **`music`**: maps `music_mood` keys (and `"default"`) to CC0 music tracks.
  - Family drama / heartbreak: `assets/audio/music/sad_emotional_piano/piano_20loop.ogg`
  - Reflective / calm aftermath: `assets/audio/music/sad_contemplation/contemplation.mp3`
  - Light relaxed slice-of-life: `assets/audio/music/chill_loopable/a_chill_fever_0.mp3`
  - Tender childhood memory: `assets/audio/music/sad_music_box/musicbox3_sad_tune.ogg`
  - Serious confrontation: `assets/audio/music/tense_courtroom/courtroom_0.ogg`
- **`ambience`**: maps environment keys (`street_night`, `house_porch`, etc.) to CC0 ambience loops. Unmapped interior keys use the softened, buzz-free procedural room tones in `engine/sfx_and_mix.py`.
- **`sfx`**: maps logical SFX names (`door_creak`, `door_open`, `door_slam`, `slam`, `footstep_wood`, `footstep_tile`, `footstep_pavement`, `footstep_mall`, `cloth_rustle`, `bag_crinkle`, `coin_jingle`, `shop_bell`, `phone_chime`, `sigh`, `heartbeat`, `shock_stinger`, `laptop_slide`, `book_thud`, `duffel_thump`, `stamp_thunk`, `door_latch`) to real CC0 recordings with optional `variants`, `max_dur`, `lp_hz`, `trim_silence`, and `gain`.

### Episode-Level Audio Config (`episode.json`)
```json
"audio": {
  "music_track": "assets/audio/music/sad_emotional_piano/piano_20loop.ogg",
  "music_gap_gain": 0.30,
  "music_vo_gain": 0.15,
  "ambience_gap_gain": 0.26,
  "ambience_vo_gain": 0.14,
  "sfx_bus_gain": 0.40
}
```
You can also specify an explicit `"file"` field on any individual cue inside `sfx_cues` (still validated by the license guard).

### Picking Music & SFX by Genre
- **Family drama / emotional POV:** Single gentle piano track (`sad_emotional_piano`), quiet room tone + soft night crickets, restrained realistic foley (door, footsteps, bag/cloth, single slam on peak anger moment).
- **Slice-of-life / wholesome:** `chill_loopable` or `sad_contemplation`, soft morning/outdoor bed, minimal warm cues.
- **Tension / mystery:** `suspense_darkest_hour` or `tense_courtroom` kept low and ducked; subtle creak/latch/heartbeat instead of loud jump-scare stingers.

---

## 4. Word-Alignment Rule (`display_text` vs `tts_text`)

`engine/tts_edge_draft.py` aligns `timings.json` word timestamps to **`display_text`**, NOT `tts_text`. Any `"word"` anchor in `sfx_cues` or `faceFlips` **MUST match the exact token in `display_text`** (e.g., `"Di"` instead of `"Hindi"`).

---

## 5. CLI Usage & Mandatory Audio QA (`engine/qa_audio_audit.py`)

```bash
# Mix 4-bus stereo WAV (takes episode DIRECTORY path):
python3 engine/sfx_and_mix.py --episode <ep_dir> --timings <ep_dir>/out/audio/timings.json --vo <ep_dir>/out/audio/voiceover.wav --out <ep_dir>/out/audio/mix_final.wav

# Audit mixed WAV (takes episode.json FILE path):
python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
```

| Metric | Target / Hard Pass |
| :--- | :--- |
| **Format** | `44100 Hz`, **2-channel stereo** |
| **Integrated Loudness** | **`-14.0 LUFS`** (`±1.5 LU`, FFmpeg `loudnorm=I=-14:TP=-1.2:LRA=9`) |
| **True Peak** | **`<= -1.2 dBTP`** (`0` clipped samples) |
| **Loudness Range (LRA)** | **`<= 12.0 LU`** (phone-speaker friendly) |
| **Ambience Continuity** | Non-silent warm beds in speech gaps |
| **SFX Density** | **`>= 10` total cues** AND **`<= 1.5` cues/sec** (`0` unresolved) |
| **License Guard** | **`license_verified: true`** (`0` unverified library files) |
| **TTS Alignment** | **`0`** `display_text` vs `timings.json` mismatches |
