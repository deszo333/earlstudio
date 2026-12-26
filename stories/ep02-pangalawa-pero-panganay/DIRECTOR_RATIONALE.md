# EP02 Director's Rationale — *"Pangalawa Pero Panganay"* (Golden Base Reference)

> **Purpose:** Preserve **100% of the creative, technical, framing, acting, audio, and QA thinking** behind EP02 so any future AI model (Neon, Helium, or any brand-new model with zero chat history) can study this episode and **one-shot equal or higher A-tier quality on Attempt #1** — with **ZERO QA findings**.

---

## 1. High-Level Architectural Decisions (Before Touching Code)

1. **Audio-First Shot Sizing (`99.55s` ElevenLabs Female VO + `3.60s` Final Card = `103.27s`):**
   - We transcribed the real ElevenLabs MP3 *first* with `faster-whisper` (`small`, Tagalog), keeping **100% of Trisha's natural pauses intact** (zero pause crushing).
   - Because `qa_env_audit.py` enforces a hard `<= 5.5s` shot cap (`DP-022`), we split the `249` spoken words into **32 crisp spoken shots + 1 silent Final Card shot = 33 shots** (`avg = 3.13s`, `max = 3.96s`). Every single spoken idea gets its own visual beat.
2. **Why 6 Tailored Sets Instead of Reusing 1–2 Stock Sets:**
   - Splitting the bedroom into **`bedroom_night`** (`1:30 AM` blue glare), **`bedroom_rain_mirror`** (`11:45 PM` rain + crossed-out notebook + dim vanity mirror), and **`bedroom_dawn`** (`6:15 AM` golden sunrise + open sash window) alongside **`dining_flashback`**, **`work_desk`**, and **`living_room`** gave each emotional act its own distinct light rig, palette, and prop layout while keeping max set share at **`24%`** (well below the `45%` set-monotony cap).
3. **PBR Texture Cache Deduplication (`3×` Faster Load):**
   - `pbr_textures.js` caches procedural 512×512 maps by `(factory, hex)`. By standardizing wood (`#4a3324`, `#5b3d28`, `#68462f`) and plaster (`#7e939e`, `#d5b999`, `#e3cbb0`) hexes across rooms, startup time dropped ~3× on both VM and Colab workers with zero visual loss.
4. **Gender-Accurate & Story-Accurate Cast (`r6_v4`):**
   - Never rely on `r6_v4` defaults (which give a male baseball cap + varsity jacket!).
   - `narrator_home` / `narrator_mirror`: `hairStyle: 'long_hair'`, `outfit: 'hoodie'` (cozy muted slate-teal).
   - `narrator_work`: `hairStyle: 'long_hair'`, `outfit: 'office_polo'` (tired sage blouse + work lanyard).
   - `nanay`: `hairStyle: 'bun'`, `outfit: 'dress_glam'` (warm plum Filipino house dress).
   - `eldest`: `hairStyle: 'parted'`, `outfit: 'hoodie'` (crimson hoodie, `1.05×` scale).
   - `younger1` / `younger2`: `school_boy` + `parted`, `school_girl` + `pigtails`.
5. **Relaxed & Fitting CC0 Audio (`31` cues = `0.30/s`):**
   - **1 unbroken CC0 piano track** (`sad_emotional_piano/piano_20loop.ogg`, `-23.5 dB` under speech / `-18.5 dB` in gaps) holds the entire emotional spine together.
   - **Ambience arc:** quiet indoor room tone (Scenes 1–3) → subtle night crickets/rain feel (Scene 4) → **real CC0 morning birds** (`amb_morning_0.ogg`) entering right on Scene 5's golden sunrise (`S29`–`S33`).
   - **Sparse, on-screen SFX:** quiet Messenger ping (`S02`), gentle spoon clinks (`S05`/`S07`/`S11`), soft envelope slide (`S12`), subtle keyboard + transfer whooshes (`S13`–`S15`), shopping bag crinkles (`S16`–`S17`/`S20`), soft sighs (`S03`/`S15`/`S24`/`S28`), phone set face-down (`S30`), window sash opening (`S32`).

---

## 2. Per-Scene & Per-Shot (`S01`–`S33`) Director's Rationale

### Scene 1 — The Hook (`S01`–`S04` · `bedroom_night` · `1:30 AM` · Cold Blue Phone Glare)
*Goal: Hook viewers on Frame 0 with sleepless financial dread without saying a word.*

