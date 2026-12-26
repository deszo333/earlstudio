# Earl Studio — JT-Animation, Acting & Camera Guide

> **Status:** **LOCKED (`DP-015`)** — Core Law: ***Nothing is static — ever. Every frame is alive in JT-animation style.***
> **Rig & Core Modules:** `engine/web/archetypes/r6_v4.js`, `engine/web/core/faces_v4.js`, `engine/web/core/animator.js`, `engine/web/core/story_fx.js`.

---

## 1. Articulated Matte `r6_v4` Rig Contract

While preserving the **locked matte curved R6 look** (`roughness >= 0.88`, `metalness: 0.0`, `LatheGeometry` head, curved `1.88 rad` face arc, zero black outlines), rigs expose articulated internal pivots so hands, arms, legs, torso, and hair act expressively instead of swinging like rigid bricks:

- **Core hierarchy:** `body` (root/bounce/weight), `upperBody` (waist/spine tilt & counter-twist), `head` (neck pivot).
- **Articulated arms:** `armL`/`armR` (shoulder + clavicle shrug offset) → `elbowL`/`elbowR` + forearm segment → `wristL`/`wristR` → `handL`/`handR` (prop socket with wrist flick).
- **Articulated legs:** `legL`/`legR` (hip pivot) → `kneeL`/`kneeR` + shin segment → `ankleL`/`ankleR` (heel-strike / toe-off planting).
- **Secondary-motion pivot:** `hairPivot` (drape/ponytail/pigtails follow-through lag & bounce).
- **Hair clearance rule:** Crown hair meshes MUST sit clear of the domed `LatheGeometry` forehead rim (`messy_dad` z-fighting fix) so zero dark scalp speckles appear from any angle.
- **Canvas cache rule:** Allocate **one** `1024×1024` offscreen face `<canvas>` per actor and update in-place (`tex.needsUpdate = true`). Never reallocate/dispose per frame.

---

## 2. The 6 Required Motion Principles (Ban Un-Eased Sine Loops)

Never drive poses with raw symmetric `Math.sin(t)` loops or hard-zero frame resets without shaping. Every procedural action in `animator.js` applies:

1. **Anticipation (Wind-Up):** Brief opposite pull-back before major throws, points, pushes, walks, or recoils (e.g., shoulder pulls back before `rage_throw`; hesitate/draw-back before `pawn_handover`).
2. **Ease-In / Ease-Out Arcs:** Use exported pure easing curves (`smooth`, `easeOutCubic`, `easeInCubic`, `backOut`, `elasticOut`, `dampedSpring`) — limbs travel on curved arcs, never linear straight lines.
3. **Overshoot & Settle (`backOut` / `dampedSpring`):** Actions snap slightly past their target pose then settle cleanly (rage point jab-hold-tremble, shock jump recoil, prop pop-in).
4. **Follow-Through & Overlapping Action:** Arms, wrists, head, and `hairPivot` lag behind `upperBody` and `body` by slight phase offsets (`0.08–0.18s`), avoiding robotic unison stops.
5. **Continuous Weight Shift & Breathing:** Even during "still" dialogue or listening, characters shift weight between hips, breathe subtly (`upperBody` lift + clavicle shrug), turn head toward speakers (`headYaw`/`headPitch`), and blink/glance — **zero frozen statues!**
6. **Secondary Motion on Props & Clothing:** Handheld shopping bags carry pendulum swing lag; flying clothes rotate/billow with textured fabric weaves and bounce softly into a grounded pile; door hinges creak/swing/slam in response to characters.

---

## 3. Multi-Worker Determinism Law (CRITICAL)

`engine/build_episode.py` splits rendering across **4 independent worker processes** starting at arbitrary frame indices (`window.setFrame(t)`).

- **Every** animation preset, spring, overshoot, blend, FX burst, and ambient loop **MUST be a 100% pure deterministic function of `t`, `localT`, `rawU`, and shot metadata.**
- **NEVER** rely on mutable frame-to-frame accumulators (`pos += vel`, `lastExpr`, stateful damping buffers) — they break when worker 2 starts mid-shot!

---

## 4. Speed-Coupled Walk Stride & Zero Foot-Sliding

- Compute instantaneous/average ground speed from `spec.pos → spec.to` divided by shot duration (`moveDist / duration`).
- Couple **stride frequency AND leg swing amplitude** directly to `moveDist` and `duration` — short hesitant walks (`0.35 u/s`) take smaller, slower steps; brisk mall walks (`0.95 u/s`) take wider, bouncier steps.
- Shape vertical bob with **contact / passing / high-point** gait phases (`knee` bend + `ankle` heel-strike/toe-off), **hip sway** (`body.rotation.z`), **torso counter-twist**, and **opposite arm swing** with elbow bend.

---

## 5. Prop-Synced Action Timing & Expressive Presets

- Pass full `opts` into `applyAction(rig, preset, t, opts)`:
  `{ localT, rawU, duration, moveDist, talk, isSpeaking, wordEnergy, headYaw, headPitch, emotionIntensity, phaseOffset }`.
