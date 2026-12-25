# Earl Studio — Universal Style Bible (A-Tier Masterpiece Standard)

> **Status:** **LOCKED (`r6_v4` + Masterpiece v4 Bar)** — Updated `2026-12-25` (`DP-015`–`DP-018`).
> **One-Shot Master Playbook:** [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./ONE_SHOT_EPISODE_BLUEPRINT.md)
> **Machine-Readable Tokens:** [`design-system/tokens.json`](./tokens.json)
> **Prompt & Critique History:** [`design-system/USER_ITERATION_HISTORY.md`](./USER_ITERATION_HISTORY.md)

Every character, room, exterior street, prop, vehicle, VFX element, sound cue, and subtitle in Earl Studio **MUST** automatically inherit this locked standard without waiting for the user to repeat it. A render below **A-tier** is rejected by the Doubtful QA Gate before shipping or queuing Colab.

---

## 1. Locked Visual DNA — `r6_v4` (Matte Curved Roblox R6)

| Attribute | Locked Value | Enforcement / Source |
| :--- | :--- | :--- |
| **Archetype & Rig** | Articulated classic Roblox R6 (`r6_v4`) with optional internal `elbowL/R`, `wristL/R`, `kneeL/R`, `ankleL/R`, clavicle shrug, hip tilt, and `hairPivot` secondary motion | `engine/web/archetypes/r6_v4.js` |
| **Head Silhouette** | Rounded curved cylinder built with **`LatheGeometry`** (36 radial segments, softly domed top/bottom rims) — **never** a raw square box head | `createRobloxHeadGeometry()` |
| **Face Decal Arc** | Curved `CylinderGeometry` overlay (`1.88 rad`, `headH * 0.78`) hugging the rounded head seamlessly | `createBoldFaceArc()` |
| **Surface Finish (Characters)** | **Soft matte — zero plastic shine:** `roughness >= 0.88` (default `0.90` skin, `0.92` cloth, `0.94` hair/cap; **no exceptions**, including glasses frames!), `metalness: 0.0` | Automated check in `window.__qaInspectScene()` |
| **Clothing & Hair** | Wrapped painted 2D canvas clothing textures (flannel, denim, varsity, ID lanyard, collars, seams, zippers) + layered sculpted hair **clear of the forehead dome** (zero scalp z-fighting speckles!) | `r6_v4.js` |
| **Face Texture Caching** | One cached `1024×1024` offscreen `<canvas>` per actor updated in-place (`tex.needsUpdate = true`), never recreated/disposed per frame | `r6_v4.js` |
| **No Black Outlines** | Zero inverted-hull cel outlines on characters (removed in `DP-006`) | Locked |
| **Scale Grid** | Adult `human = 3.05` (`1.0×`), `baby = 0.60×`, `child = 0.76×`, `dwarf = 0.68×` (wide `1.24×`), `door = 3.85`, `ceiling = 5.2` | `tokens.json` `scale_grid` |

*For monsters, gods, demons, and armored bosses:* follow [`guides/BOSS_AND_MONSTER_GUIDE.md`](./guides/BOSS_AND_MONSTER_GUIDE.md) (`@Chronoweft`-style layered armor, crown/horns/halo, glowing chest emblem, visor slits; metallic trim allowed strictly on armor/weapons/gems).
*For any new humanoid/fantasy race:* follow [`guides/CHARACTER_ARCHETYPE_GUIDE.md`](./guides/CHARACTER_ARCHETYPE_GUIDE.md).

---

## 2. Locked Face Standard — `faces_v4` (`v4.2+`)

- **ZERO pink tongues anywhere.** Mouths use only crisp dark cavities (`#18181f`) and clean classic white upper teeth (`#f8fafc`). Never introduce pink tongue fills (`#f472b6`, `#fb7185`, etc.).
- **Big, readable `@PetersGang`-scale bold features** spanning ~70% of the curved face arc width, crisp on phone screens.
- **Supported expressions:** `neutral`, `happy`, `sad`, `crying`, `guilty`, `angry`, `shocked`, `scared`, `determined`, `exhausted`, `smug`, `laugh`.
- **Live facial acting every frame:** staggered blinking (even subtle squint pulsing during `crying`), live `lookX`/`lookY` pupil glances on `guilty`/`shocked`/`scared`/`neutral`, word-timed mid-shot expression flips, real speech lip-sync driven by speaking energy — **zero phantom `talk: 0.25` oscillation on silent actors!**

