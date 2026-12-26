# Earl Studio — One-Shot Episode Blueprint (Read First Before Building ANY Episode)

> **Purpose:** Single master playbook so **ANY AI model** (Main Creator / Orchestrator such as Neon, or a fresh model with zero chat history) can read this repo, expand a story from its real voiceover MP3, and **one-shot an A-tier episode that passes Independent Adversarial QA on Attempt #1 (`0` findings, `0` polish iterations)** — in **any genre**.
>
> **Mandatory Companion Files (READ BEFORE CODING):**
> [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) · [`ORCHESTRATOR_QA_PROTOCOL.md`](./ORCHESTRATOR_QA_PROTOCOL.md) · [`AGENT_RULES.md`](../AGENT_RULES.md) · [`HANDOVER.md`](../HANDOVER.md) · [`EP02 Director Rationale`](../stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md) · [`EP02 Annotated Scene`](../engine/web/episodes/ep02_pangalawa_scene.js) · [`STYLE_BIBLE.md`](./STYLE_BIBLE.md) · [`assets/audio/README.md`](../assets/audio/README.md)

---

## 1. Pre-Build Thinking Pass (Complete BEFORE Writing Code)

Never jump straight into Three.js geometry. Map the whole short on paper first so every cut earns its screen time:

1. **Story Beats & Emotional Arc:**
   - Write a crisp **hook → escalation → turn → emotional payoff / cliffhanger** arc in the `21–34s` retention sweet spot (see [`guides/PACING_GUIDE.md`](./guides/PACING_GUIDE.md)).
   - Frame `0` (`t = 0.0`) **must** open on `S01` with immediate visual intrigue — **never** a spoiler flash of the ending shot, and never a slow fade from black.
2. **Visual Metaphor Over Literal UI:**
   - **NO literal floating thought or memory bubbles.** Convey guilt, memories, jealousy, or dread visually through real cutaways, close-ups, lighting color shifts, meaningful props (e.g., a `TUITION` envelope beside a glowing laptop), and character acting.
3. **Shot Count & Cut Rhythm:**
   - Target a **`2–3s` median cut rhythm** (`~16+` purposeful cuts for a `25–30s` short) with visual pattern interrupts (location flip, shot-size jump, angle change, or lighting shift).
   - Keep natural **`0.10–0.20s` dramatic breath pauses** on emotional turns — zero dead filler pauses, zero frantic incoherent strobing.
