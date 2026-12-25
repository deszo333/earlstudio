# Earl Studio — Social Media Retention Pacing Guide (Locked Standard)

Built from 2026 short-form retention research (TikTok, YouTube Shorts, Reels) and viral Roblox story benchmarks. Every episode script & shot list in `stories/` MUST pass these pacing checks before Colab encoding.

## 1. The Optimal Length Targets (2026 Data)
- **Peak Completion Sweet Spot:** **`21–34 seconds`** (~72% avg completion rate vs ~54% on 30–60s clips).
- **Story / Micro-Drama Arc:** **`35–55 seconds`** (only when every single beat escalates curiosity or tension).
- **Never pad:** End the instant the payoff/twist lands.

## 2. Anti-Scroll Hook Architecture (`0.0s – 3.0s`)
- **Frame `0.00s` (No Breath Pause!):** First spoken word starts at `<= 0.05s`. Zero silent intro, zero slow fade-in, zero logo bumper.
- **0.0–0.5s — Pattern Interrupt:** Open in motion (tight angle, action prop, glowing counter, monster silhouette, or shocked face — never an empty wide shot or back of a head).
- **0.5–1.5s — Incomplete Visual Curiosity:** Show the *weird thing* immediately while the narrator states the premise/conflict.
- **1.5–3.0s — Direct Promise / Stakes:** Lock the viewer's question (*"what happens next?"*). Videos holding `70–85%` past 3s earn **~2.2× more views**.

## 3. Pattern Interrupt Cadence (Keep Thumbs From Scrolling)
- **Hard Visual Reset every `2.0–3.0 seconds`:** Cut angle, change shot size (Wide ↔ Medium ↔ Reaction Close-Up), swap expression (`faces_v4.js`), trigger a prop/VFX pop, or shift camera speed.
- **Never hold a static camera `> 3.5 seconds`:** Even during dialogue, add subtle slow push-in (`+8–12%` zoom) or micro head/eye movement (`blink`, `talk`, `eyeX`).
- **Audio Resets:** Layer subtle SFX (`whoosh`, `pop`, `chime`, `boom`, `riser`, `powerdown`) on major beat flips. Cut music briefly for `0.2–0.35s` right before a horror/drama reveal so the line hits hard.

## 4. Narration & Gap Timing
- **Zero dead air:** Trim leading/trailing silence on every TTS/voice line. Inter-sentence gaps: **`0.08–0.14s`** (dramatic twist pause max **`0.25–0.35s`**).
- **Brisk conversational cadence:** Keep sentences short (`5–10 words`) so captions flash cleanly every **`0.6–1.1s`**.
- **Voice quality rule:** Never ship monotone `edge-tts` for final uploads — use **ElevenLabs** (Colab Secret key) or **your own Android voice recording** w/ compression & `-14 LUFS` normalization.

## 5. Subtitle Sync Rules (`earl_bold_gold_pop`)
- **Locked style:** [`assets/subtitles/styles.json`](./../../assets/subtitles/styles.json) — Heavy bold uppercase white sans-serif, thick black outline (`14px`), **active spoken word in warm gold `#FFD83D`**, max **`2–3 words`** at **`73%` vertical height** (above TikTok/Shorts UI buttons).
- **Sync tolerance:** Active word highlight switches within **`±50ms`** of the spoken word boundary.

## 6. Payoff & Replay Loop Ending
- Final twist/punchline = **`2–7 words`**, smash-cut cleanly or loop visually back into frame 1's premise for rewatches.