---

## 3. Zero Solid Colors Mandate (Environments, Props & FX)

> *"The background is just there. Not alive. Some even have plain colors. Didn't I want originally that all background all element in the environment to be so detailed?"* — User (`DP-015`)

- **HARD RULE:** **ZERO** plain untextured solid-color `MeshStandardMaterial({ color })` or `MeshBasicMaterial({ color })` on **any** floor, wall, ceiling, wainscoting, baseboard, crown molding, door, window pane/frame, curtain, cabinet, furniture piece, shelf item, clothing rack, flying garment, shopping bag, handheld prop, building facade, roof, sidewalk, road, or tree.
- Every structural surface, prop, and exterior element **MUST** use cached procedural Canvas PBR textures from `engine/web/core/pbr_textures.js` (`map` + `bumpMap` + `roughnessMap`, `anisotropy = 4`, `RepeatWrapping`, `SRGBColorSpace` on albedo `map`, linear on bump/roughness).
- **Stylized tactile balance (no clashing realism):** Keep wall/wood/fabric/concrete roughness harmonious with matte `r6_v4` characters (`0.72–0.96`), reserving controlled sheen (`0.35–0.75`) strictly for mall terrazzo tile, wet asphalt puddles, window glass, and metallic hardware.
- **Sole exception:** Tiny genuine emissive LEDs, lamp filaments, aviation beacons, or sparks (max dimension `<= 0.18`), or full sky domes/glass shaders, explicitly flagged `userData.allowEmissiveSolid = true`.
- Full architectural & living-motion requirements live in [`guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md).

---

## 4. Storytelling Prohibitions (User-Locked)

1. **NO literal thought / memory bubbles.** Show internal memories, guilt, or dreams visually through real cutaways, close-ups, lighting shifts, props, and character acting — never floating comic/3D thought bubbles over heads.
2. **NO continuous camera shake / idle handheld jitter.** Cameras glide smoothly; ONLY genuine physical impacts (door slam, thrown duffel thud, sudden rage punch) may invoke `getImpactShake(kind, localT, dur)` with a fast decaying envelope (`<= 0.35s`), returning exact `0` otherwise.
3. **NO static PowerPoint slides.** Every set runs `group.userData.updateAmbient(t, rawU)` and every character follows JT-animation principles ([`guides/ANIMATION_AND_ACTING_GUIDE.md`](./guides/ANIMATION_AND_ACTING_GUIDE.md)).
4. **NO hollow 6-beep audio AND NO frantic/random SFX clutter.** Follow the **Relaxed & Fitting Audio Mandate** (`DP-017`/`DP-018`): less is more — every cue must match a visible action or genuine emotional beat. Always prefer curated **CC0 recordings** from [`assets/audio/`](../assets/audio/README.md) (`people/`, `sfx/`, `ambience/`, `music/`) over harsh procedural synths, paired with gentle mood-matched ducked music, subtle stereo ambience, and `-14 LUFS` mastering ([`guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./guides/AUDIO_SFX_AND_MIX_GUIDE.md)).

---

## 5. Lighting, Shadows & Filmic Post-Grade

- **3-Point + Cool Rim + Soft Facial Bounce:**
  - Warm key light (`castShadow = true`) paired with cool rim light (`#8ec5ff`–`#90ccff`) separating dark hair/shoulders from backgrounds, plus a gentle low-intensity facial bounce so close-ups never turn muddy or sickly gray (especially under fluorescent office light).
  - Warm-vs-cool emotional contrast: warm amber hallway spill vs cold moonlight blue on heartbreak/night exteriors; warm desk lamp balancing cool monitor glow in overtime scenes.
- **Shadow Quality:** Key shadow map **`2048×2048`**, frustum tightly fitted per set (`±10` interior, `±18` street), `bias = -0.0004`, `normalBias = 0.025`, and `enableSetShadows(root)` applied across every interior & exterior set.
- **Subtle Ambient Bounce (`PMREMGenerator`):** Lightweight procedural environment map (`scene.environment`, low intensity `0.25–0.40`) so glass, terrazzo floors, puddles, and metal trim feel physically seated without making matte `r6_v4` characters glossy.
- **Filmic Atmosphere & Post-Grade:** Procedural sky dome (indigo gradient, moon, twinkling stars, drifting clouds — never a solid flat fog color behind skylines), subtle `#grade` emotional tint arc, soft `#vignette`, gentle `#cut-flash` dip on hard resets, subtle animated **film grain (~3%)**, and restrained **halation** behind bright practical bulbs/signs.