- **Prop-Sync Rule:**
  - `rage_throw` MUST derive launch cycles from `localT`/`rawU` synchronized to `flyingClothes` launch windows (`i = 0..9`).
  - **All thrown items (including duffel `i = 9`) MUST finish landing by `u <= 0.88`** with a gentle bounce into a persistent grounded **`pileGroup`** (never cut mid-air or teleport on shot transition!).
  - Handovers (`pawn_handover`, `clerk_inspect`) sequence realistically: *laptop slides → brief clerk inspection pause → stamp/cash slides* — never both sliding at once blindly.
  - Doors (`doorPivot` interior + hinged porch door) react physically to peeking, entering, and slamming.
- **No robotic loops in desk/idle presets:**
  - `work_type`: irregular typing bursts + mouse reach + occasional tired sigh/head shift (not synchronized 90° metronome pistons).
  - `study_write`: writing stroke pauses + free hand steadying notebook.
  - `think_worry`: expressive hand-to-chin/brow fidget, glances, shoulder droop — **never frozen arms.**
  - `crouch_cry`: grounded knee-bent crouch (zero hovering/floor clipping) with sobbing shoulder hitches.

---

## 6. Facial Acting (`faces_v4.js` `v4.2+`)

- **ZERO pink tongues** (`#18181f` cavity + `#f8fafc` teeth only).
- **12 supported expressions:** `neutral`, `happy`, `sad`, `crying`, `guilty`, `angry`, `shocked`, `scared`, `determined`, `exhausted`, `smug`, `laugh`.
- **Staggered blinks** (including gentle squint pulse while `crying`) and **live `lookX`/`lookY` pupils** (including `shocked` and `scared`, plus subtle gasp modulation when talking).
- **Word-timed mid-shot expression flips** driven by `timings.json` stressed words (e.g., `happy → shocked`, `neutral → sad → crying`).
- **Speaker-accurate lip-sync:** Drive mouth openness from real speaking energy (`isSpeaking` / `wordEnergy`). **NEVER pass phantom `talk: 0.25` to silent actors!**

---

## 7. Camera Discipline & Framing Rules

- **Zero continuous camera shake.** Smooth dollies, gentle push-ins (`+8–12%`), and clean rack/drift motion only.
- **Impact punch ONLY:** `getImpactShake(kind, localT, dur)` strictly for physical impacts (door slam, duffel thud, sudden rage hit), decaying cleanly within **`<= 0.35s`** (`0` everywhere else).
- **Head-relative close-ups:** Compute tight close-up targets from `headPos(actor)` so moving or crouching characters are never decapitated or lost off-edge.
- **Full actor visibility & subtitle clearance:** Every key actor inside `|NDC x| <= 0.92`, `z > 0.1`; never let chins, mouths, or focal props fall inside the **`top: 66–80%`** `earl_bold_gold_pop` subtitle safe band.
- **No literal thought/memory bubbles:** Convey inner thoughts strictly via framing, cutaways, lighting temperature, and acting.

---

## Universal Story-Beat Actions & Smooth Emotion Fades (`DP-023`)

Use concrete line-specific actions instead of repeating `idle_talk`:
- `spin_twirl` (`turns`, `dir`) — joyful/proud 360° twirl with flared arms and hair follow-through.
- `fix_hair` — both hands lift sequentially to tuck/adjust hair, glasses, hat, or collar.
- `carry_place` (`placeAt`, `moveDist`) — walks carrying a prop and leans forward to set it gently down.
- `open_door` (`side`) — reaches handle, pulls door open, steps back into doorway frame.
- `sit_wait` (`seatDrop`, `handsOnTable`) — grounded seated posture with natural table/lap hands and glances.
- `head_turn_react` (`reactAt`, `fromYaw`, `toYaw`, `fromPitch`, `toPitch`, `seated`) — quiet downcast hold → reactive head/shoulder turn on a lighting or sound cue.
- `slump_sway` (`speed`) — heavy exhausted/drunk/defeated sway with lagging arms.
- `kneel_reach` (`side`) — trembling kneel + careful forward hand reach.

### Gradual Emotional Fades (`faces_v4.js` + `r6_v4.js`)
- New subtle expressions: **`hopeful`** (warm closed smile) and **`heartbroken`** (drooping brows, glistening lower lid, quivering downturn).
- Call `evalFaceBlend(spec, rawU, t, words)` and pass `blendTo` / `blendAmt` to `actor.userData.updateFace(...)` so faces melt smoothly between emotions (e.g., `hopeful → heartbroken` over `0.9s`) instead of snapping in 1 frame.

### Triggered Lighting, Steam & Time-Passing Props (`story_fx.js`)
- `buildLightSweepSystem(group, opts)` — passing vehicle headlights, flashlight, lightning, doorway light spill (`update(rawU, active)`).
- `buildSteamSystem(group, pos, opts)` — rising translucent steam/smoke wisps for hot food, coffee, kettles, or cold breath.
- `buildCandleFlickerLight(group, pos, opts)` — organic flickering candle/lantern/torch light + soft glow halo.
- `buildStoryClock(group, pos, opts)` — PBR wall clock with `setTime(hours, minutes)` across cuts + live ticking second hand.
