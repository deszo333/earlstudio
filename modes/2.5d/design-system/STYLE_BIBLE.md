# Earl Studio (2.5D Mode) — Universal Style Bible

> **Status:** **`LOCKED` (`DP25-004` / `DP-038`) — `H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment**
> **Reference Inspiration:** `@jaonimations` (*STORYAHE* — flat expressive 2D cutout characters standing inside real 3D environments with foreground occlusion, warm bulbs, and real ground shadows) upgraded with authentic Filipino (PH) features and Earl Studio's Masterpiece standards (`DP-001`–`DP-038`).
> **Machine-Readable Tokens:** [`modes/2.5d/design-system/tokens.json`](./tokens.json)
> **Locked Builders:** [`cutout_people_locked.js`](../engine/web/core/cutout_people_locked.js) | [`env_25d_locked.js`](../engine/web/core/env_25d_locked.js)

---

## 1. LOCKED People Style — `H1_p1p4_bold` (`DP25-004`)
All 2.5D episodes MUST use **`H1_p1p4_bold`** (`buildLocked25DPerson` in `modes/2.5d/engine/web/core/cutout_people_locked.js`):
1. **Bold Iconic `P1` Silhouette:** Thick warm espresso outer outline (`14px`, `#241715`), crisp dark inner facial lines (`8.5px`, `#241715`), compact iconic *STORYAHE* proportions (`headRX: 170`, `headRY: 186`, `bodyW: 288`, `bodyH: 382`, `legLen: 302`, chunky `65px` pill arms) so characters pop sharply against moody `E3` environments even on small phone screens.
2. **Rich `P4` Facial Craft & Expressions:** Warm radial kayumanggi skin gradient (`#e3ab82` → `#bc7c50`, zero hard vertical cel seam), warm rosy cheek glow, multi-tone dark-brown almond Pinoy eyes (`#1d100a` → `#452616` → `#724228`) with dynamic emotion-reactive eyelids & glistening tear pool/teardrop (`happy`, `hopeful`, `worried`, `heartbroken`, `angry`, `shocked`), soft rounded Pinoy nose with subtle nostril shadow, warm terracotta natural lips, and **ZERO pink tongues** (`#18181f` cavity + `#f8fafc` teeth only).
3. **Unmistakable Character Distinction (PH Cast Mandate):** Every character in a cast must look distinct at a glance via tailored `faceShape` (`soft_oval`, `square_jaw`, `warm_round`, `chubby`), `shoulderScale`, kayumanggi skin shade, subtle feminine lashes vs thicker male brows, authentic Pinoy hairstyles from `PH_HAIR_CATALOG` (12 gender-validated styles: *pusod*, *nanay* bun, *long wavy*, *bata* bangs [female pigtails], *bob cut*, *high ponytail*, *lola wave*, *barbers* part, *tatay* short, *boy crop*, *teen fade*, unisex *curly kulot*), accessories (gold/pearl stud earrings, wire-rim reading glasses, mustache, gentle smile lines), and everyday PH outfits (*pambahay* tee & shorts, floral *daster*, hoodie, office polo + ID lanyard, striped *sando*, *tsinelas*, *barong casual*, *apron home*, *raincoat*).
4. **True Silhouette Shadows:** Alpha-tested `customDepthMaterial` (`alphaTest: 0.45`) + grounded foot contact shadow oval at `y = 0` so characters cast real person-shaped shadows across dirt roads and floors.
5. **Upgraded Engine v2–v5 Articulation (Same Locked `H1_p1p4_bold` Visual DNA — `DP25-007`, `DP25-013`):** Expressive articulated hands (`relaxed`, `open`, `point`, `wave`, `grip`, `fist`, `cover_face`) with exact `#241715` 14px outlines, proportional two-segment elbow/knee IK (`walk`, `run`, `sit`, `kneel`, `lean`, `peek`, `hold_prop`, `hold_two_hands`, `point_up`, `reach_up`, `gasp_recoil`, `hand_off`, `pickup`, etc.), 3/4 walk parallax (far-ear tuck & far-eye foreshortening), emotion-gated blink styles (forbidding joyful `^ ^` blinks in grief/horror), world-vector deictic aiming (`pointVec`, `lookY`), max-2s micro-acting variation, hair-crown silhouette rim highlight, dual-sole Contact-AO shadows, and world-space hand/head/reach anchors for `spatial_guard_25d.js` & `lighting_engine_25d.js`.

---

## 2. LOCKED Environment Style — `E3_cinematic_mood_25d` (`DP25-002`)
All 2.5D environments MUST conform to **`E3_cinematic_mood_25d`** (`env_25d_locked.js` + reusable `env_25d_helpers.js`, `props_25d_kit.js`, `camera_25d.js`, `spatial_guard_25d.js`):
1. **Moody Warm-vs-Cool Cinematic Atmosphere:** Dusk/night or dramatic indoor lighting, practical hanging bulb halation glow, floating ambient dust motes (`updateAmbient(t, rawU)`), and soft framing vignette.
2. **Tactile Matte PBR 3D Worlds (Zero Toon Ink Edges):** Rich procedural/painted PBR textures on every surface (plaster, woodgrain, floral oilcloth, acoustic ceiling, dirt tracks, grass, tiles) — **ZERO solid flat untextured colors**.
3. **Real 3D Foreground Occlusion & Architectural Integrity:** Foreground tables, chairs, steel gates, doorways, and foliage sit closer to the camera than the 2D character (`min_furniture_occlusion_z_gap >= 0.35m`), and every interior has an enclosed ceiling + `+Z` reverse wall.

---

## 3. Universal Inherited Studio Locks
- **ZERO solid flat untextured colors** on any environment/prop surface.
- **ZERO goofy pink tongues.**
- **ZERO literal floating thought/memory bubbles.**
- **ZERO continuous idle camera shake** (`<= 0.35s` impact punch only).
- **Locked Subtitles:** `earl_bold_gold_pop` (`assets/subtitles/styles.json`, `73%` safe band, `<= 14`-char line budget).
- **Relaxed CC0 Audio:** `assets/audio/` (`<= 1.5 cues/sec`, `-14 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`).
- **Two-Role Zero-Defect QA Gate:** Main Creator targets first-pass pass (`0` findings); Independent QA writes `qa_scorecard.json` (minimum Grade **`A`**).

---

## 4. Archived HITL Candidates (Do Not Use for New Episodes)
- **People (Superseded/Rejected `DP25-004`):** `P1_storyahe_ph`, `P2_pinoy_chibi_cel`, `P3_komiks_drama`, `P4_soft_storybook_ph`, `P5_bold_graphic_ph`, `H2_p1p4_dualweight`, `H3_p1p4_cinematic_rim`.
- **Environment (Rejected `DP25-002`):** `E1_toon_inked_3d`, `E2_storybook_pbr_3d`.
