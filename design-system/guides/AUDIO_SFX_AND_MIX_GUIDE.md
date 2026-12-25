# Earl Studio — Audio, SFX, Foley & Mix Masterpiece Guide

> **Status:** **LOCKED (`DP-015`)** — Every video ships with a **cinematic 4-bus stereo soundtrack** (`44.1 kHz`, 2ch), never flat mono TTS over 6 generic beeps!
> **Implementation:** `engine/sfx_and_mix.py`, `engine/tts_edge_draft.py`, audited by `engine/qa_audio_audit.py`.
> **Zero extra dependencies:** Pure `numpy`, `scipy`, `soundfile`, and `ffmpeg` (all already installed in static Colab Cell 2).

---

## 1. 4-Bus Stereo Mix Architecture (`44.1 kHz`, 2ch)

| Bus | Role | Spatial / Processing Notes |
| :--- | :--- | :--- |
| **1. Voiceover (VO)** | Primary narrative anchor (`fil-PH-AngeloNeural` draft / ElevenLabs / recorded voice for final uploads) | Center, high-passed, crisp presence, internal dead-silence compression preserving `0.10–0.20s` dramatic breath beats before twists. |
| **2. Dynamic Music Score** | Emotional harmonic arc (`music_mood` per shot — **never** a single static flat sine pad!) | Stereo pad/chime/pulse motifs ducked gently under VO; brief **`0.20–0.35s` pre-twist silence drop** right before major reveals. |
| **3. Layered Scene Ambience** | Continuous acoustic room tone & world life (`ambience` per shot) | Full stereo beds cross-faded cleanly (`120–250ms`) on every set change; gentle ducking under VO; **never silent dead air!** |
| **4. Spot SFX & Foley** | Physical cause-and-effect + dramatic hits (`sfx_cues` per shot) | Stereo panned (`pan: -1.0..+1.0`) to match on-screen actor/prop positions, subtle synthetic room IR reverb (`scipy.signal.fftconvolve`), soft bus limiting. |

---

## 2. Always-On 7-Set Ambience Bed Specifications

Every shot in `episode.json` declares `"ambience": "<set_key>"` so the world sounds continuously alive:

| Set Key | Acoustic Signature (Procedural Stereo Recipe) |
| :--- | :--- |
| **`house_interior`** | Warm low room tone (LP brown/pink noise), faint floorboard hum, distant muffled TV murmur, rhythmic **wall clock tick-tock** (`1 Hz` — crisp during awkward silence!). |
| **`street_night`** | Night exterior air wash, stereo **crickets** (`4.2–4.8 kHz` AM chirp pairs), subtle electric wire hum, distant passing motorcycle/car doppler whoosh. |
| **`office_workplace`** | **Fluorescent buzz** (`120 Hz` + faint `240/360 Hz` harmonics), HVAC air-conditioner steady hiss, muted stereo **background BPO keyboard chatter & mouse clicks**. |
| **`study_dining`** | Warm quiet home tone, rhythmic **electric stand fan whir** (blade-pass AM noise synced to spinning fan), soft evening crickets outside window. |
| **`pawnshop`** | Small enclosed shop tone, faint AC hum, slower/heavier clock tick, muffled street traffic outside front glass. |
| **`mall_store`** | Bright airy retail wash, soft muffled **crowd murmur**, gentle upbeat **mall chime/muzak pulse** (warm Rhodes-like chord shimmer). |
| **`house_porch`** | Cool night breeze (swept BP noise), **crickets** (pulled down during rage, exposed in cliffhanger silence), low porch-lantern hum, optional distant dog bark. |

---

## 3. Surface-Matched Footsteps (Synced to Walk Stride)

Always match footstep timbre to the visible floor material and character weight/pace:
- **`footstep_wood`** — Hollow low-mid resonant tap + subtle board creak (`house_interior`, `study_dining`).
- **`footstep_tile`** — Crisp hard click + brief bright tail (`pawnshop`, ceramic floors).
- **`footstep_pavement`** — Dry asphalt/concrete scuff + aggregate crunch (`street_night`, `house_porch`).
- **`footstep_mall`** — Bouncy, slightly glossy terrazzo tap with tiny high-shelf sheen (`mall_store`).
- *(Bonus variants: soft tiptoe sneak taps, backward shock scuff, heavy angry floor stomp.)*

---

## 4. Complete Procedural SFX, Foley & Alias Catalog (`57` Generators + `8` Aliases)