- **`S01_dark_bedroom_hook` (`0.00–3.86s`, `sit_wait`, `exhausted`):** Opens at `t=0.0` (zero spoiler!) in a pitch-black bedroom with slatted blinds, spinning ceiling fan shadow, `1:30 AM` wall clock, and cold blue phone light reflecting onto her tired face.
- **`S02_phone_alert_cu` (`3.86–6.32s`, `head_turn_react`, `exhausted → sad`):** Moves `heroPhoneGrp` into crisp foreground right (`scale 1.38`) so **`₱243.50`**, red **`INSUFFICIENT FOR NEXT BILL (MERALCO)`**, and **`Messenger · Kuya`** are unmistakably legible beside her reacting face + quiet `phone_chime`.
- **`S03_fan_shadow_profile` (`6.32–9.06s`, `think_worry`, `sad`):** Shifts to a 3/4 side-angle profile so the spinning fan overhead and blinds create visual pattern interrupt while she sighs (`sigh` SFX).
- **`S04_weight_of_family` (`9.06–11.98s`, `slump_sway`, `faceFade: sad → heartbroken`):** Slow dolly-in as her posture slumps and her face gradually melts from `sad` into `heartbroken` on *"binagsak yung buong pamilya?"* with a soft single `heartbeat`.

### Scene 2 — The Role Reversal (`S05`–`S12` · `dining_flashback` · Warm Amber Flashback)
*Goal: Instant warm/cool visual contrast showing her sacrificing quietly while the eldest lounges and everyone looks to her.*

- **`S05_dining_rice_egg` (`11.98–14.24s`, `sit_wait`, `sad`):** Warm amber key + swaying pendant bulb + floral oilcloth table; foreground anchors her humble **steaming bowl of plain rice + fried egg with burnt edge** (`spoon_clink`).
- **`S06_eldest_laughing` (`14.24–16.00s`, `sit_wait`, `laugh`):** Dedicated single-subject shot on `eldest` seated comfortably and laughing (switched from `flirt_affair` during v1→v2 QA to eliminate T-pose arms and edge cropping!).
- **`S07_younger_siblings` (`16.00–18.12s`, `shop_admire` + `study_write`, `happy`):** Contrasts the carefree younger siblings (`younger1` + `younger2`) across the table.
- **`S08_serving_the_table` (`18.12–20.90s`, `carry_place` moving `1.6u`, `exhausted`):** Real cross-frame locomotion (`x: -1.75 → -0.15`) as she serves food while `eldest` sits `smug` waiting.
- **`S09_default_person_cu` (`20.90–24.38s`, `think_worry`, `faceFade: exhausted → sad`):** Intimate close-up behind her plain rice/egg bowl anchoring *"default person sa bahay."*
- **`S10_bill_handed_to_her` (`24.38–27.04s`, `nanay: pawn_handover` + `narrator: head_turn_react`):** `nanay` (bun + house dress) extends the bill across the table; narrator turns reluctantly (`cloth_rustle`).
- **`S11_all_eyes_on_her` (`27.04–30.56s`, `eldest` & `younger1: head_turn_react` toward center `narrator: sit_wait`):** Synchronized twin head-turns visually tell *"sa'kin tumitingin"* even on mute!
- **`S12_envelope_slides` (`30.56–34.28s`, `pawn_handover` + `shop_admire`):** Crisp white cash envelope physically slides across the floral oilcloth (`x: -0.58 → +0.56`) into `younger1`'s eager hands.

### Scene 3 — The Cycle of Giving (`S13`–`S21` · `work_desk` Cool Lamp ↔ `living_room` Warm Daylight)
*Goal: Sharp lighting & action contrast between her late-night grind and her idle siblings' spending.*

- **`S13_late_night_desk` (`34.28–37.94s`, `work_type`, `exhausted`):** Cool cyan gooseneck lamp, steaming 3-in-1 coffee mug, green rub-on balm jar, red-circled `PAYDAY` calendar (`keyboard_typing`).
- **`S14_transfers_meralco_tubig` (`37.94–41.10s`, `work_type`, `sad`):** Wave 1 glowing translucent **`MERALCO -₱4,200`** & **`TUBIG BILL -₱850`** cards arc out of the desk (`transfer_whoosh`).
- **`S15_transfers_like_wind` (`41.10–44.24s`, `slump_sway`, `faceFade: sad → exhausted`):** Wave 2 **`GROCERIES -₱3,500`** & **`ALLOWANCE -₱2,000`** dissolve like wind as she slumps (`sigh`).
- **`S16_siblings_sneakers` (`44.24–47.68s`, `eldest: shop_walk` `2.1u` + `younger2: sit_wait`):** Hard cut to bright warm `living_room` open sala (`z = -3.95`, camera `z = +0.22` cleanly past the `z = +0.52` doorway!); `APEX`/`RUN` sneaker boxes & `STYLE`/`MALL` bags fill foreground.
- **`S17_unboxing_shopping_bags` (`47.68–51.36s`, `eldest: spin_twirl` + `younger2: shop_admire`):** `eldest` does a full joyful 360° `spin_twirl` showing off new kicks while `younger2` admires shopping bags (`bag_crinkle`).
- **`S18_back_to_hunched_desk` (`51.36–54.84s`, `work_type`, `sad`):** Brutal emotional whiplash back to the cold late-night desk.
- **`S19_okay_lang_tiis_muna` (`54.84–57.40s`, `fix_hair`, `hopeful`):** Uses `fix_hair` + soft `hopeful` smile to show her convincing herself to keep enduring.
- **`S20_bringing_groceries_home` (`57.40–60.92s`, `carry_place` `1.9u`, `hopeful`):** Walks across open sala carrying groceries home while `younger1` sits idle.
- **`S21_trying_to_save_everyone` (`60.92–64.12s`, `study_write`, `faceFade: hopeful → exhausted`):** Low angle at desk with red payday circles behind her as hope drains back into exhaustion.