4. **Location Progression & Spatial Logic:**
   - Plan **how the viewer travels** between sets so cuts feel like a real short film, not isolated slides.
   - Reuse and enrich existing kits first ([`interior_sets_kit.js`](../engine/web/environments/interior_sets_kit.js), [`detailed_city_kit.js`](../engine/web/environments/detailed_city_kit.js), [`modular_scene_kit.js`](../engine/web/environments/modular_scene_kit.js), [`fantasy_horror_kit.js`](../engine/web/props/fantasy_horror_kit.js), [`chronoweft_boss.js`](../engine/web/props/chronoweft_boss.js)). If building a new set, follow [`guides/NEW_ASSET_GUIDE.md`](./guides/NEW_ASSET_GUIDE.md) and [`guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md).
5. **Hero Props (Grounded & Readable):**
   - Pick `2–4` recurring visual anchors that carry the plot (e.g., laptop, `TUITION` slip, duffel bag, fire sword, cursed phone, glowing core). Verify every hero prop is textured, grounded on its surface, upright, and clear of the `top: 66–80%` subtitle safe band.
6. **Lighting Mood Per Beat:**
   - Assign a deliberate **warm-vs-cool contrast** per beat (e.g., warm amber interior vs cold blue night exterior; warm desk lamp vs cool monitor spill; harsh red/amber alarm vs deep indigo shadow). Always include a **cool rim light** and soft **facial bounce** so faces stay crisp on phone screens.

---

## 1.5. Anti-C+ Craft Contract (Hard Automated Gates in `qa_env_audit.py`, `DP-022`)

> **Why this exists:** Our first blind one-shot test (EP01 Part 2) passed every basic technical check (`0` solid colors, `0` console errors, `100%` CC0 audio) yet still felt **`C+`** to the user because of slow treadmill walks, a `10.7s` dead shot hold, `44%` generic `idle_talk`/`caught_freeze` poses, `50%` of shots on one street set, and thin episode-specific props. **`qa_env_audit.py` now automatically FAILS all of these.**

1. **Audio-First Shot Count & Hard `<= 5.5s` Shot Cap (`FAIL` if violated):**
   - Lock your voiceover duration **first** (especially with natural-paced Fish Audio!). Plan **`~1 shot per 2.2–3.0s`** (`25s` → `12–16` shots; `55–60s` → **`20–24` shots**).
   - **No single shot may exceed `5.5s`!** Split long emotional lines into multiple beats: speaking MCU → close-up hand/prop insert → listener reaction → angle change.
2. **Real Locomotion — ZERO Treadmills (`FAIL` if violated):**
   - Every `walk` (`> 2.0s`) must travel **`>= 1.10` world units AND `>= 0.50 u/s`** (`walk_sad`: `>= 0.50 u`, `>= 0.30 u/s`).
   - Every `run` / `sprint` must travel **`>= 2.20` world units AND `>= 1.35 u/s`**.
   - **Never cancel motion with a lockstep follow-cam!** Angle the camera **across** the path (3/4 front approach, lateral pass, low angled pan, or stationary anchor with foreground landmarks passing) so movement is unmistakable on screen.
3. **Rich Acting — ZERO Generic Pose Spam (`FAIL` if violated):**
   - Generic fallback actions (`idle_talk` + `caught_freeze`) must stay **`<= 32%`** of all actor slots (EP01 Part 1 golden base is `6.5%`!).
   - Any `12+` shot episode must use **`>= 8` unique expressive actions** (and add custom pose choreography when a beat demands it — e.g., slumped sway, kneeling reach, pouring, holding/throwing a prop).
   - Every visible actor must show live motion (`actorsMoved: true` — even lying/unconscious characters need subtle breathing motion).
4. **Episode-Specific Details & Set Diversity (`FAIL` if violated):**
   - No single set may exceed **`45%`** of shots in a multi-scene episode (unless `"single_location": true` is explicitly set for a true bottle episode).
   - **Never just drop actors into unmodified stock rooms.** Every new episode MUST build **`4–6+` bespoke story props & set-dressing details** (clutter, signage, personal items, foreground silhouettes, practical lights) so the plot reads clearly **even on mute**.
5. **User Fish Audio Workflow (Zero Pause Crushing):**
   - When the user supplies Fish Audio clips, keep their natural pauses intact, stitch to `ep_dir/voice/voiceover.wav` (`44.1 kHz`), transcribe/align with `faster-whisper` (`small`, Tagalog/English) to `ep_dir/voice/timings.json`, and **size your shot list to the real Fish duration**. `engine/build_episode.py` automatically detects and reuses `voice/voiceover.wav` + `voice/timings.json` on Colab.

---

## 1.6. Universal Story-Beat Acting, Emotion & Lighting Toolkit (`DP-023`)

> **Golden Storytelling Rule:** *Every shot must have a concrete visual beat tied directly to the spoken line — a physical gesture, prop interaction, gradual expression fade, outfit change, passing time cue, or triggered lighting event. Never pad a line with generic standing + talking.*

1. **Story-Beat Actions (`engine/web/core/animator.js` — 26 total actions):**
   - **`spin_twirl`** (`opts: turns, dir`): joyful/proud 360° twirl showing off an outfit, victory, or reveal.
   - **`fix_hair`**: both hands lift smoothly to tuck/pat hair, adjust glasses/hat/collar, then lower with poise.
   - **`carry_place`** (`opts: placeAt, moveDist`): walks carrying a prop (pot, tray, gift, briefcase, relic), leans to set it gently down, and straightens up.
   - **`open_door`** (`opts: side`): reaches handle → pulls door open & steps back → stands framed in the open doorway.
   - **`sit_wait`** (`opts: seatDrop, handsOnTable`): grounded seated posture (dining table, bench, desk, bus, waiting room) with natural breathing & glances.
   - **`head_turn_react`** (`opts: reactAt, fromYaw, toYaw, fromPitch, toPitch, seated`): starts downcast/quiet, then turns head + shoulders + eyes on a cue (headlight, knock, voice, threat).
   - **`slump_sway`** (`opts: speed`): heavy exhausted, drunk, wounded, or defeated asymmetric sway.
   - **`kneel_reach`** (`opts: side`): drops to a trembling kneel and reaches out gently (brushing hair, picking up keepsake, checking a clue).
   - *(Plus all existing 18 actions: `walk`, `walk_sad`, `run`, `sneak_peek`, `flirt_affair`, `caught_freeze`, `work_type`, `study_write`, `think_worry`, `pawn_handover`, `clerk_inspect`, `shop_walk`, `shop_admire`, `rage_throw`, `rage_point`, `shock_recoil`, `crouch_cry`, `idle_talk`, and additive `opts.headYaw` / `headPitch` / `bodyYaw`.)*
2. **Gradual Expression Fades (`engine/web/core/faces_v4.js` + `r6_v4.js`):**
   - `14` clean zero-tongue expressions, now including **`hopeful`** (warm soft closed smile) and **`heartbroken`** (drooping brows + glistening waterline + quivering downturn — devastating, zero cartoon waterfalls).
   - **Never snap abruptly on slow emotional reveals!** Use **`evalFaceBlend(spec, rawU, t, words)`** and pass `blendTo` / `blendAmt` into `actor.userData.updateFace(...)` (e.g., `face: "hopeful", faceFade: { to: "heartbroken", word: "kapitbahay", dur: 0.9 }` or `{ to: "sad", start_u: 0.45, end_u: 0.92 }`).
3. **Triggered Lighting, Steam & Time-Passing FX (`engine/web/core/story_fx.js`):**
   - **`buildLightSweepSystem(group, opts)`**: sweeping vehicle headlights through a window, flashlight beam, lightning flash, searchlight, or doorway spill (`update(rawU, active)`).
   - **`buildSteamSystem(group, pos, opts)`**: rising soft steam/smoke/cold-breath wisps (hot food, coffee, kettle, cauldron).
   - **`buildCandleFlickerLight(group, pos, opts)`**: warm organic multi-harmonic candle/lantern/fireplace/torch flicker.
   - **`buildStoryClock(group, pos, opts)`**: PBR-textured wall clock with **`setTime(hours, minutes)`** across cuts (`8:00 → 9:00 → 11:30`) + live ticking second hand!
4. **Hero-Set Staging Option (`"single_location": true`):**
   - One **ultra-detailed hero set** (packed with bespoke story props: signage, name cards, calendar, candles, steam, advancing clock, outfit swap) filmed from **5+ distinct camera setups** (establishing wide, intimate close-up, OTS, cutaway prop insert, outside doorway looking in) is a first-class A-tier pattern! Set `"single_location": true` in `episode.json` when the story intentionally unfolds inside one rich hero set.

---

## 2. Genre-Agnostic Translation Matrix

Apply the **exact same A-tier rigor** regardless of genre — only the set dressing, palette, camera grammar, acting energy, and audio bed change:

| Genre | Sets & Repo Kits | PBR Texture Palette | Lighting & Atmosphere | Camera Grammar | Acting Energy (`animator.js` / `r6_v4`) | Audio Mood (`assets/audio/`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Family Drama** *(EP01 baseline)* | `interior_sets_kit.js` (house, office, dining, pawnshop, mall, porch), `detailed_city_kit.js` | Warm plaster, woodgrain, floral/cotton weave, terrazzo tile, asphalt, brick | Warm tungsten spill vs cool night moonlight; soft facial bounce; gentle halation | MS/MCU/CU alternation, OTS confrontations, quiet low-angle exits, smooth dollies | Subtle weight shifts, `think_worry`, `crouch_cry`, `walk_sad`, word-timed expression flips | `music/sad_emotional_piano`, `music/sad_contemplation`, `ambience/crickets_night`, `ambience/morning`; sparse `sfx/doors`, `sfx/cloth_rustle_bag`, `people/sigh` |
| **Horror / Mystery** | `interior_sets_kit.js` (dimmed/abandoned), `detailed_city_kit.js` (night), `fantasy_horror_kit.js` | Damp concrete, peeling plaster, tarnished metal, wet grime tile, dark oak | Deep indigo ambient, narrow warm/flickering practical pools, strong cyan rim, fog-backed sky dome | Slow creeping push-ins, Dutch tilt accents (`<= 6°`), blocked doorway reveals, high surveillance angles | `sneak_peek`, `shock_recoil`, darting `lookX`/`lookY`, trembling breath, slow head turns | `music/horror_ambient`, `music/suspense_darkest_hour`, `ambience/dark_ambiences`, `sfx/creaky_door`, `sfx/heartbeat`, `sfx/clock_tick`, `people/whisper`, `people/gasp` |
| **Fantasy / Action** | `fantasy_horror_kit.js`, `chronoweft_boss.js`, `detailed_city_kit.js` (courtyard/arena) | Carved stone, worn leather, forged steel (armor/weapons only), embroidered banners, cracked slate | High-contrast hero rim, glowing ember/rune practicals, dust/ash motes, dramatic sky gradient | Dynamic low-angle hero framing, sweeping parallax arcs, tight weapon/visor CUs, impact punch `<= 0.35s` | Decisive anticipation → follow-through swings, wide heroic stances, `rage_point`, secondary cape/hair lag | `music/cinematic_epic`, `music/tense_assault`, `sfx/throwing_whoosh`, `sfx/impacts_breaking`, `sfx/metal_impacts`, `sfx/riser_whoosh`, `people/grunt_effort` |
| **Comedy** | `interior_sets_kit.js` (mall, house, office), `modular_scene_kit.js` | Bright painted siding, crisp linoleum, patterned upholstery, colorful matte signage | Even cheerful daylight/interior bounce, warm key, clean saturated accents, minimal gloom | Snappy whip-timed hard cuts, deadpan static MCU holds, crisp reaction CUs, wide reveal pull-backs | Crisp comedic beats, exaggerated recoil/double-take, brisk speed-coupled walks, `laugh` / `smug` flips | `music/chill_bossa`, `music/chill_loopable`, `ambience/outside`, `sfx/comedy_boing_fx` (sparingly!), `sfx/slap`, `people/cough_clear_throat`, `people/crowd_laughter` |
| **Sci-Fi** | Extended `interior_sets_kit.js` (lab/office core), `detailed_city_kit.js` (night skyline) | Brushed matte composite panels, grated decking, ribbed conduit, glass partitions, soft-weave uniforms | Cool teal/cyan key + amber warning practicals, `PMREM` reflections on glass/floor, volumetric dust | Clean geometric framing, slow lateral track shots, symmetrical corridors, crisp OTS HUD-adjacent shots | Controlled composed posture, focused `work_type`, sharp `caught_freeze`, alert `lookX`/`lookY` scans | `music/suspense_darkest_hour`, `music/chill_loopable`, `ambience/dark_ambiences`, `sfx/ui`, `sfx/clock_tick`, `sfx/phone` |
| **City-Scale Titan** | `detailed_city_kit.js` + `fantasy_horror_kit.js` (`buildCityGiant`) + `chronoweft_boss.js` | Wet asphalt, brick facades, concrete towers, weathered monolith stone, glowing lava fissures | Dramatic twilight/storm sky dome, towering rim silhouettes, skyscraper beacons, grounded contact haze | Extreme low-angle ELS looking up past streetlamps/cars, human-scale foreground anchor, high aerial reveal | Heavy slow-mass limb arcs for titan vs quick panicked scatter for humans; decaying impact punch on footfalls | `music/cinematic_epic`, `music/tense_assault`, `ambience/crowd`, `ambience/outside`, `sfx/impacts_breaking`, `sfx/sting_dramatic_hit`, `people/scream` |

---

## 3. Visual Craft Checklist (Learned From `F → C → A` Iterations)

Every single item below was earned through real rejections on EP01 Part 1 (`DP-001`–`DP-015`). Treat them as non-negotiable defaults:

- **Locked Character Rig (`r6_v4` Matte Curved R6):**
  - Source: [`engine/web/archetypes/r6_v4.js`](../engine/web/archetypes/r6_v4.js) + [`guides/CHARACTER_ARCHETYPE_GUIDE.md`](./guides/CHARACTER_ARCHETYPE_GUIDE.md).
  - `LatheGeometry` rounded-cylinder head, curved face arc, **zero black outlines**.
  - Strict matte finish: **`roughness >= 0.88`**, **`metalness: 0.0`** on every character mesh (**including glasses frames**!).
  - Articulated joints (`elbowL/R`, `wristL/R`, `kneeL/R`, `ankleL/R`, waist, clavicle, `hairPivot`). **Never** leave stiff T-poses or rigid brick limbs.
  - Hair sits cleanly off the forehead dome (**zero scalp z-fighting**); glasses include temple arms; clothing uses painted fabric weave/seam textures.
  - Cached `1024×1024` face canvas per actor updated in-place (`tex.needsUpdate = true`).
- **Locked Faces (`faces_v4` `v4.2+`):**
  - Source: [`engine/web/core/faces_v4.js`](../engine/web/core/faces_v4.js).
  - **ZERO pink tongues** (`#18181f` cavity + `#f8fafc` teeth only).
  - Live `lookX` / `lookY` pupil glances, staggered blinking (even subtle squint pulses during `crying`), and **expression flips timed to exact spoken words** (`display_text` verified).
  - Real lip-sync driven by speaking energy — **zero phantom `talk: 0.25` oscillation on silent actors**.
- **Zero Solid Colors Mandate (Environments, Props & FX):**
  - Every floor, wall, ceiling, baseboard, door, window (sill, mullions, frame, curtains), furniture piece, prop, garment, bag, road, sidewalk, building, and tree **MUST** use cached procedural Canvas PBR textures from [`engine/web/core/pbr_textures.js`](../engine/web/core/pbr_textures.js) (`map` + `bumpMap` + `roughnessMap`).
  - **Mandatory ceilings** on every interior set and **enclosed `+Z` reverse-angle walls** (no open-edge void behind the camera on reverse shots!).
  - **Grounded geometry:** chair legs touching floor, porch iron railings, recessed doors, realistic curbs/roads (no swallowed asphalt or raised manhole pancakes), `enableSetShadows(root)` with `2048×2048` key shadow map + `PMREMGenerator` ambient bounce.
  - Sole exception: tiny genuine emissive LEDs/beacons/sparks (`<= 0.18`) or sky domes/glass shaders tagged `userData.allowEmissiveSolid = true`.
- **Framing, Collisions & Subtitles:**
  - Zero arm/prop/door/chair/counter/glass-bar clipping. Zero self-clipping hands through chests.
  - Handheld bags hang **gravity-stabilized downward** by handles with **upright readable logos**.
  - Hero signage uncropped and unobstructed by vertical bars or blinding lanterns.
  - **Zero frame-0 spoilers:** `t = 0.0` maps strictly to `S01`.
  - Check **full-body bounding box** and face orientation across `start`, `mid`, and `end` frames — no awkward edge cropping or occlusion.
  - Subtitles stay locked to **`earl_bold_gold_pop`** ([`assets/subtitles/styles.json`](../assets/subtitles/styles.json), `73%` safe band). Keep mouths/chins and hero props clear of `top: 66–80%`, and cap chunk length to max `2` words when any Tagalog/long word is `>= 10` chars to prevent stroke-welding.
- **Living World (`updateAmbient(t, rawU)`):**
  - Every set animates visibly in the background: spinning electric fans, ticking clock hands (`clockHandles.secondHand` / `.minuteHand`), passing street traffic, swaying trees, subtle curtains, drifting dust motes, pulsing practical lamps.
  - **Never** fake ambient motion with hidden/invisible motes.
- **Camera Discipline:**
  - **Zero continuous idle camera shake.** Smooth eased moves (`easeInOut`) only.
  - Decaying impact punch (`getImpactShake()` `<= 0.35s` in [`engine/web/core/story_fx.js`](../engine/web/core/story_fx.js)) strictly on real physical impacts (door slam, thrown duffel, punch).
  - Vary shot sizes intentionally across consecutive cuts: `ELS`, `WS`, `MS`, `MCU`, `CU`, `OTS`, low-angle, high-angle.

---

## 4. Relaxed & Fitting Audio Mandate (CRITICAL)

> **User lesson (`DP-015` → `DP-018`):** Over-packed, frantic procedural sound effects feel **messy and exhausting**. Going forward, **calm, cinematic restraint wins**.

1. **Less is more — NEVER spam random SFX.**
   - Every single SFX cue **must** correspond to a **visible on-screen action** (door closing, bag grab, footsteps while walking, phone buzz) or a **genuine emotional beat**.
   - Leave breathing room! Do **not** pad quiet dramatic cuts with artificial filler clicks, whooshes, or harsh stingers.
2. **Always prefer curated CC0 recordings over harsh synth sounds.**
   - Pick real recordings first from [`assets/audio/`](../assets/audio/README.md) (**55 verified CC0 packs / 537 files** across `people/`, `sfx/`, `ambience/`, `music/`, indexed in `_sources.json` and `_freesound_sources.json`).
   - Use procedural generators in [`engine/sfx_and_mix.py`](../engine/sfx_and_mix.py) **only as a fallback** when no fitting CC0 clip exists — never layer harsh synth tones over a calm scene.
   - **Never** add unlicensed or CC-BY-NC audio.
3. **Gentle, mood-matched music + subtle ambience:**
   - Choose one cohesive music mood track from `assets/audio/music/` (e.g., `sad_emotional_piano`, `chill_loopable`, `horror_ambient`) ducked cleanly under dialogue so every spoken word stays effortless to hear.
   - Bed each location with one subtle, realistic stereo ambience loop from `assets/audio/ambience/` (`crickets_night`, `morning`, `outside`, `dark_ambiences`, `crowd`).
4. **Target a calm, cinematic, uncrowded mix:**
   - Loudness **`-14.0 ± 1.0 LUFS`**, true peak **`TP <= -1.2 dBTP`**, dynamic range **`LRA <= 9.0`**, zero clipping, `44.1 kHz` stereo.
   - See [`guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./guides/AUDIO_SFX_AND_MIX_GUIDE.md) for the 4-bus mix architecture.

---

## 5. Mandatory Verification Pipeline (Exact Commands & Order)

Run steps `0–3` **locally in the VM**. **NEVER run a full 24fps MP4 encode locally** — full MP4 encoding runs exclusively on **Google Colab** via `production/manifest.json` and static zero-edit [`colab/runner.ipynb`](../colab/runner.ipynb).

```bash
# 0. Validate governance JSON files
python3 -m json.tool design-system/tokens.json > /dev/null && python3 -m json.tool assets/registry.json > /dev/null

# 1. Build audio + stills + contact_sheet.jpg + qa_start_mid_end_sheet.jpg + qa_env_report.json
python3 engine/build_episode.py --episode <ep_dir> --stills-only --qa-strict

# 2. Audit environment, PBR materials, ceilings, +Z walls, shadows, frustum & living motion
python3 engine/qa_env_audit.py --report <ep_dir>/out/final/qa_env_report.json

# 3. Audit stereo audio mix, loudness, clipping, ambience & display_text alignment
python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
```

*(Note: `engine/qa_audio_audit.py` expects `--episode <ep_dir>/episode.json` as a file path, whereas standalone `engine/sfx_and_mix.py` takes `--episode <ep_dir>` as a directory.)*

4. **Doubtful Visual Inspection (`start` / `mid` / `end`):**
   - Open `out/final/contact_sheet.jpg` **and** individual full-res `start`, `mid`, and `end` stills with `view_file`.
   - Apply [`guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md) — **assume defects exist until proven clean**. Log findings with [`templates/qa_report_template.md`](../templates/qa_report_template.md).
   - Anything below grade **`A`** blocks shipping and Colab queueing.
5. **Full 24fps MP4 Render (Google Colab Only — `DP-016`):**
   - After grade **`A`/`A+`**, update [`production/manifest.json`](../production/manifest.json) with `"workers": "auto"` (number acts as a cap).
   - [`engine/build_episode.py`](../engine/build_episode.py) auto-detects CPU/RAM/VRAM/NVENC (`--gpu auto`, `--encoder auto`, `--workers auto`): uses GPU EGL + `h264_nvenc` when usable, falls back cleanly to SwiftShader + `libx264` on CPU-only machines, and scales workers to `min(CPU, RAM, VRAM)`.
   - **Never edit [`colab/runner.ipynb`](../colab/runner.ipynb).** Push `main` → `production` and let the static notebook run.

---

## 6. One-Shot Pre-Handover Self-Check

Before claiming any episode is ready, verify every answer is **YES**:
1. Did I complete the Pre-Build Thinking Pass (beats, visual metaphor, rhythm, lighting per beat) before writing scene code?
2. Are all sets enclosed (ceilings + `+Z` walls), grounded, shadowed (`2048px`), textured (`0` solid colors), and visibly alive (`updateAmbient`)?
3. Are all characters matte `r6_v4` (`>= 0.88`), articulated, using `faces_v4` `v4.2+` (**zero pink tongues**), with zero clipping and clean framing in `start`/`mid`/`end`?
4. Is the camera completely free of idle shake (impact punch `<= 0.35s` only) and clear of the `73%` `earl_bold_gold_pop` subtitle safe band?
5. Is the audio **calm, cohesive, and free of random/unfitting SFX**, preferring CC0 recordings from `assets/audio/` over harsh synths?
6. Did steps `0–3` pass cleanly, did I visually inspect full-res stills, and is `stories/**/out/` kept untracked?
