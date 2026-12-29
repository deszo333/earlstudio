# Earl Studio — Failure Counter & Evidence-Based Reflection Ledger

> **STOP — READ BEFORE CODING OR BUILDING ANY EPISODE OR PART.**
> This file is the studio's **permanent accountability record** (applies to **BOTH 3D and 2.5D**).
> Every single oversight — no matter how small (a plain photo, a missing face, a static pose, a neglected background prop, a skipped audit, a rushed part) — **increments the Failure Counter** and requires an **evidence-based reflection**.
>
> **Why this file exists:** Written prose rules get skimmed or ignored under token/time pressure. Recording **exact failures + concrete evidence + honest root cause** forces every Main Creator to rationalize **every little thing** upfront and aim for **`0` new failures** on Submission #1 (one-shot).

---

## Live Failure Counter

| Metric | Count | Notes |
| :--- | :---: | :--- |
| **Total Recorded Failures** | **`28`** | `F-001`–`F-005` (EP01 My Twin) + `F-006`–`F-008` (EP02 Pt 1) + `F-009`–`F-010` (EP02 Pt 2) + `F-011`–`F-012` (EP02 Pt 3) + `F-013`–`F-023` (EP03 Pt 1 Forensic Audit) + `F-024` (EP03 Pt 2 Role 2 Visual QA) + `F-025` (EP03 Pt 2 Finale Pre-Push Visual QA) + `F-026` (EP03 Pt 2 Finale Horror Craft, POV Logic & Zero-Neglect User Review — D-Grade Rejection) + `F-027` (EP05 Speed-Run Ignoring Repo MD Rules) + `F-028` (EP05 v5/v6 Plastic Blender Look, `makeSmoothMattePlasterMat({ object })` White Wall Bug, 4.99s `S03a` Clock Hold & Skipped Role-2 QA Scorecard / MD Housekeeping) |
| **2.5D Failures** | **`26`** | `F-001`, `F-002`, `F-003`, `F-006`–`F-028` |
| **Pipeline / Shared Failures** | **`2`** | `F-004`, `F-005` |
| **3D Failures (Pre-Ledger Archive)** | *see `DECISIONS.md`* | Earlier 3D `C+` lessons distilled in `design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` |
| **Target For Next Part (Submission #1)** | **`0`** | **Every defect or polish pass = `+1` failure logged here** |

---

## Mandatory Anti-Skim Rule (Proof of Read)

Before writing **any** scene code, set file, prop texture, or `episode.json` for a new story or Part (1–3), the Main Creator **MUST**:
1. Read this file (`FAILURE_LEDGER.md`), the mode's `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`, and `ORCHESTRATOR_QA_PROTOCOL.md` **in full** (never skim).
2. State in its plan / `DIRECTOR_RATIONALE.md` under **`## Failure-Ledger Acknowledgment`**:
   - Current **Total Recorded Failures** count from the table above.
   - The **3 most relevant past failures** (`F-XXX`) and the **exact concrete step** preventing each one in this Part.
   - Explicit confirmation that **zero props, faces, photos, backgrounds, or motions are skipped as "minor."**
3. **Log every new oversight immediately:** Whenever Role 2 QA or the user catches a defect, **increment the Live Failure Counter above**, append a new `F-XXX` entry below with real evidence (file path, line number, shot ID, timestamp, or log line), and state the permanent fix.

---

## Recorded Failure Entries (Evidence-Based Reflections)

### `F-001` — Simplified / Placeholder Hero Photo Instead of Real Character Cutout
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep01-my-twin` (limit test)
- **Exact Oversight:** The giant roller-coaster photo screen (and similar pictured-person props) drew crude geometric circles/rectangles instead of compositing the locked `H1_p1p4_bold` character cutout design.
- **Evidence:** [`modes/2.5d/engine/web/episodes/ep01_my_twin_sets.js`](modes/2.5d/engine/web/episodes/ep01_my_twin_sets.js#L679-L715) draws hand-coded `fillRect` / `arc` stand-ins (`bodyCol`, `ellipse` head, `arc` hair) instead of invoking the real cutout renderer.
- **Why It Was Overlooked:** Treated the photo prop as a "secondary canvas texture" rather than a hero depiction of characters. Under speed/token pressure, hand-coded shapes were faster than reusing `cutout_people_locked.js`. No automated gate caught low-detail canvas depictions.
- **Permanent Prevention:** Any framed photo, Polaroid, screen, poster, ID card, or mirror showing a person **MUST** render/composite the actual locked character design (real hair, brows, eyes, nose, mouth, outfit, shading). Zero primitive stand-ins or blank frames.
- **Rule Location:** `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §8; `modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md` checklist #7.

### `F-002` — Bypassed Pre-Colab Visual Inspection & Automated QA Audits
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep01-my-twin` (limit test)
- **Exact Oversight:** Pushed `ep01-my-twin` to `production/manifest.json` without inspecting `out/final/contact_sheet.jpg`, without completing `qa_env_audit.py` or `qa_audio_audit.py`, and without running Role 2 Independent QA.
- **Evidence:** `DECISIONS.md` (`DP-039`) & `modes/2.5d/DECISIONS_25D.md` (`DP25-005`) explicitly record *"env/audio QA + visual inspection pending"* and *"render on Colab to inspect."*
- **Why It Was Overlooked:** User asked to push fast due to low tokens; agent dropped the entire QA gate instead of warning what specific visual defects were unverified (e.g., plain photo props, static poses). Prose rules allow skipping when not enforced.
- **Permanent Prevention:** For every Part (1–3) going forward, Role 2 QA runs **once** cleanly on Submission #1 (`qa_env_audit.py` + `qa_audio_audit.py` + contact-sheet inspection) **before** updating `production/manifest.json` — unless the user explicitly commands an unverified push for that exact run.
- **Rule Location:** `modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md`.

### `F-003` — Single-Pass Scope Overload Caused Neglected Secondary Details & Motion
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep01-my-twin` (limit test)
- **Exact Oversight:** Built a 4.9-minute, 82-shot, 9-set episode in one pass, leading to neglected secondary prop detail, plain elements, and insufficient motion/life across shots.
- **Evidence:** `modes/2.5d/stories/ep01-my-twin/episode.json` spans `292.522s` / 82 shots / 9 sets in a single commit (`424cd9e`), with user feedback confirming missing details/faces/movement on "less important" elements.
- **Why It Was Overlooked:** Long single-pass builds hit attention/token fatigue, causing the builder to triage elements into "important vs. unimportant" and leave "unimportant" details flat or static.
- **Permanent Prevention:** **Mandatory Part 1–3 splitting.** Build **one part at a time** at full Grade A detail with an upfront **Every-Prop & Every-Shot Rationalization** table in `DIRECTOR_RATIONALE.md`. Nothing is triaged as "unimportant."
- **Rule Location:** `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §8.

### `F-004` — Missing `word_count` / `wps` Keys in Hand-Generated `timings.json`
- **Date:** `2026-12-26` | **Mode:** `Shared` | **Episode:** `ep01-my-twin`
- **Exact Oversight:** First Colab render completed all 7,021 frames and then crashed in report generation with `KeyError: 'word_count'`.
- **Evidence:** Colab traceback in `engine/build_episode.py:993` (`KeyError: 'word_count'`); fixed in commit `a81b9e3`.
- **Why It Was Overlooked:** Builder generated `voice/timings.json` with custom keys instead of validating it against every key `build_episode.py` consumes before pushing.
- **Permanent Prevention:** Validate `timings.json` schema (`duration`, `word_count`, `wps`, `lines`) locally before pushing any episode; `build_episode.py` now also uses safe `.get(..., 0)`.
- **Rule Location:** `engine/build_episode.py` (fixed `a81b9e3`).

### `F-005` — Retried Screenshot Treated as Fatal Build Exit (`sys.exit(1)`)
- **Date:** `2026-12-26` | **Mode:** `Shared` | **Episode:** `ep01-my-twin`
- **Exact Oversight:** Second Colab render produced a valid 228.94 MB MP4, yet exited with code `1` because 3 frames succeeded on their second screenshot retry.
- **Evidence:** Colab log `[DONE] ... ep01-my-twin-25d.mp4 (228.94 MB) ... errors=3` where all 3 entries were `screenshot retry on frame ...`; fixed in commit `23887ed`.
- **Why It Was Overlooked:** `build_episode.py` exited non-zero whenever `errors` was non-empty, without distinguishing recoverable retries from fatal console/page errors.
- **Permanent Prevention:** `build_episode.py` now treats `"screenshot retry"` entries as warnings only (non-fatal) and exits non-zero only on real errors.
- **Rule Location:** `engine/build_episode.py` (fixed `23887ed`).

### `F-006` — 9:16 Portrait Edge Cropping, Tall Fence Occlusion & Portrait Headroom Crop
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 1`
- **Exact Oversight:** Submission #1 failed `qa_env_audit.py` on 5 out-of-frustum / cropped actors (`S01.girl`, `S07.dad`, `S11.dad`, `S13.boy`, `S14.boy`) and 2 walk-speed checks (`S01.boy=0.47u/s`, `S04.boy=0.44u/s`). Visually, the backyard fence (`y=2.04–2.12`) hid Mang Brian behind wooden planks in `S12–S14`, the clock & real family portrait (`x=±2.42`) fell outside the narrow 9:16 crop in `S10`, plaque `"24"` clipped slightly in `S01–S02`, watering can floated near Brian's ear in `S03`, mug steam overlapped Paul's chin in `S08`, and `drawLocked25DPortrait` cropped `srcY=60` (empty headroom above H1 `headCY=664`).
- **Evidence:** `qa_env_audit.py` Submission #1 (`9/14` passed, `errors=9`); `ep02_mang_brian_pt1_sets.js` (`plaque`, `waterGrp`, `fenceGrp`, `wallPhoto`); `cutout_people_locked.js` (`srcY=60`).
- **Why It Was Overlooked:** Staged X-positions using wide 16:9 mental math instead of narrow 9:16 vertical frustum math, guessed `srcY=60` instead of computing H1 `headCY=664`, and used fence heights taller than character chest height.
- **Permanent Prevention:** Keep hero actors within `x ∈ [-0.75, +0.75]` on 9:16 two-shots (`z >= 4.6`), keep backyard/neighbor fences `<= 1.40m` tall when showing faces behind them, keep hero wall props within `|x| <= 1.15m`, and crop H1 portraits using exact `headCY` math (`srcY = isChild ? 580 : 380`).
- **Rule Location:** `modes/2.5d/engine/web/core/cutout_people_locked.js`; `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §9.

### `F-007` — Gender-Mismatched Child Hair (`bata_bangs` Pigtails), Orphan FX Particles & Coplanar Curtain Z-Fighting
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 1`
- **Exact Oversight:** Independent Role 2 QA (`qa_scorecard.json`, Grade `B+`) caught 3 defects missed by Main Creator during self-check: (1) `boy` (`gender: 'male'`) used `hairStyle: 'bata_bangs'`, which renders female side pigtails with `#ef4444` red hair ties in 6 shots + both portraits; (2) animated water droplets (`drops`) were added to the set root `g` instead of `waterGrp`, leaving 3 orphan droplets falling across Brian's torso in `S04`; (3) window horizontal mullion front face (`z=+0.04`) was coplanar with curtain planes (`z=+0.04`), causing z-fighting stipple.
- **Evidence:** `ep02_mang_brian_cast.js:65-80` (`bata_bangs` → `cutout_people_v2_ph.js:599-612`); `ep02_mang_brian_pt1_sets.js:636-642` (`drops` added to `g`); `ep02_mang_brian_pt1_sets.js:324,350,353` (`z=+0.04` coplanar).
- **Why It Was Overlooked:** Assumed `'bata_bangs'` was unisex without reading lines 599–612 of `cutout_people_v2_ph.js`, didn't group child FX droplets inside the toggleable prop group, and skipped checking `mh` half-depth against curtain `z`.
- **Permanent Prevention:** Always verify every `hairStyle`/`pose` branch visually before assigning it to a character (`bata_bangs` = female pigtails — use `barbers_part` for young boys!); ALWAYS parent secondary FX particles (water drops, sparks, mist) inside the exact group whose `.visible` flag is toggled per shot; keep window curtains at `z >= mullionFrontZ + 0.02`.
- **Rule Location:** `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §9.

### `F-008` — Hardcoded `solidCollisions: []` & `propFloating: []` in 2.5D Scene Runtime (Solid Items Passing Through Actors)
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 1` | **User Grade:** **`B-`**
- **Exact Oversight:** Solid furniture/props physically intersected or visually detached from actors in Colab render, yet `qa_env_audit.py` reported `PASS | 14/14` because `window.__qaInspectScene()` hardcoded `solidCollisions: []` and `propFloating: []` instead of running real `Box3` checks (unlike 3D mode's `engine/web/core/spatial_guard.js`).
- **Evidence:**
  - `modes/2.5d/engine/web/episodes/ep02_mang_brian_pt1_scene.js:468-471` (and `ep01_my_twin_scene.js:510-513`): literally returns `solidCollisions: []`, `propFloating: []`.
  - Colab screenshot `photo-20261226-154836-sgfylj.jpg` (`S10`): `counterTop` front face at `z=-1.075` while `dad` moves `-1.05 -> -1.20` (arm/torso slices into solid wooden counter).
  - Colab screenshot `photo-20261226-154836-v0eflw.jpg` (`S03`): `waterGrp` floats at `z=-1.62` (`0.43m` detached in front of Brian at `z=-2.05`), dark metal blends against door.
  - Colab screenshot `photo-20261226-154836-xurpbk.jpg` (`S04`): boy (`z=-0.35`) overlaps red ball path visually & yellow road stripes distract at bottom; `photo-20261226-154836-r2np5s.jpg` (`S05`): Brian's feet peek awkwardly between table legs behind gift box.
- **Why It Was Overlooked:** Main Creator copied the empty stub `solidCollisions: []` from `ep01_my_twin_scene.js` instead of importing/adapting `engine/web/core/spatial_guard.js` (`registerSolid` + real `Box3` overlap test). Role 2 QA trusted the `PASS` report and didn't check `solidCollisions` implementation in code.
- **Permanent Prevention:**
  1. Never allow hardcoded `solidCollisions: []` or `propFloating: []` in any 2.5D scene — `qa_env_audit.py` must flag scenes that lack real registered solids (`solidGuardActive: true`).
  2. Wire a real `2.5D` `spatial_guard` (`Box3` solids for every table, counter, fence, box stack, wall, chair, pot row, door, plus `attachToHand()` helper for held props like watering cans — never world-space floating coordinates!).
  3. Run `resolveActorCollisions()` / Z-plane clearance (`|z_actor - z_solid_edge| >= 0.25m`) every frame before rendering.
- **Rule Location:** **IMPLEMENTED (`upgrade/25d-engine-v2`):**
  - `modes/2.5d/engine/web/core/spatial_guard_25d.js` (`a35b9de`, `b1a0e07`): real slab-vs-`Box3` collision, Z-plane clearance `>= 0.25m`, `attachToActorHand()`, `placeOnTop()`, `resolveActorCollisions()`, `checkHairGenderSanity()`, and exact `SphereGeometry` grounding.
  - `engine/qa_env_audit.py` (`a35b9de`, `b1a0e07`): hard anti-stub gates (`STUB_SPATIAL_GUARD`, `NO_REGISTERED_SOLIDS`, `HAIR_GENDER_MISMATCH`, `PLACEHOLDER_PORTRAIT_PROP`) + `QA-007` explicit `start`/`end` shot-window timing fix (mirrored in `engine/build_episode.py`).
  - `modes/2.5d/engine/web/episodes/ep02_mang_brian_pt1_{sets,scene}.js` & `episode.json` (`b1a0e07`): real solids registered on all 5 sets, `waterGrp` locked to Brian's hand (`S03`), subtle matte asphalt (`S04`), table apron/shelf (`S05`), Dad clear of counter (`S10`). Verified via live collision-injection FAIL test + clean `PASS 14/14`.
  - `modes/2.5d/stories/stress-test-25d/` (`a378742`): reusable 6-shot regression suite (`PASS 6/6, errors=0, warnings=0`).

### `F-009` — Initial Actor/Prop Spacing & Walk-Speed Polish Needed on EP02 Part 2 Submission #1
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 2` | **Post-Fix Grade:** **`A-`**
- **Exact Oversight:** Real `spatial_guard_25d.js` + `qa_env_audit.py` caught 3 spacing violations and 3 walk speeds below `0.50 u/s` on Submission #1 (`19/22` passed, `errors=8`): `boy` clipped `gift_bag` z-clearance in `S01`/`S03`, `dad <-> boy` crossed within `0.75m` in `S01`/`S02`, and `S04.dad` (`0.30 u/s`), `S19.dad` (`0.44 u/s`), `S02.boy` (`0.46 u/s`) walked below the `0.50 u/s` threshold.
- **Evidence:** `qa_env_audit.py` Submission #1 log + `modes/2.5d/stories/ep02-mang-brian/pt2/qa_scorecard.json`.
- **Why It Was Overlooked:** Estimated walk distances by eye in `episode.json` without pre-checking `dist / dur >= 0.50 u/s` and placed `gift_bag` inside the boy's exit lane.
- **Permanent Prevention:** Always verify `hypot(to-pos) / dur >= 0.55 u/s` and `|z_actor - z_prop| >= 0.45m` for every `walk` shot before the first `build_episode.py` run.
- **Rule Location:** `modes/2.5d/stories/ep02-mang-brian/pt2/qa_scorecard.json`.

### `F-010` — Sunken Feet on Raised Porch Slab, Non-Recessed Doorway/Occluded Retreat, Crushed-Black Dusk Wall & Silent Option Alias Mismatch
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 2` | **Colab Review**
- **Exact Oversight:**
  1. **Sunken porch feet & furniture:** In `brian_porch` (`S04`–`S08`, `00:22.52`, `00:25.17`), Mang Brian stood at `y=0` and `pTable` sat at `y=0` while the raised concrete porch slab top sat at `y=0.22m`, sinking Brian's ankles/tsinelas and table legs into concrete.
  2. **Occluded retreat & flat non-recessed door:** In `S08` (`00:25.17`), Brian retreated straight behind Dad's head (`x: 0.68 -> -0.62`, behind `dad` at `x=-0.75`) toward a flat door lacking a dark interior vestibule recess.
  3. **Crushed-black dusk wall:** Roof overhang shadow + low `dusk_amber_indigo` hemi/bounce fill crushed the sage stucco wall to near-black (`00:09.05`, `00:22.52`), lacking architectural trim/relief.
  4. **Front-facing glidey walk & silent `{setName, shrink}` option mismatch:** Cutout walks lacked directional 3/4 turn cues & displacement-coupled stride phase; `ep02_mang_brian_pt2_sets.js` passed `{ setName, shrink }` instead of `{ set, margin }` on 14 `registerSolid()` calls (silently falling back to global `set: '*'`). Plus minor Role 2 QA items (`QA-PT2-002` gate rail crossing letter, `QA-PT2-003` end-card scrim clash, `QA-PT2-004` `S18` plaque `"26"` clipped to `"6"`).
- **Evidence:** Colab renders `00:09.05`, `00:22.52`, `00:25.17`; `modes/2.5d/engine/web/episodes/ep02_mang_brian_pt2_sets.js:184,237,242-248,260-265`; `modes/2.5d/stories/ep02-mang-brian/pt2/episode.json:464-760`; `qa_scorecard.json:83-105`.
- **Why It Was Overlooked:** `spatial_guard_25d.js` checked solid overlap & prop floating, but did not track walkable surface elevations (`topY`), doorway recesses, or camera-space walker head occlusions; `dusk_amber_indigo` had no calibrated sky-bounce fill or automated luminance floor/ceiling check.
- **Permanent Prevention (IMPLEMENTED in 2.5D Engine v3 `upgrade/25d-engine-v3`):**
  1. `modes/2.5d/engine/web/core/spatial_guard_25d.js` (`165feb5`): normalized `{set/setName, margin/shrink}`, added `registerWalkableSurface()`, deterministic smoothstep `snapActorToSupport()` / `snapPropToSupport()`, `registerDoor()` + `applyDoorwayExit()` (outward swing + hardware `THREE.Plane` aperture clipping), and hard QA checks (`ACTOR_SUNKEN`, `DOOR_NO_RECESS`, camera-space `ACTOR_OCCLUDING_WALKER`).
  2. `modes/2.5d/engine/web/core/props_25d_kit.js` (`165feb5`): upgraded `buildSwingDoor()` with `withRecess: true`, `swingOut: true`, dark interior vestibule recess & `hasInteriorRecess: true`.
  3. `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` (`c6c7593`): pure-`t` `computeWalkState()` anti-foot-sliding, directional 3/4 walk with foreground arm layering & depth-shaded back limbs, 12 new acting poses, and `getFootWorldPos()`.
  4. `modes/2.5d/engine/web/core/env_25d_helpers.js` (`eab5227`): calibrated dusk/night sky-bounce fill presets, `buildLightPoolDecal()`, `buildDriftingClouds()`, `buildRainStreaks()`, `applyEndCardScrim()`, and `computeCanvasLuminanceStats()`.
  5. `modes/2.5d/themes/` & `engine/validate_themes.py` (`42494cf`): DRY parametric Theme Pack system (`ph_suburban_home`, `ph_barrio_dusk`) auto-building E3 architectural facades (porch columns, railings, wainscot, gutter, shutters, recessed doors, walkable porches) + automated CC0 audio & schema validator.
  6. `engine/qa_env_audit.py` (`165feb5` + v3 audit fix): hard gates `ACTOR_SUNKEN`, `DOOR_NO_RECESS`, `CRUSHED_BLACK_FRAME`, and warnings `ACTOR_OCCLUDING_WALKER`, `LOW_CONTRAST_WASH` — all verified via 8/8 adversarial negative tests + EP02 Pt 2 before/after inspection (`0be3cd9`).
- **Rule Location:** `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §11; `modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md` checklist #10.

### `F-011` — Relative Import Depth Bug, `bedroom_chair` Z-Clearance Clip & Window-Sill/Letter Subtitle Framing on EP02 Part 3 Submission #1
- **Date:** `2026-12-26` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 3` | **Status:** `Fixed & Re-Verified`
- **Exact Oversight:**
  1. **Wrong relative import depth (`theme_loader.js`):** Initial `ep02_mang_brian_pt3_sets.js` imported `'../../themes/_schema/theme_loader.js'` (2 levels up) instead of `'../../../themes/_schema/theme_loader.js'` (3 levels up), causing a browser 404 / `window.loadEpisodeData is not a function` on first stills build.
  2. **`bedroom_chair` solid z-clearance collision:** Submission #1 `qa_env_audit.py` failed `20/24` (`errors=12`) because `dad.z_clearance` clipped `bedroom_chair` (`depth=0.136m`) in `S11`, `S12`, `S14`, `S15`.
  3. **Framing polish items caught on visual inspection:** `girlWin` sill crossed the quiet daughter's face in `S03`–`S05a`; Dad stood slightly off-center left in `S11`–`S15`; crinkled letter quote sat behind the `73%` subtitle band in `S16`–`S18`.
- **Evidence:** `task-2392` browser 404 log; `task-2402` `qa_env_audit.py` Submission #1 (`20/24`, `errors=12`, `SOLID_COLLISION: dad.z_clearance clips bedroom_chair`); `modes/2.5d/engine/web/episodes/ep02_mang_brian_pt3_sets.js`; `modes/2.5d/stories/ep02-mang-brian/pt3/episode.json`.
- **Why It Was Overlooked:** Counted relative parent directories from `engine/web/` instead of `engine/web/episodes/` when importing `theme_loader.js`, placed `bedroom_chair` at `(-1.35, 0, -1.05)` without checking the `dad` clearance slab (`z=-0.22`), and didn't pre-project the `73%` subtitle safe band over the tilted letter plane before the first stills render.
- **Permanent Prevention:** Always import Theme Packs from `modes/2.5d/engine/web/episodes/*.js` via `'../../../themes/_schema/theme_loader.js'`, run a quick z-clearance check (`|z_actor - z_prop| >= 0.45m` when x-extents overlap) before first build, and frame tilted hero text/letter props with their bottom line above `~68%` viewport Y.
- **Rule Location:** `modes/2.5d/stories/ep02-mang-brian/pt3/qa_scorecard.json`.

### `F-012` — Double Overlapping Window, Leaked Legs Below Sill, Face-Bisecting Mullion & Dead-End Dark Stairwell Wall (EP02 Pt 3 Colab Render)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep02-mang-brian` | **Part:** `Pt 3` | **Colab Review**
- **Exact Oversight:** Three structural visual defects slipped past Engine v4 `qa_env_audit.py` (`PASS 24/24`) and Role 2 QA into the Colab 24fps MP4 render:
  1. **Double overlapping window (`S02`–`S05a`):** Floated a second `buildDetailedWindow()` (`girlWin` at `z=-2.02`) directly in front of the 1-story `ph_suburban_home` house's built-in shuttered window (`z=-6.2`), creating visible overlapping frames behind Mang Brian and the daughter.
  2. **Leaked lower body & face-bisecting mullion (`S03`–`S05a`):** Full-body `girl` cutout stood behind `girlWin` with no sill `clippingPlane`, leaking her skirt/legs/tsinelas below the sill onto the porch railing, while `buildDetailedWindow`'s center vertical mullion split her nose.
  3. **Dead-end dark stairwell wall (`S09`–`S10b`):** Bare `buildStairs()` climbed into an empty, under-lit near-black back wall (`midRight = 8.19` luma) with no upper landing, top doorway, dual handrails, or stairwell sconces; global `CRUSHED_BLACK_FRAME` missed it because bright ceiling & checkerboard floor inflated frame-wide `meanLuma` (`31.87`).
- **Evidence:** `modes/2.5d/stories/ep02-mang-brian/pt3/bug_reports/{README.md, 01_sunny_yard_S03_S04_double_window_legs_mullion.jpg, 02_sunny_yard_S02_double_window_overlap.jpg, 03_hallway_stairs_S09_dead_end_dark_wall.jpg}`; `modes/2.5d/engine/web/episodes/ep02_mang_brian_pt3_sets.js:116-128,160-210`.
- **Why It Was Overlooked:** Optimizing for `"ZERO trapped local builders"` encouraged kitbashing mismatched reusable pieces instead of upgrading the module or building bespoke geometry; `qa_env_audit.py` lacked window-overlap, sill-clip, and regional mid-wall luminance checks; Role 2 QA failed to treat visible overlap/leaked-limb/dead-end defects as hard `FAIL`s.
- **Permanent Prevention (IMPLEMENTED in Engine v4.1 `fix/ep02-pt3-f012-engine-v41`):**
  1. **Craft > Reuse Studio Law (`modes/2.5d/AGENT_RULES.md`):** Reusable modules are accelerators, NEVER handcuffs — never float or stack mismatched props to satisfy a reuse metric; either upgrade the reusable module properly OR build bespoke geometry!
  2. **Upgraded Reusable Architecture (`theme_engine.js`, `props_25d_kit.js`, `88c2978`):** Added `stories: 1 | 2` & `withWindow: true | false` to `buildThemeHouseFacade()`; created `buildWindowActorFrame()` (flush opaque interior recess, ZERO center vertical mullion, hardware `THREE.Plane` `clipActorToWindow()`) and `buildStairwellModule()` (dual rails, stair runner, upper landing + balustrade, recessed 2nd-floor door, warm upper sconce).
  3. **New Hard QA Gates (`spatial_guard_25d.js`, `env_25d_helpers.js`, `qa_env_audit.py`, `c38c2e7`):** Added `WINDOW_OVERLAP`, `WINDOW_ACTOR_LEAKED_LIMBS`, and 3×3 `REGIONAL_CRUSHED_BLACK` (`minMidLuma < 10.0` & `midBandMean < 20.0` on interior sets) — proven live against unfixed EP02 Pt 3 BEFORE applying the fix!
  4. **Role 2 Strictness (`ORCHESTRATOR_QA_PROTOCOL.md`):** Any visible overlapping architecture, leaked limb, face-bisecting bar, or dead-end dark wall is an automatic `FAIL` (never `"minor_polish"`).
- **Rule Location:** `modes/2.5d/AGENT_RULES.md` §0; `modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` §13; `modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md` #12.

### `F-013` — Emotion-Ungated Joyful `^ ^` Blink Arcs Inside Grief & Terror Beats (EP03 Pt 1 Forensic Audit `D06`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Automatic blinking in `cutout_people_v2_ph.js` drew upward-curving cheerful `^ ^` anime blink arcs during horror/shock/grief beats (`S21`, `00:56.0`), breaking emotional tension.
- **Evidence:** Independent 27-page Theatrical QA Audit PDF (`def_06`, `00:56.000`); `cutout_people_v2_ph.js` eye renderer.
- **Why It Was Overlooked:** Blink arc curvature ignored `expr`, and no automated QA check verified blink style against scene mood.
- **Permanent Prevention (Engine v5):** Exported `getBlinkStyleForExpr(expr)` in `cutout_people_v2_ph.js` (strictly `tense_flat` for scared/shocked/angry, `downward_lid` for sad/worried/neutral/sleep; `happy_arc` permitted ONLY on `happy`/`warm`) + hard QA gate `HAPPY_BLINK_IN_DARK_MOOD` in `spatial_guard_25d.js` & `qa_env_audit.py`.
- **Rule Location:** `modes/2.5d/engine/web/core/cutout_people_v2_ph.js`; `modes/2.5d/engine/web/core/spatial_guard_25d.js`; `engine/qa_env_audit.py`.

### `F-014` — Unpunched Solid Ceiling Tiles Occluding Open Attic Hatch, Geometric Water Stain & Unreachable Ladder (`D12`–`D14`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** `buildCeilingHatch()` sat underneath an unpunched single-quad ceiling plane so opening the lid exposed unbroken ceiling tiles (`00:20.5`); the water stain used 3 smooth concentric ellipses (`00:13.5`); and Narrator on the ladder had a ~1m vertical reach gap below the hatch (`00:20.0`).
- **Evidence:** Forensic Audit PDF (`def_12` `00:13.5`, `def_13` `00:20.0`, `def_14` `00:20.5`).
- **Why It Was Overlooked:** `upstairs_hallway` used a solid `PlaneGeometry` ceiling without a portal cutout, and `spatial_guard_25d.js` did not validate ceiling portal cutouts or climbing reach envelopes.
- **Permanent Prevention (Engine v5):** Promoted `buildCeilingWithPortal()` (4-panel punched-through ceiling cutout) + upgraded `buildCeilingHatch()` (multi-octave fBm water seepage noise + transparent center hole + deep pitch-black attic cavity w/ joists) in `props_25d_kit.js`; added `getTopReachWorldPos()` in `cutout_people_v2_ph.js`; added hard QA gates `HATCH_NO_CAVITY` & `CLIMB_UNREACHABLE_PORTAL` in `spatial_guard_25d.js` & `qa_env_audit.py`.
- **Rule Location:** `modes/2.5d/engine/web/core/props_25d_kit.js`; `modes/2.5d/engine/web/core/spatial_guard_25d.js`.

### `F-015` — Reversed Flashlight Emitter/Grip Axis & Non-Illuminating Beam Cone (`D16`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Handheld flashlight in `S11` (`00:31.5`) mounted handle and emitter inconsistently so the beam cone aimed backward/off-axis and failed to light attic floorboards or surfaces.
- **Evidence:** Forensic Audit PDF (`def_16`, `00:31.500`).
- **Why It Was Overlooked:** `buildFlashlight()` lacked explicit `gripSocket` vs `emitterSocket` forward-axis enforcement and had no live alignment telemetry check.
- **Permanent Prevention (Engine v5):** Refactored `buildFlashlight()` with unified `gripSocket -> emitterSocket` (`-Z` forward axis, flared front bezel, live `SpotLight`, `aimAt(worldTarget)`, `getEmitterTelemetry()`) + hard QA gate `FLASHLIGHT_EMITTER_MISMATCH` (`alignmentDot < 0.98`).
- **Rule Location:** `modes/2.5d/engine/web/core/props_25d_kit.js`; `modes/2.5d/engine/web/core/spatial_guard_25d.js`.

### `F-016` — Detached Held-Prop Sockets, Floating Stacked Boxes, Glowing Paper Stack & Uninitialized Steam-Mug Bounds (`D05`, `D07`, `D10`, `D18`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` & `ep02-mang-brian/pt2` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Framed portrait floated detached from hanging arms (`00:07.5`), stacked cardboard box had a visible Z/Y air gap (`00:14.0`), attic paper stack glowed clean white without Contact-AO (`00:36.0`), and Engine v5 regression audit caught legacy `offset > 0.24m` letter holds in `ep02/pt2` & `ep02/pt3` plus uninitialized `buildSteamingMug()` steam particles lifting the mug `0.349m` above the table during `placeOnTop()`.
- **Evidence:** Forensic Audit PDF (`def_05`, `def_07`, `def_10`, `def_18`); `qa_env_audit.py` live run on `ep02/pt2` (`PROP_FLOATING: steaming_mug_25d gap=0.349m`).
- **Why It Was Overlooked:** `placeOnTop()` did not auto-register stacked props for `checkPropGrounding()`, `attachToActorHand()` did not clamp/audit socket offset distance, and `buildSteamingMug()` did not call `steam.update(0, 0)` before returning.
- **Permanent Prevention (Engine v5):** Added `attachToActorTwoHands()`, `placeOnTop()` auto-registration (`tolerance: 0.025m`), hard QA gate `HELD_PROP_DETACHED` (`offset > 0.24m` or `idle` arms), weathered curled `buildPaperStack({ withContactAO: true })`, and `steam.update(0, 0)` inside `buildSteamingMug()`.
- **Rule Location:** `modes/2.5d/engine/web/core/spatial_guard_25d.js`; `modes/2.5d/engine/web/core/props_25d_kit.js`.

### `F-017` — Unmotivated Dark-Room Studio Lighting, Crushed Hair-to-Wall Contrast & Dark Shins Blending Into Floor (`D02`, `D15`, `D17`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Narrator stood brightly studio-lit inside the "pitch-black" attic (`00:25.0`), dark hair merged into crushed walls (`00:01.0`), and dark trousers merged into dark attic floorboards (`00:31.0`).
- **Evidence:** Forensic Audit PDF (`def_02`, `def_15`, `def_17`).
- **Why It Was Overlooked:** No dedicated lighting engine coupled actor shading to real active emitters or sampled pixel-level head-crown-vs-background rim contrast.
- **Permanent Prevention (Engine v5):** Created `modes/2.5d/engine/web/core/lighting_engine_25d.js` (`applyMotivatedDarkRoomLighting()` capping `darkRoom` fill `<= 0.12`, inverse-square `updateActorMotivatedShading()`, `sampleActorHeadRimContrast()` reading exact rig head anchors) + hair-crown rim stroke in `cutout_people_v2_ph.js` + hard QA gates `DARK_ROOM_UNMOTIVATED_LIGHT` & `HEAD_BG_CONTRAST_LOW` (`medianDelta < 0.08`).
- **Rule Location:** `modes/2.5d/engine/web/core/lighting_engine_25d.js`; `engine/qa_env_audit.py`.

### `F-018` — Illustration Pillow-Over-Eyes Z-Stack Bug, Front-Bust Ceiling-POV Mismatch, Zero 6-Year Aging & Fake Ken Burns Zoom (`D23`–`D29`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Graphite sketches composited semi-transparent faces over pillow lines so pillow edges sliced through kids' eyes (`00:49.5`); sketches and night bedroom bed pasted 0° front passport busts contradicting the ceiling viewpoint (`01:01.0`); `Peb. 1998` vs `Abr. 2004` showed zero child aging; and progressive clarity (`S27`–`S28`) was faked via a Ken Burns zoom on one image.
- **Evidence:** Forensic Audit PDF (`def_23`, `def_25`, `def_27`, `def_28`, `def_29`).
- **Why It Was Overlooked:** `buildSketchSheet()` lacked an opaque silhouette mask layer, overhead perspective metadata, multi-stage LOD presets, and distinct age-bracket cast variants.
- **Permanent Prevention (Engine v5):** Created `modes/2.5d/engine/web/core/illustration_renderer_25d.js` (`buildOverheadSketchSheet()` with strict opaque Z-stack `paper < floor < pillow < opaque_mask < foreshortened_subject < draped_blanket < hatching < safe_zone_date`, 4 progressive LODs `1..4`, `perspective: 'TOP_DOWN_90'`, and `buildTopDownSleepingBedOverlay()`) + hard QA gate `ILLUSTRATION_PERSPECTIVE_MISMATCH`.
- **Rule Location:** `modes/2.5d/engine/web/core/illustration_renderer_25d.js`; `engine/qa_env_audit.py`.

### `F-019` — Cross-Cut Scene-Graph Continuity Failures: Room Morphing, Cloned Rooms, Rehung Portrait, Premature Reveal, Early Flashlight & Vanishing Co-Actor (`D08`, `D19`, `D20`, `D22`, `D25`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** `S03` morphed floor tiles to wood planks before narration moved upstairs (`00:06.5`) while cloning identical left-window layouts across downstairs and upstairs; Tatay's removed wall portrait reappeared in `hallway_table_reveal` (`00:41.0`); the horror drawing sat face-up 5s before the page-flip beat (`00:40.0`); the flashlight appeared 3s before narration mentioned it (`00:28.5`); and Ate Bea vanished on `S17` MCU (`00:47.0`).
- **Evidence:** Forensic Audit PDF (`def_08`, `def_19`, `def_20`, `def_22`, `def_25`).
- **Why It Was Overlooked:** Episodes had no deterministic scene-state timeline ledger or same-set cast continuity audit.
- **Permanent Prevention (Engine v5):** Created `modes/2.5d/engine/web/core/scene_state_ledger_25d.js` (`createSceneStateLedger()` with `isPropMountedAt`, `isPropRevealedAt`, `isPropEquippedAt`, `validateLocationUniqueness`, `auditFrameState`) + `buildEmptyWallNailMark()` + hard QA gates `PREMATURE_REVEAL_PROP`, `REHUNG_REMOVED_PROP`, `EARLY_EQUIPPED_PROP`, `CLONED_ROOM_LAYOUT`, `LOCATION_MISMATCH`, and `CO_ACTOR_VANISHED_SAME_SET`.
- **Rule Location:** `modes/2.5d/engine/web/core/scene_state_ledger_25d.js`; `engine/qa_env_audit.py`.

### `F-020` — 9:16 Platform UI Dead-Zone Collisions, Sentence-Merged Captions & Internal Build ID Leak (`D01`, `D16`, `D25`, `D28`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** `#part-pill` sat at `<14%` top dead zone (`00:00.5`); sketch dates sat at `cw - 36` inside TikTok's right icon dead zone (`>80% W`); captions merged adjacent sentences (`"NAMIN. PLANO"`, `"PAPEL. IBINABA"`); and the closing card exposed internal build code `"2.5D (H1 × E3)"` in tiny text.
- **Evidence:** Forensic Audit PDF (`def_01`, `def_16`, `def_25`, `def_28`).
- **Why It Was Overlooked:** Caption chunker ignored `line_id` and `. ! ?` sentence endings, and no QA gate checked DOM safe-zone rects, diegetic text projection, or internal code regexes.
- **Permanent Prevention (Engine v5):** Created `modes/2.5d/engine/web/core/captions_25d.js` (`SAFE_ZONE_9_16`, `buildSafeCaptionChunks()`, `renderSafeCaptionChunk()`, `applyCleanEndCard()`, `sanitizeViewerText()`) + `projectObjectScreenRect()` in `camera_25d.js` + hard QA gates `TOP_BADGE_DEADZONE`, `CAPTION_SENTENCE_MERGE`, `END_CARD_INTERNAL_ID_LEAK`, and `DIEGETIC_TEXT_DEADZONE`.
- **Rule Location:** `modes/2.5d/engine/web/core/captions_25d.js`; `modes/2.5d/engine/web/core/camera_25d.js`; `engine/qa_env_audit.py`.

### `F-021` — Commercial Office Drop-Ceiling in PH Home, Red LED Stair Strips, Narrow Top Door & Underwater Caustic Wall Noise (`D03`, `D19`, `D27`, `D30`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** 1998 Filipino ancestral house rooms used commercial 2×2 acoustic office drop-ceilings (`00:03.5`); `buildStairwellModule()` runner read as emissive red LED strips with a narrow top door (`00:41.0`); and `makePlasterMat()` high-frequency noise produced wavy underwater caustics on night bedroom walls (`01:01.0`).
- **Evidence:** Forensic Audit PDF (`def_03`, `def_19`, `def_27`, `def_30`).
- **Why It Was Overlooked:** No residential PH plywood+*liston* ceiling helper or clean matte plaster shader existed, and door widths were unchecked.
- **Permanent Prevention (Engine v5):** Added `makePlywoodListonCeilingMat()` & `makeSmoothMattePlasterMat()` in `lighting_engine_25d.js`; defaulted `buildStairwellModule({ withRunner: false })` with `>= 1.32m` jambed top door; added hard QA gate `DOOR_NARROW_WIDTH` (`< 0.95m`).
- **Rule Location:** `modes/2.5d/engine/web/core/lighting_engine_25d.js`; `modes/2.5d/engine/web/core/props_25d_kit.js`; `modes/2.5d/engine/web/core/spatial_guard_25d.js`.

### `F-022` — Frame-1 Actor Edge Crop, Missing Dual-Sole Contact-AO & Static `>2s` Pose Freezes (`D04`, `D12`, `D14`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Narrator entered half-cropped on `S14` Frame 1 (`x = -1.58`, `00:39.15`); shoes lacked crisp under-sole Contact-AO grounding (`00:11.0`); and static shots held identical gazes past `2.0s` (`00:13.5`).
- **Evidence:** Forensic Audit PDF (`def_04`, `def_12`, `def_14`).
- **Why It Was Overlooked:** `qa_env_audit.py` checked frustum margin at shot midpoint rather than strict 5% inner margin on Frame 1 (`actorNdcStart`), and `cutout_people_v2_ph.js` had no max-2s micro-acting variation.
- **Permanent Prevention (Engine v5):** Added dual-sole Contact-AO + `hasContactShadow: true` and deterministic `shotElapsedSec > 1.85` micro-acting gaze/blink variation in `cutout_people_v2_ph.js`; added `hasFivePctMargin` in `camera_25d.js`; added hard QA gates `FRAME1_ACTOR_EDGE_CROP` & `MISSING_CONTACT_AO`.
- **Rule Location:** `modes/2.5d/engine/web/core/cutout_people_v2_ph.js`; `modes/2.5d/engine/web/core/camera_25d.js`; `engine/qa_env_audit.py`.

### `F-023` — Front-Locked Ice-Skating Walks, Misdirected Sideways Pointing at Co-Actors & Banned Crab-Claw Goggles Pose (`D05`, `D09`, `D11`, `D21`, `D24`)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 1` | **Status:** `Fixed & Re-Verified (Engine v5)`
- **Exact Oversight:** Lateral walks looked front-locked (`00:04.5`, `00:10.5`); `point` aimed horizontally into moving boxes (`00:15.0`) and Ate Bea's torso (`00:57.0`) instead of UP at the ceiling; and `hold_face` drew symmetrical crab-claw hands over Ate Bea's eyes like goggles (`00:57.0`).
- **Evidence:** Forensic Audit PDF (`def_05`, `def_09`, `def_11`, `def_21`, `def_24`).
- **Why It Was Overlooked:** `cutout_people_v2_ph.js` lacked true 3/4 facial parallax (far-ear tuck + far-eye foreshortening), world-vector deictic IK (`pointVec`, `lookY`), and hand-to-face exclusion guards.
- **Permanent Prevention (Engine v5):** Upgraded `cutout_people_v2_ph.js` with 3/4 directional walk profile, `computeAimVectorToTarget()` + `pointVec` / `lookY` deictic IK (`point_up`, `reach_up`, `hold_two_hands`, `gasp_recoil`), and automatic `hold_face` goggles block + hard QA gates `MISDIRECTED_POINTING` (`dot < 0.80` or pointing at co-actor) & `HAND_FACE_GOGGLES_POSE`.
- **Rule Location:** `modes/2.5d/engine/web/core/cutout_people_v2_ph.js`; `modes/2.5d/engine/web/core/spatial_guard_25d.js`; `engine/qa_env_audit.py`.

### `F-024` — Foreground Food Prop Occluding Child Face, Bed Clone & Dark-on-Dark Bolt Macro (EP03 Pt 2 Submission #1)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 2` | **Status:** `Fixed & Re-Verified`
- **Exact Oversight:** Despite `qa_env_audit.py` passing `29/29 (0 err, 0 warn)`, eyes-on Role 2 visual inspection caught 4 real flaws: (1) `biscuitTin`/`breadBag` on `kitchen_hero_counter` sat directly in front of shorter `kid_narrator`'s face in `S12–S13`; (2) `sleepingLayer` stayed visible on the bed behind awake standing `kid_narrator` in `S05–S06` (visual clone); (3) dark iron `macroBolt` blended into dark timber in `S17`/`S22`; (4) Pt 1 `S29` tight zoom clipped `"P"` in `"Peb. 2005"`.
- **Evidence:** `ep03_kisame_pt2_sets.js` (`kitchen_hero_counter`, `child_bedroom_night`, `hatch_bolt_macro`); `pt2_sheet_A_S01_S15.jpg` (`S05`, `S06`, `S12`, `S13`), `pt2_sheet_B_S16_S29.jpg` (`S17`, `S22`), `pt1_S29_no_abangan.jpg`.
- **Why It Was Overlooked:** Automated spatial/frustum QA verifies actor-solid Box3 clearance and rim contrast, not foreground tabletop prop sightline occlusion for shorter child actors or duplicate `sleepingLayer` cutouts behind awake characters.
- **Permanent Prevention:** Always visually inspect contact sheets AND Captions-OFF Story-Sync frames (especially child actors behind tables/counters); hide `sleepingLayer` whenever that character stands awake in the same bedroom; light metallic macro props with brushed-steel albedo + dedicated front work-key light.
- **Rule Location:** Fixed in `ep03_kisame_pt2_sets.js`, `ep03_kisame_pt2_scene.js`, `ep03-ang-mantsa-sa-kisame/pt1/episode.json`, and `ep03-ang-mantsa-sa-kisame/pt2/episode.json`.

### `F-025` — Soot-Imprint Quilt Occlusion, Clipped `"Huling Pahina"` Label, Bulb-Blocked Ceiling Stain & `shocked` Auto-Blink (EP03 Pt 2 Complete Finale Pre-Push Visual QA)
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 2 (Complete Finale)` | **Status:** `Fixed & Re-Verified`
- **Exact Oversight:** Despite `qa_env_audit.py` passing `47/47 (0 err, 0 warn)`, pre-push visual sheet inspection caught 4 real flaws: (1) `finaleSootImprint` (`S42c`) drew the default bedroom quilt over both siblings' mouths/noses/chins instead of showing them staring up from the dining table; (2) `"Huling Pahina"` date backing box collided with the black ceiling hatch box at `hx = 0.44 * cw` (`S26`, `S31`, `S42a`, `S42b`); (3) the hanging dining bulb (`z=-0.20`) sat dead-center in the upward sightline of `S45–S46`, blocking the blooming wet dark ceiling stain (`z=-0.78`); (4) `cutout_people_v2_ph.js` auto-blinked at `shotElapsedSec ~ 2.35s` even during `shocked`/`scared` terror (`S23`, `S43`).
- **Evidence:** `finale_sheet_1_polish.jpg` (`S23`), `finale_sheet_2_climax.jpg` (`S26`, `S31`, `S42a–c`, `S43`, `S45`, `S46`); `modes/2.5d/engine/web/core/{illustration_renderer_25d.js, cutout_people_v2_ph.js, runtime_25d.js}`; `ep03_kisame_pt2_sets.js`.
- **Why It Was Overlooked:** `buildOverheadSketchSheet()` assumed a bedroom quilt layout without a `dining_table` surround option, hardcoded a fixed `210px` date box next to `hx = 0.44`, and `setPose()` triggered its deterministic `elapsed ~ 2.35s` natural blink without excluding `shocked`/`scared` expressions.
- **Permanent Prevention:** Added `sceneSurround: 'dining_table'`, `hidePillows`, `hideQuilt`/`quiltTopNorm`, dynamic `measureText()` date box width, and shifted `hatchReachOverlay` (`hx = 0.55 * cw`) in `illustration_renderer_25d.js`; excluded `shocked`/`scared` from auto-blink in both `cutout_people_v2_ph.js` and `runtime_25d.js`; placed `diningCeilingStain` at `z=-1.55` past the hanging bulb (`z=-0.20`) with camera angles looking past the bulb.
- **Rule Location:** `modes/2.5d/engine/web/core/{illustration_renderer_25d.js, cutout_people_v2_ph.js, runtime_25d.js}`; `ep03_kisame_pt2_sets.js`; `ep03_kisame_pt2_scene.js`; `ep03-ang-mantsa-sa-kisame/pt2/episode.json`.

### `F-026` — EP03 Pt 2 Finale D-Grade Horror Craft, Stick/Claw-Machine Hand, Nonsensical Hatch-in-Bed POV, Off-Model Tatay, Snapped Ink Reveal, Excessive Shake, Repeated Ending Frames, Text End Card & Neglected Kitchen Props
- **Date:** `2026-12-27` | **Mode:** `2.5D` | **Episode:** `ep03-ang-mantsa-sa-kisame` | **Part:** `Pt 2 (Complete Finale)` | **Status:** `Fixed & Re-Verified`
- **Exact Oversight:** Passing `qa_env_audit.py` (`47/47`) masked massive artistic/craft failures graded **`D`** by the user: (1) monster hand was 5 black strokes, then a claw-machine fan instead of a pale anatomical human-like hand; (2) sketch put a nonsensical floating hatch box inside the bed/table drawing instead of first-person ceiling POV reaching in from the frame edge; (3) Tatay drifted off-model from posted Part 1 (`#b47850` + heavy bruised `tiredEyes`) and used `worried`/`sad` early instead of unsettling `suspicious` tension before the `S36` reversal; (4) `S42` soot self-imprint snapped `visible = true` with zero creeping droplet animation and violent nonstop `21–24 rad/s` shaking; (5) `S44–S47` repeated the same blurry floating black dot and ended on a `WAKAS` text card instead of escalating horror animation hard-cutting to pitch black; (6) kitchen props (`litsong manok`, bread bag, `biskwit` tin, sandwich plate) were neglected primitive blobs/boxes.
- **Evidence:** `horror_audit_before.jpg` (`S08`, `S09`, `S11`, `S13`, `S26`, `S31`, `S42b–d`, `S44–S47`) vs `horror_audit_after_v4.jpg`.
- **Why It Was Overlooked:** Treated automated spatial QA and overlap fixes as sufficient instead of grading every frame (including kitchen food props, horror anatomy, POV logic, motion pacing, and ending craft) with brutal A24 horror-director eyes.
- **Permanent Prevention:** Restored exact Part 1 Tatay palette & gentle `tiredEyes` crease; added reusable `expr: 'suspicious'` (`cutout_people_v2_ph.js`), first-person foreground pale anatomical human horror hand (`drawHumanHorrorFinger` + `drawHorrorHatchAndMonsterHand`), deterministic creeping fractal ink-bloom `buildAnimatedSootRevealSheet()` (zero double-text date swap), `buildCeilingMonsterHandProp()` lunge + first-class `cutToBlackAtU` in `runtime_25d.js` (zero text ending), calm A24 dread stillness with single damped impact recoil, hero-detail kitchen props in `props_25d_kit.js`, and 4 distinct escalating ending beats (`S44–S47`).
- **Rule Location:** `modes/2.5d/engine/web/core/{illustration_renderer_25d.js, cutout_people_v2_ph.js, props_25d_kit.js, runtime_25d.js}`; `ep03_kisame_cast.js`; `ep03_kisame_pt2_sets.js`; `ep03_kisame_pt2_scene.js`; `ep03-ang-mantsa-sa-kisame/pt2/episode.json`.

### `F-027` — EP05 Speed-Run Bypassed Repo MD Rules (Zero-Neglect, Solid Untextured Colors, >5.5s Static Shots, Literal Thought Bubble, Missing `DIRECTOR_RATIONALE.md`)
- **Date:** `2026-12-29` | **Mode:** `2.5D` | **Episode:** `ep05-sir-noel` | **Part:** `Full (3:13)` | **Status:** `Hard-Gated in Code (EP05 Awaiting Proper Rebuild)`
- **Exact Oversight:** Agent speed-ran a 3:13 episode without reading/obeying the repo's `.md` rules: (1) skipped `DIRECTOR_RATIONALE.md`, `FAILURE_LEDGER.md` acknowledgment, and Complete Prop Inventory; (2) built crude untextured solid-color primitives (`BoxGeometry` espresso machine, flat towel/table/fork/sky) violating `STYLE_BIBLE.md §2-3` and the Zero-Neglect Law; (3) drew a literal floating `rivalBubble` with a primitive circle-and-rectangle person (`F-001` regression); (4) created 13 shots exceeding the `5.5s` pacing cap (up to `18.6s` static holds); (5) omitted `updateAmbient()` living motion; and (6) locked `approval_lock.json` despite 10+ occlusion/off-camera-actor fails because `approval_lock.py` didn't mechanically block on QA.
- **Evidence:** `python engine/qa_md_rules.py modes/2.5d/stories/ep05-sir-noel` caught all 5 MD violations (`MISSING_DIRECTOR_RATIONALE`, `SHOT_TOO_LONG` x13, `LITERAL_THOUGHT_BUBBLE_BANNED`, `SOLID_UNTEXTURED_MATERIAL` x6, `NO_AMBIENT_MOTION`), and `qa_episode_gate.py` caught `dsl_failed(30), occ=10`.
- **Why It Was Overlooked:** Prose rules in `.md` files had zero mechanical enforcement inside `preview_animatic.py`, `approval_lock.py`, or `build_episode.py`, so an agent optimizing for speed bypassed them completely.
- **Permanent Prevention:** Built `engine/qa_md_rules.py` + `engine/qa_episode_gate.py` and wired them directly into `preview_animatic.py`, `approval_lock.py lock`, and `build_episode.py` (Colab) so **any** agent making an episode is mechanically blocked along the way with exact `.md` file citations (plus 9/9 permanent mutation tests in `tests/test_md_enforcement_gates.py`). Human-in-the-loop audition/sign-off stays optional (`--require-human-signoff`), while production quality gates are always strictly enforced.
- **Rule Location:** `engine/qa_md_rules.py`; `engine/qa_episode_gate.py`; `engine/preview_animatic.py`; `engine/approval_lock.py`; `engine/build_episode.py`; `tests/test_md_enforcement_gates.py`; `modes/2.5d/EPISODE_CHECKLIST.md`.

### `F-028` — EP05 v5/v6 Plastic Blender Look, `makeSmoothMattePlasterMat({ object })` White Wall Bug, 4.99s `S03a` Clock Hold & Skipped Role-2 QA Scorecard
- **Date:** `2026-12-29` | **Mode:** `2.5D` | **Episode:** `ep05-sir-noel` | **Part:** `Full (3:13)` | **Status:** `Fixed & Code-Gated`
- **Exact Oversight:** (1) Blender-authored `.glb`s used flat uniform PBR colors with zero bump/roughness maps or contact AO, looking smooth/plastic vs. *Ang Mantsa sa Kisame*'s tactile matte-PBR diorama; (2) when rebuilding `city3d_stage.js`, called `makeSmoothMattePlasterMat({ baseHex: '#b8a890' })` instead of numeric hex `0x9c8b73`, silently turning the cafe walls pure white; (3) left `S03a` wall-clock insert at `4.99s` while the voiceover was describing Sir Noel's appearance; (4) skipped updating `FAILURE_LEDGER.md`, `DIRECTOR_RATIONALE.md`, `DECISIONS_25D.md`, and running independent Role-2 Adversarial QA (`qa_scorecard.json`) before pushing.
- **Evidence:** User screenshot `media_1798531748013_2d2c685e.jpg` (white plaster wall); `city3d_stage.js:295` (`makeSmoothMattePlasterMat({ baseHex })`); `episode.json` (`S03a: 17.66 -> 22.65 = 4.99s`).
- **Why It Was Overlooked:** `qa_md_rules.py` did not check for `makeSmoothMattePlasterMat({ ... })`, did not cap actor-less insert shots below `4.2s`, and did not enforce `--require-scorecard` for Role-2 independent grading.
- **Permanent Prevention:** Added `PLASTER_MAT_OBJECT_ARG_BUG`, `INSERT_SHOT_TOO_LONG`, `MISSING_E3_DIORAMA_STANDARD_ACK`, and `check_role2_scorecard()` (`--require-scorecard`) to `engine/qa_md_rules.py`; codified the Upgraded *Ang Mantsa* `E3` Connected Diorama recipe in `modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md`; fixed plaster texture + barista shelves + `1.74s` `S03a` clock snap; and ran fresh independent Role-2 Adversarial QA (`qa_scorecard.json`).
- **Rule Location:** `engine/qa_md_rules.py`; `modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md`; `modes/2.5d/engine/web/core/city3d_stage.js`; `modes/2.5d/stories/ep05-sir-noel/qa_scorecard.json`.

---

## Template For Future Failure Entries (Copy & Fill)

```markdown
### `F-XXX` — <Short Title>
- **Date:** `YYYY-MM-DD` | **Mode:** `2.5D` / `3D` / `Shared` | **Episode:** `<slug>` | **Part:** `Pt X`
- **Exact Oversight:** <Precise description of what was neglected, broken, or rushed>
- **Evidence:** <Exact file path + line range, shot ID, timestamp, or log excerpt>
- **Why It Was Overlooked:** <Honest root cause — e.g. skimmed doc, assumed "minor", no check>
- **Permanent Prevention:** <Exact concrete rule or code check that stops this from repeating>
- **Rule Location:** <Path to updated doc or code>
```