### Scene 4 — The Breaking Point (`S22`–`S28` · `bedroom_rain_mirror` · `11:45 PM` · Rain & Mirror)
*Goal: Quiet, devastating emotional collapse culminating in the hollow-eyed mirror confrontation.*

- **`S22_rain_jalousie_headlights` (`64.12–67.10s`, `head_turn_react`, `sad`):** Rain streaks down the jalousie window while `buildLightSweepSystem` sweeps warm amber passing car headlights across her face (`rmDeskGrp` hidden so clear floor!).
- **`S23_crossed_out_notebook` (`67.10–69.66s`, `sit_wait`, `guilty`):** Desk appears cleanly (`show_notebook_hero: true`) displaying the angled open spiral notebook with **`IPON`, `CHECK-UP`, `BAGONG SAPATOS`, `PAHINGA`** crossed out in ballpoint + tear smudge.
- **`S24_hindi_ko_na_kaya` (`69.66–73.62s`, `crouch_cry`, `crying`):** Covers face over the crossed-out notebook (`sigh`, subtle tremble).
- **`S25_walk_to_mirror` (`73.62–77.46s`, `walk_sad` `1.87u`, `exhausted`):** Desk hidden for unobstructed slow defeated walk across the bedroom floor toward the vanity mirror (`footstep_wood`).
- **`S26_mirror_reflection_wide` (`77.46–80.54s`, `slump_sway`, `faceFade: exhausted → heartbroken`):** Framed directly inside the wooden vanity mirror alcove with dim overhead mirror bulb; emotion melts slowly into heartbreak.
- **`S27_mirror_hollow_eyes_cu` (`80.54–83.70s`, `think_worry`, `heartbroken`):** Intimate mirror close-up showing glistening watery lower lids (`heartbeat`).
- **`S28_okay_pa_ba_ako` (`83.70–86.08s`, `head_turn_react`, `faceFade: heartbroken → sad`):** Subtle quiet breath hold keeping her eyes dead-center in the mirror frame (fixed from `kneel_reach` in v1→v2 QA so her head never drops!).

### Scene 5 — The Release & Final Card (`S29`–`S33` · `bedroom_dawn` · `6:15 AM` · Golden Sunrise)
*Goal: Earned emotional exhale — warm morning light, boundaries set, morning birds, cinema ending.*

- **`S29_golden_dawn_rays` (`86.08–89.52s`, `head_turn_react`, `faceFade: sad → neutral`):** Clock jumps to **`6:15 AM`**, golden sunbeams + floating dust motes flood the bedroom, and **CC0 morning birds** enter smoothly as she lifts her head.
- **`S30_phone_facedown` (`89.52–92.62s`, `carry_place`, `determined`):** `dawnDeskGrp` appears cleanly as she places the phone **face-down** on wood (`laptop_slide` thud) — physical symbol of setting a boundary.
- **`S31_walk_to_sunlit_window` (`92.62–95.70s`, `walk` `2.06u`, `faceFade: neutral → hopeful`):** Desk hidden for clean 3/4 cross-camera stride (`0.67 u/s`) across sunlit wood floor toward the window.
- **`S32_open_window_breeze` (`95.70–99.48s`, `open_door`, `faceFade: neutral → hopeful`):** Animated sash window swings wide open (`sashPivot.rotation.y: 0 → -1.15`), rippling curtains & warm sunrise rays wash over her hopeful smile (`door_open` SFX).
- **`S33_final_card` (`99.48–103.27s`, `actors: {}`, `final_card: true`):** Smooth charcoal vignette dissolve over living golden dust motes with centered serif quote (`“Hindi ka masamang anak kung napagod ka na.”`) + Reddit source attribution and zero colliding subtitles.

---

## 3. Mistakes We Caught in EP02 v1→v2 (Never Repeat on Shot #1!)
1. **Never omit `hairStyle` or `outfit` on female characters** (`'long'` wasn't an alias before `DP-024`, causing a baseball cap + varsity fallback). Always verify cast gender silhouettes before running stills!
2. **Always check interior kit wall/door coordinates before placing cameras** (`buildHouseInterior` has a hallway doorway at `z = +0.52`; placing cameras at `z = +3.3` stared straight into the closed door!).
3. **Always enforce `<= 14`-char caption width budgeting** on 78px `earl_bold_gold_pop` subtitles so long Tagalog phrases never clip off the left/right edges.
4. **Toggle bedroom desks off when actors walk/stand in the same floor footprint** so legs never intersect desk geometry.
5. **Pre-calculate 9:16 portrait camera pull-back distance** (`fov 60–68` for 2-actor shots, `z` pulled back `1.3–1.8×` vs 16:9 intuition) so every single shot passes `actor_bbox_cropped` on **Attempt #1**!
