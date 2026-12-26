# Earl Studio (2.5D Mode) — One-Shot Episode Blueprint

> **Purpose:** Master playbook so any fresh AI agent reading ONLY `modes/2.5d/` can expand any story + real voiceover MP3 into an A-tier **2.5D Paper-Cutout-in-3D-World** vertical short (`1080×1920`, `24fps`) across **any genre** on Attempt #1.

---

## 1. Pre-Build Thinking Pass (Before Writing Any Code)
1. **Verify HITL Lock First:** Check [`modes/2.5d/assets/registry.json`](../assets/registry.json) — confirm both `people_style` and `environment_style` are **`locked`** before producing full episodes!
2. **Audio-First Breakdown:** Align real user voiceover (`faster-whisper`, zero pause crushing) → commit `voice/voiceover.{mp3,wav}` + `voice/timings.json` → size shot list to `~1 shot per 2.5–3.3s` (**ZERO shots `> 5.5s`**).
3. **Depth-Layered Composition Plan:** For every shot, deliberately stage **3 real depth planes** so 2.5D feels alive and cinematic (never flat 2D slides!):
   - **Foreground plane (`z` closest to cam):** Chair backrest, table edge, iron gate bars, plant leaves, doorway jamb, or window sill (with subtle foreground depth framing!).
   - **Midground plane (hero action):** Crisp articulated 2D cutout character(s) grounded at `y = 0` with real silhouette shadow + readable story props.
   - **Background plane:** Textured 3D room/barrio/city set with practical lights, swaying trees/bulbs, ticking clock, clouds, or rain streaks.
4. **Zero-Defect Craft Targets:** `>= 8` unique character actions/gestures, `<= 25%` idle poses, `4–6+` bespoke story props, smooth `faceFade` emotional transitions, zero treadmills, zero pink tongues, zero literal bubbles, zero idle shake, `<= 14`-char locked `earl_bold_gold_pop` captions, relaxed CC0 audio (`0.25–0.85 cues/sec`, `-14 LUFS`).

---

## 2. Genre-Agnostic 2.5D Matrix

| Genre | 3D Stage & Depth Props | Lighting & Mood | Cutout Acting | Audio Mood (`assets/audio/`) |
| :--- | :--- | :--- | :--- | :--- |
| **Barrio Horror / Aswang** *(e.g. `@jaonimations`)* | Dirt road, bamboo fence, palm trees, steel front gate, dim hallway, red wooden door, warm porch bulb | Dusk/night teal shadows + warm flickering porch light + long dramatic cutout ground shadows | Wide-eyed `scared`/`shocked` gaze darts, sneaky peek behind gate/door, brisk walk-hop retreat | `music/horror_ambient`, `ambience/crickets_night`, `sfx/creaky_door`, `sfx/heartbeat`, `people/gasp` |
| **Family POV Drama** | Dining table + floral oilcloth + foreground chair, bedroom jalousie window, work desk, golden dawn window | Warm tungsten interior vs cold 1:30 AM phone glow; sunrise beams at resolution | Slumped shoulders, `heartbroken` waterline fade, waving/pointing gestures, gentle head turns | `music/sad_emotional_piano`, `ambience/morning`, `sfx/spoon_clink`, `sfx/cloth_rustle_bag`, `people/sigh` |
| **Comedy / Chismis** | Sari-sari store counter, neighborhood street, bright living room, mall kiosk | Cheerful crisp daylight, clean ink contrast, saturated accent props | Snappy arm pops, comedic double-take squash-and-stretch hop, `smug`/`laugh` flips | `music/chill_bossa`, `ambience/outside`, `sfx/comedy_boing_fx` (sparingly), `people/crowd_laughter` |
| **Fantasy / Action** | Courtyard ruins, glowing portal, foreground rocks/pillars, boss cutout tower | High-contrast rim glow, drifting embers, dramatic sky gradient | Wide heroic arm swings, leaping arcs, dynamic cutout lean + impact punch `<= 0.35s` | `music/cinematic_epic`, `sfx/throwing_whoosh`, `sfx/metal_impacts`, `people/grunt_effort` |
| **Sci-Fi / Mystery** | Symmetrical corridor, glowing consoles, glass partitions, rain skyline | Cool cyan key + amber warning practicals + subtle halation | Alert pupil scans, crisp typing gestures, sudden recoil freeze | `music/suspense_darkest_hour`, `ambience/dark_ambiences`, `sfx/ui`, `sfx/clock_tick` |

---

## 3. Shared Build & Verification Pipeline
2.5D episodes run on the **exact same battle-tested Earl Studio build & Colab pipeline** (`engine/build_episode.py`, `engine/sfx_and_mix.py`, `engine/qa_env_audit.py`, `engine/qa_audio_audit.py`, `production/manifest.json`, static `colab/runner.ipynb`)!
- Every 2.5D stage exposes the exact same hooks: `window.loadEpisodeData(epUrl, tmUrl)`, `window.setFrame(t, skipRender)`, `window.setRenderScale(s)`, and `window.__qaInspectScene(t)`.
- Local VM: `--stills-only --qa-strict` + `qa_env_audit.py` + `qa_audio_audit.py` + visual inspection.
- Full 24fps MP4 encoding: exclusively on Google Colab via `production/manifest.json` (`workers: "auto"`).
