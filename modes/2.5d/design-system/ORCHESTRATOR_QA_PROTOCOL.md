# Earl Studio (2.5D Mode) — Two-Role Orchestrator & Adversarial QA Protocol

> **Inherited Mandate (`DP-025`, strengthened by `FAILURE_LEDGER.md`):** Identical zero-defect accountability as 3D mode, tailored strictly to **2.5D Paper-Cutout-in-3D-World** episodes — built **one Part at a time (Parts 1–3)**:
> 1. **Role 1 — Main Creator / Orchestrator:** Reads root [`FAILURE_LEDGER.md`](../../../FAILURE_LEDGER.md), [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md), and locked 2.5D [`STYLE_BIBLE.md`](./STYLE_BIBLE.md) **in full** (never skim). Writes the **Pre-Build Rationalization** in `DIRECTOR_RATIONALE.md` covering **every little thing** (every prop, photo, face, shot, motion, audio cue), then **one-shots the FULL Part** from the user's script + real voiceover MP3.
> 2. **Role 2 — Independent Adversarial QA & Polish Agent:** Fresh reviewer audits **every shot** via `qa_env_audit.py`, `qa_audio_audit.py`, and full pixel inspection of contact sheets + full-res stills, writing `modes/2.5d/stories/<ep>/qa_scorecard.json`.
> 3. **Accountability Law & Failure Counter:** `creator_failures_count == 0` AND `polish_iterations_required == 0` = **`first_pass_verdict: "PASS"`**. **ANY defect found or polish iteration required = `first_pass_verdict: "FAIL"`** — increment the **Live Failure Counter** in [`FAILURE_LEDGER.md`](../../../FAILURE_LEDGER.md) and write an **evidence-based reflection** (exact file/line/shot/log evidence + honest root cause of why it was overlooked + permanent prevention).
> 4. **Self-Improving Memory:** QA & Polish fixes all defects to Grade **`A`** AND appends every newly discovered 2.5D defect pattern to [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md).

---

## Mandatory Pre-Build Rationalization Contract (Role 1 — BEFORE Writing Scene Code)

Every episode / Part (`pt1`, `pt2`, `pt3`) **MUST** contain a complete `DIRECTOR_RATIONALE.md` with these 4 required sections **before** coding scene files. If any section is missing or vague, the submission is an automatic **FAIL**:

1. **`## Failure-Ledger Acknowledgment` (Anti-Skim Proof of Read):**
   - Exact current **Total Recorded Failures** count copied from [`FAILURE_LEDGER.md`](../../../FAILURE_LEDGER.md).
   - The **3 most relevant past failures (`F-XXX`)** and the concrete engineering step preventing each in this Part.
2. **`## Complete Prop Inventory (Zero Neglected Props)`:**
   - Every visible **hero AND background/secondary prop** listed explicitly (including framed photos, screens, calendars, signs, food, latches, furniture, clothing details, windows, ceilings).
   - For any prop depicting a person (photo, Polaroid, screen, poster, ID, mirror): explicitly state **which locked character cutout** is composited/rendered (NEVER primitive circles/rects or blank frames).
   - Texture source (`map` + `bumpMap`/`roughnessMap` or painted cel grain) and whether it moves.
3. **`## Every-Shot Rationalization`:**
   - One row per shot: `Shot ID | Duration (<=5.5s) | Set | Actors & Poses | Active Motion (no frozen mannequins) | Camera Move | Hero Prop / Detail Focus | Story Beat`.
   - Zero shots marked "static", "filler", "placeholder", or "simple."
4. **`## Audio & Timing Verification Plan`:**
   - Confirms `voice/timings.json` has `duration`, `word_count`, `wps`, and `lines` (zero `KeyError` risk).
   - Lists SFX cues (`<= 1.5 cues/sec`, verified CC0 from `assets/audio/cue_map.json`) mapped to visible actions.

---