Never limit yourself to the few examples mentioned in a prompt — **every visible physical action gets realistic cause-and-effect audio.** Every single cue name below exists verbatim in `engine/sfx_and_mix.py` (`SFX_REGISTRY` = `57`, `SFX_ALIASES` = `8`):

- **Classics (6):** `boom`, `whoosh`, `chime`, `slam`, `powerdown`, `heartbeat`
- **Doors (5):** `door_creak`, `door_open`, `door_slam`, `door_latch`, `door_knock`
- **Footsteps (5):** `footstep_wood`, `footstep_tile`, `footstep_pavement`, `footstep_mall`, `footsteps` *(supports `surface: "wood|tile|pavement|mall"`, `count`, `dur`)*
- **Books, Paper & Office (10):** `book_throw`, `book_thud`, `page_flip`, `paper_rustle`, `pen_write`, `keyboard_typing` *(supports `dur`, `enter_end`)*, `mouse_click` *(supports `count`)*, `chair_creak`, `printer_whir`, `fluorescent_flicker`
- **Clothes, Bags & Objects (8):** `cloth_whip`, `cloth_thud`, `cloth_rustle`, `duffel_thump`, `bag_crinkle`, `laptop_slide`, `glass_tap`, `glass_shatter`
- **Pawnshop, Mall & Phone (9):** `shop_bell`, `stamp_thunk`, `cash_count` *(supports `count`, `dur`)*, `coin_jingle` *(supports `count`, `dur`)*, `pos_beep`, `receipt_tear`, `phone_chime`, `phone_tap`, `phone_vibrate`
- **Reactions & Atmosphere (14):** `gasp`, `sigh`, `sniffle`, `shock_stinger`, `tension_riser` *(supports `dur`)*, `clock_tick`, `dog_bark_far`, `motorcycle_doppler` *(supports `dur`)*, `rain_swell` *(supports `dur`)*, `thunder_distant` *(supports `dur`)*, `alarm_beep` *(supports `dur`)*, `siren_far` *(supports `dur`)*, `crowd_gasp`, `sparkle_chime`
- **Aliases (8):** `coins_drop` → `coin_jingle`, `footstep` → `footstep_pavement`, `keyboard_type` → `keyboard_typing`, `paper_tear` → `receipt_tear`, `rain_bed` → `rain_swell`, `riser` → `tension_riser`, `sparkle` → `sparkle_chime`, `stinger` → `shock_stinger`

*(Use only the verified generators and aliases above — do not invent unlisted cue names. For example, use `book_thud`, `chair_creak`, `door_latch`, `duffel_thump`, `cloth_thud`, `stamp_thunk`, `motorcycle_doppler`, or `bag_crinkle` instead of ad-hoc names.)*

---

## 5. `episode.json` Shot Schema, `faceFlips` & Word-Alignment Rule

Standalone CLI contracts (invoked automatically by `engine/build_episode.py`):
```bash
# Mix 4-bus stereo WAV (takes episode DIRECTORY path):
python3 engine/sfx_and_mix.py --episode <ep_dir> --timings <ep_dir>/out/audio/timings.json --vo <ep_dir>/out/audio/voiceover.wav --out <ep_dir>/out/audio/mix_final.wav

# Audit mixed WAV (takes episode.json FILE path):
python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
```

