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
| **Total Recorded Failures** | **`12`** | `F-001`–`F-005` (EP01 My Twin) + `F-006`–`F-008` (EP02 Pt 1) + `F-009`–`F-010` (EP02 Pt 2) + `F-011`–`F-012` (EP02 Pt 3) |
| **2.5D Failures** | **`10`** | `F-001`, `F-002`, `F-003`, `F-006`, `F-007`, `F-008`, `F-009`, `F-010`, `F-011`, `F-012` |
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