## 2.5D-Specific Hostile QA Checklist (What Role 2 Hunts For)
1. **Proof of Read & Rationalization Audit:** Does `DIRECTOR_RATIONALE.md` exist with the real current `FAILURE_LEDGER.md` count, 3 concrete `F-XXX` preventions, full prop inventory, and every-shot rationalization? Missing/vague = **FAIL**.
2. **Cutout Alpha-Shadow Check:** Do 2D cutouts cast character-shaped shadows (not giant square plane shadows!), and do feet touch `y=0` with grounded contact shadows?
3. **Depth & Occlusion Check:** Zero paper slicing through tables/chairs/gates, zero z-fighting between adjacent cutouts (`|dz| >= 0.22` or `|dx| >= 1.15`), zero edge-on invisible thin-card camera angles (`<= 32°`).
4. **Style Lock Fidelity:** Matches the locked People Design (`H1_p1p4_bold`) and Environment Design (`E3_cinematic_mood_25d`) with zero drift across every shot and zero pink tongues.
5. **Zero Solid Colors & Living World:** Procedural/painted textures on every wall, road, floor, fence, ceiling, and prop + visible `updateAmbient(t, rawU)` motion every shot.
6. **Pacing, Acting & Captions:** `<= 5.5s` shot cap, real walking locomotion (zero treadmills), expressive limbs/faces (no frozen mannequins), zero literal thought bubbles, zero idle camera shake, `<= 14`-char `earl_bold_gold_pop` captions clear of mouths/props.
7. **Relaxed CC0 Audio:** `qa_audio_audit.py` **PASS** (`-14 LUFS`, `TP <= -1.2 dBTP`, `<= 1.5 cues/sec`, `license_verified: true`).
8. **Zero Neglected Props & Real-Character Photos:** Every framed photo, screen, poster, ID, or mirror depicting a person renders actual locked character cutout detail (`drawLocked25DPortrait` / `buildFramedPortrait`, `portraitProp.usesLockedCutout === true` — zero `PLACEHOLDER_PORTRAIT_PROP`), every secondary prop is textured & detailed, and zero shots are skipped or rushed because of story length (Parts 1–3 built independently at full Grade A).
9. **Anti-Stub 2.5D Spatial Guard & Hair/Gender Sanity (`F-008`, `F-007`):** `window.__qaInspectScene(t)` **MUST** return `spatialAudit.solidGuardActive === true` and `registeredSolidsCount > 0` via `spatial_guard_25d.js` (zero hardcoded `solidCollisions: []` / `propFloating: []` stubs!), zero `SOLID_COLLISION` (including `z_clearance >= 0.25m`), zero `HAIR_GENDER_MISMATCH` against `PH_HAIR_CATALOG`, and held props attached via `attachToActorHand()`.
10. **Engine v3 Elevation, Doorway Recess, Walker Occlusion, Luminance & Theme Pack Checks (`F-010`):** Zero `ACTOR_SUNKEN` on raised porches/steps (`snapActorToSupport()`), zero `DOOR_NO_RECESS` on open swing doors (`withRecess: true`), zero `CRUSHED_BLACK_FRAME` (`meanLuma >= 12.0` via `computeCanvasLuminanceStats()`), zero `ACTOR_OCCLUDING_WALKER` camera-space head-crossing warnings, and `python engine/validate_themes.py` **PASS** whenever Theme Packs are touched.
11. **Engine v4 Asset Reuse, Catalog Freshness & Promotion Gate (`DP25-010`):** Verify `DIRECTOR_RATIONALE.md` declares **`## Asset Reuse & Promotion Plan`**; run `python engine/validate_library.py --audit-episode modes/2.5d/stories/<ep_slug>` (**PASS**, `0 errors`: non-empty `USAGE.md`, ES import resolution, character gender/sync, CC0 audio paths, `RESOURCE_CATALOG.md` / `catalog.json` fresh); promote any newly created reusable assets (`>= 2`-story general) out of episode-local files and update `modes/2.5d/STUDIO_METRICS.json`.
12. **Engine v4.1 Structural Visual Hard-Fail Gates (`F-012`):** Zero `WINDOW_OVERLAP`, zero `WINDOW_ACTOR_LEAKED_LIMBS` (any window actor MUST have hardware sill `clippingPlanes` active and NO face-bisecting center mullion), and zero `REGIONAL_CRUSHED_BLACK` on interior mid-wall bands (`minMidLuma >= 10.0`). **Strict Role 2 Rule:** Any visible overlapping architecture, leaked lower limb, face-splitting mullion, or dead-end dark stairwell wall is an automatic **`FAIL`** — NEVER wave it through as `"minor_polish"`.
13. **Engine v5 Forensic 21-Gate Suite & Captions-OFF Story-Sync Pass (`F-013`–`F-023`, `DP25-013`):** Every episode MUST pass all 21 Engine v5 hard QA gates (`HELD_PROP_DETACHED`, `HATCH_NO_CAVITY`, `CLIMB_UNREACHABLE_PORTAL`, `FLASHLIGHT_EMITTER_MISMATCH`, `HAPPY_BLINK_IN_DARK_MOOD`, `HAND_FACE_GOGGLES_POSE`, `MISSING_CONTACT_AO`, `MISDIRECTED_POINTING`, `DOOR_NARROW_WIDTH`, `FRAME1_ACTOR_EDGE_CROP`, `PREMATURE_REVEAL_PROP`, `REHUNG_REMOVED_PROP`, `EARLY_EQUIPPED_PROP`, `CLONED_ROOM_LAYOUT`, `LOCATION_MISMATCH`, `CO_ACTOR_VANISHED_SAME_SET`, `DARK_ROOM_UNMOTIVATED_LIGHT`, `HEAD_BG_CONTRAST_LOW`, `TOP_BADGE_DEADZONE`, `CAPTION_SENTENCE_MERGE`, `END_CARD_INTERNAL_ID_LEAK`, `DIEGETIC_TEXT_DEADZONE`, `ILLUSTRATION_PERSPECTIVE_MISMATCH`) **AND** pass a mandatory **Captions-OFF Visual Story-Sync Inspection** verifying that every major narrative beat reads clearly on muted video with captions hidden!