---

## 6. Locked Subtitles — `earl_bold_gold_pop`

- **Single source of truth (DO NOT ALTER):** [`assets/subtitles/styles.json`](../assets/subtitles/styles.json)
- Heavy bold uppercase Montserrat Black `900`, max `3` words / `1` line, white `#ffffff`, active spoken word warm gold `#ffd83d` (`scale: 1.06`), danger emphasis `#ff4d3d`, stroke `14px` `#0b0b0f`, positioned at **`safe_zone_top_percent: 73`** (`±50ms` word sync tolerance).
- **Mandatory framing rule:** No actor's mouth/chin, key storytelling prop (e.g. `TUITION` envelope), or critical sign text may sit inside the `top: 66–80%` subtitle safe band.

---

## 7. Mandatory Companion Guides (All Enforced Together)

- [`ONE_SHOT_EPISODE_BLUEPRINT.md`](./ONE_SHOT_EPISODE_BLUEPRINT.md) — **Read first** before any episode (pre-build thinking pass, 6-genre matrix, visual checklist, relaxed CC0 audio mandate, exact CLI pipeline).
- [`guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md) — Architectural shells, mandatory ceilings, PBR textures, grounded props, living ambient motion.
- [`guides/ANIMATION_AND_ACTING_GUIDE.md`](./guides/ANIMATION_AND_ACTING_GUIDE.md) — JT-animation 6 principles, articulated `r6_v4` rig, foot-slide prevention, pure `t`-driven acting, camera discipline.
- [`guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./guides/AUDIO_SFX_AND_MIX_GUIDE.md) — 4-bus stereo mix, CC0 audio library priority, ambience beds, `-14 LUFS`.
- [`guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md) — Doubtful adversarial QA checker, automated checks, start/mid/end full-res visual inspection, F–A+ blocking rubric.
- [`guides/PACING_GUIDE.md`](./guides/PACING_GUIDE.md) — `21–34s` retention sweet spot, frame-0 hook, `2–3s` resets, `0.10–0.20s` breath pauses.
- [`guides/NEW_ASSET_GUIDE.md`](./guides/NEW_ASSET_GUIDE.md) · [`guides/CHARACTER_ARCHETYPE_GUIDE.md`](./guides/CHARACTER_ARCHETYPE_GUIDE.md) · [`guides/BOSS_AND_MONSTER_GUIDE.md`](./guides/BOSS_AND_MONSTER_GUIDE.md).

---

## 8. Archive of Deprecated & Rejected Styles (Do NOT Revive)

| Style ID | Era | Status | Why Rejected / Replaced |
| :--- | :--- | :--- | :--- |
| `raw_box_poc` | `DP-001` | `archived_poc` | Raw un-beveled `BoxGeometry` POC characters looked too crude. |
| `chunky_toy` | `DP-003`–`DP-005` | **`rejected_by_user`** | Glossy vinyl (`roughness 0.28–0.38`) & chunky toy-pill proportions rejected in favor of classic Roblox R6 silhouette. |
| `beveled_r6` | `DP-003`–`DP-005` | **`superseded`** | Early beveled cube head (`roughness 0.44–0.58`) replaced by cel-shaded anime test, then curved head. |
| `beveled_r6_anime` | `DP-005`–`DP-006` | **`rejected_by_user`** | Square cube head & heavy dark inverted-hull body outlines rejected after `@r6rants` curved-head reference. |
| `classic_r6_curved` | `DP-006`–`DP-007` | **`superseded`** | Right curved head, but too shiny and facial features were too small (`@PetersGang` reference prompted matte `r6_v4`). |
| `r6_v4` (`faces_v4.0`–`v4.1` w/ tongues) | `DP-007`–`DP-013` | **`upgraded_to_v4.2+`** | Goofy pink tongues, literal 3D thought bubbles, and continuous camera shake explicitly banned in `DP-014`. |
| **`r6_v4` (Masterpiece v4)** | **`DP-015`** | **`LOCKED — ACTIVE`** | Matte curved `r6_v4` + articulated pivots + `v4.2+` zero-tongue faces + PBR zero-solid-color environments + JT-animation + 4-bus stereo SFX + Doubtful QA Gate. |