Exact per-shot schema inside `episode["shots"][i]`:
```json
{
  "id": "S12_payday_admire",
  "start_line": "L12",
  "end_line": "L12",
  "set": "mall_store",
  "mood": "bright_mall",
  "ambience": "mall_store",
  "music_mood": "omen",
  "fov": 62,
  "impact": 0,
  "cam_from": { "pos": [0.55, 2.46, 3.45], "look": [0.0, 2.15, -1.65] },
  "cam_to":   { "pos": [-0.20, 2.38, 2.85], "look": [0.0, 2.16, -1.65] },
  "actors": {
    "anak_casual": {
      "pos": [0.0, 0, -1.65], "rot_y": 0.08,
      "face": "happy", "action": "shop_admire", "prop": "bags", "speak": true,
      "faceFlips": [{ "word": "Di", "face": "determined", "offset": -0.04 }]
    }
  },
  "sfx_cues": [
    { "type": "bag_crinkle", "at": "start", "offset": 0.12, "gain": 0.34, "pan": -0.22 },
    { "type": "pos_beep", "word": "gusto", "offset": 0.0, "gain": 0.32, "pan": -0.35 },
    { "type": "receipt_tear", "word": "gusto", "offset": 0.22, "gain": 0.28, "pan": -0.30 },
    { "type": "tension_riser", "at": "end", "offset": -0.45, "dur": 0.45, "gain": 0.40, "pan": 0.0 }
  ]
}
```
- **`set`**: scene kit room key (`house_interior`, `street_night`, `office_workplace`, `study_dining`, `pawnshop`, `mall_store`, `house_porch`).
- **`mood`**: visual lighting/grade preset for the shot renderer (e.g. `warm_dim`, `bright_mall`, `night`).
- **`ambience`** (`7` stereo beds): `house_interior`, `street_night`, `office_workplace`, `study_dining`, `pawnshop`, `mall_store`, `house_porch` *(auto-defaults to `set` if omitted)*.
- **`music_mood`** (`10` stereo score states): `tense_memory`, `melancholy`, `time_skip`, `grinding`, `warm_hope`, `somber_loss`, `payday_bright`, `omen`, `rage`, `tragic_cliff`.
- **`sfx_cues`**: word-anchored (`"word"`, optional `"word_occurrence"`, `"offset"`), shot-relative (`"at": "start"|"end"|"mid"`, `"offset"`), or direct (`"time"`). Optional modifiers: `"gain"`, `"pan"` (`-1..+1`), `"pitch"` (`0.5..2.0`), `"dur"`, `"count"`, `"surface"`, `"enter_end"`, `"space"`, `"reverb"`.
- **`faceFlips`**: `{ "word": "<display_text_word>", "face": "<expr>", "offset": -0.04, "eyeX": ... }` — **must match a word inside the shot's time window!**
- **`display_text` vs `tts_text` word-alignment rule (CRITICAL!):** `engine/tts_edge_draft.py` aligns `timings.json` word timestamps to **`display_text`**, NOT `tts_text`. Therefore, any word anchor in `sfx_cues` or `faceFlips` **MUST use the exact `display_text` token** (e.g., use **`"Di"`**, NOT `"Hindi"`, when `display_text` reads `"Di ko siya binigyan."` even if `tts_text` says `"Hindi"`!).
- **Zero Dry Shots:** Every shot MUST have ambience + at least 1–4 meaningful action/foley cues matching what happens visually. Never leave dramatic cuts completely dry!

---

## 6. Breath Pauses & Pacing Synergy

- **Avoid crushed zero-gap walls** before major impacts: insert **`0.10–0.20s` dramatic breath pauses** (`gap_after`) before key reveals, slams, or twist lines so foley hits (`shock_stinger`, `door_slam`, `gasp`, `laptop_slide`) land cleanly without swallowing consonants.
- Pair with a **`0.20–0.35s` music silence drop** before horror/betrayal reveals.
- Keep `tts_text` and `display_text` cleanly mapped in `engine/tts_edge_draft.py` so subtitles display the exact intended Tagalog/English wording (and match all `faceFlips`/`sfx_cues` word anchors to `display_text`).

---

## 7. Mastering Targets & Mandatory Audio QA (`engine/qa_audio_audit.py`)

| Metric | Target / Hard Pass |
| :--- | :--- |
| **Format** | `44100 Hz`, **2-channel stereo** |
| **Integrated Loudness** | **`-14.0 LUFS`** (`±1.0 LU`, FFmpeg `loudnorm=I=-14:TP=-1.2:LRA=9`) |
| **True Peak** | **`<= -1.2 dBTP`** (zero clipping / overs!) |
| **Loudness Range (LRA)** | **`<= 9.0 LU`** (phone-speaker friendly) |
| **Ambience Continuity** | Zero dead-silent gaps between cuts; cross-fades smooth |
| **Cue Density** | High foley coverage across **every** shot (`>= 25` total, `0` dry cuts) |
| **TTS Alignment** | `0` `display_text` vs `timings.json` mismatches |

*(EP01 Part 1 v4 R2 stats verified: `92` cues, `-13.8 LUFS`, `-1.6 dBTP`, `LRA 4.3 LU`, `0` clips, `0` unresolved cues, `0` dry shots, `0` TTS alignment mismatches; status `m6_r3_pending_final_signoff`.)*

Run before shipping or queuing Colab:
```bash
python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
```
Any clipping, mono-only mix, missing bed, unresolved cue, alignment mismatch, or out-of-spec loudness **fails QA**.