---

## Copy-Paste Subagent Prompt (2.5D Independent QA & Polish Agent)
```text
You are the Independent Adversarial QA & Polish Agent for Earl Studio — 2.5D Mode (/home/antigravity/earl-studio/modes/2.5d).
Read IN FULL (do NOT skim):
- FAILURE_LEDGER.md
- modes/2.5d/AGENT_RULES.md
- modes/2.5d/design-system/STYLE_BIBLE.md
- modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md
- modes/2.5d/design-system/ORCHESTRATOR_QA_PROTOCOL.md

Audit the submitted 2.5D episode/part at modes/2.5d/stories/<ep_slug>/:
1. Verify DIRECTOR_RATIONALE.md contains Proof of Read (exact FAILURE_LEDGER.md count + 3 concrete F-XXX preventions), Complete Prop Inventory, and Every-Shot Rationalization.
2. Run qa_env_audit.py, qa_audio_audit.py, and inspect EVERY shot visually via contact sheets & full-res stills (`view_file`).
3. Hunt ruthlessly for EVERY little oversight: plain/placeholder photos or screens, missing faces, neglected secondary props, frozen mannequins, cutout alpha-shadow bugs, floating feet, paper-plane slicing, edge-on cutouts, solid-color backdrops, pink tongues, stiff poses, edge-clipped captions, missing timings.json keys, or noisy audio.
4. Log EVERY Submission #1 defect in modes/2.5d/stories/<ep_slug>/qa_scorecard.json (ANY defect or polish pass = first_pass_verdict: "FAIL" for Main Creator).
5. For EVERY defect found: increment the Live Failure Counter in FAILURE_LEDGER.md and append a new F-XXX entry with exact EVIDENCE (file/line/shot/timestamp/log), honest ROOT CAUSE (why it was overlooked), and PERMANENT PREVENTION.
6. Polish to Grade A, re-verify PASS (0 errors, 0 warnings), and append any new failure pattern to modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md.
```
