# Earl Studio — User Prompt Iteration History & Critique Chronicle

> **Purpose:** Permanent institutional memory of **every iteration, reference, frustration, rejection, and standing directive** from `DP-001` through `DP-015` — so future AI agents **never** force the user to repeat themselves or drift back to C-tier habits.
> **Companion Log:** [`DECISIONS.md`](../DECISIONS.md) (structured per-commit `DP-XXX` entries).

---

## 1. Chronological Evolution (`V1 POC` → `A-Tier Masterpiece v4`)

### Phase 1 — V1 POC (`DP-001`, `2026-12-25 05:42 UTC`)
- Built separate POC `/home/antigravity/sa-barangay-na-ito` (`ep01-utang-counter.mp4`, `30.42s`).
- **What worked:** End-to-end Android-friendly Three.js + Playwright + FFmpeg pipeline works.
- **User critique / gap:** (1) `edge-tts` monotone delivery for drama, (2) raw un-beveled `BoxGeometry` characters looked too crude.

### Phase 2 — Genre-Agnostic Studio & Zero-Edit Colab (`DP-002`, `2026-12-25 05:56 UTC`)
- Pivoted from barangay-only stories to **any genre** (family drama, horror, fantasy, comedy, gods/monsters).
- Established 4-layer architecture (`design-system/` → `assets/` → `stories/` → `production/manifest.json` + static zero-edit `colab/runner.ipynb`) and strict HITL preview-first review gates.

### Phase 3 — Dual-Style Comparison & Anime Test (`DP-003`–`DP-005`, `06:08–06:15 UTC`)
- `DP-003` (`921b3f4`): Built `beveled_r6` (Style A) vs `chunky_toy` (Style B), plus `human` & `baby` archetypes and 1024px `faces.js`.
- `DP-004` (`91c0e38`): Added governance docs (`AGENT_RULES.md`, `HANDOVER.md`, `DECISIONS.md`).
- `DP-005` (`e3c3287`): User **rejected `chunky_toy`** (glossy vinyl pill shape) and asked for more anime-like animated 2D faces → built `beveled_r6_anime` (cel-shading + black inverted-hull outlines + live eye/tear/blink/talk engine).

### Phase 4 — Curved Roblox Head (`DP-006`, `06:22 UTC`)
- Commit `818b45a`: User uploaded `@r6rants` reference — **liked** animated anime expressions, **disliked** square cube head and heavy black outlines.
- Built `classic_r6_curved.js`: `LatheGeometry` rounded-cylinder head, curved face decal arc, wrapped painted plaid/denim clothing textures, daylight PBR lighting, zero outlines.

### Phase 5 — Matte `r6_v4` Lock & Genre Stress Test (`DP-007`–`DP-008`, `06:34–06:42 UTC`)
- `DP-007` (`3f3b000`): User sent 9 `@PetersGang` (*"A Sink MONSTER Lives in This TOWN"*) screenshots noting `v3` was **too shiny** and **faces were too small**. Built **`r6_v4.js`** (matte `roughness 0.90–0.94`, `metalness 0.0`, wider curved arc `1.88 rad`) + bold `faces_v4.js` + `modular_scene_kit.js`.
- `DP-008` (`aba4176`): User **LOCKED `r6_v4`**, `human`, `baby`, and `faces_v4`, and demanded proof of adaptability across fantasy/horror/scale → built `fantasy_horror_kit.js` (Fire Sword, Horror Monster, City Giant) + `detailed_city_kit.js`.

### Phase 6 — Permanent Guides, `@Chronoweft` Bosses, Subtitles & GitHub (`DP-009`–`DP-010`, `07:38–07:43 UTC`)
- `DP-009` (`9874f87`): User supplied **`@Chronoweft`** boss reference and **`"HEADS SHORTER."`** subtitle reference, plus requested retention pacing research and reusable Markdown guides. Locked `earl_bold_gold_pop` (`assets/subtitles/styles.json`), built `chronoweft_boss.js`, created `NEW_ASSET_GUIDE.md`, `CHARACTER_ARCHETYPE_GUIDE.md`, `BOSS_AND_MONSTER_GUIDE.md`, `PACING_GUIDE.md`.
- `DP-010` (`a245603`): Connected remote `deszo333/earlstudio` and synced `main` + `production`.

### Phase 7 — EP01 Part 1 `v1` ("F-Tier Slideshow") & Colab Fixes (`DP-011`–`DP-012`, `08:11–08:18 UTC`)
- `DP-011` (`46ab706`): Built EP01 *POV ng Anak* Part 1 (`laptop` pawned item, 8 static cuts, `30.08s`, `edge-tts` draft, `sfx_and_mix.py`, parallel `build_episode.py`, Colab push-back). *(Accidentally committed 31 `out/` files prior to `.gitignore` update.)*
- `DP-012` (`0257129`): Fixed Colab live streaming (`run_stream()`), `playwright install-deps chromium`, `ThreadingHTTPServer`, `spawn` worker pool, and added `**/out/` to `.gitignore`.
- **User verdict on v1:** Rated as **F-tier** — felt like a slow PowerPoint slideshow with dead pauses, stiff unmoving clones, sparse rooms, and too few scenes.

### Phase 8 — EP01 Part 1 `v2` Living Engine (`DP-013`, `08:48 UTC`)
- Commit `ce9154a`: Overhauled into 16 rapid-fire cuts (`26.25s`, `111 words`, `4.3 wps`), articulated waist/shoulder/hip pivots on `r6_v4.js`, 15 procedural presets in `animator.js`, `story_fx.js` (flying clothes, spring-pop memory bubbles, handheld shake), 6 sets in `interior_sets_kit.js`, and internal silence compression in `tts_edge_draft.py`.

### Phase 9 — EP01 Part 1 `v3` Critique & Polish (`DP-014`, `09:21 UTC`)
**Verbatim user critique recorded in `ORIGINAL_REQUEST.md`:**
> "Great the new one. I dont like the mouth tho especially with tongue. Also u made the memory bubble to literally thats just a suggestion. Thr video is shaking, some parts ae dont have face some parts are lacking bugging etc, cutted on the video . Do one last. Affer this if i dont want jt I'll stop foreverr. Make it masterpiece, all detailed and thorough . Cinematic. All details no throw away. Every frame, literally is perfect even not important ones. Details bro. Expressions. No static. Like an animation."

- Commit `147876f`: Removed ALL pink tongues (`faces_v4.js` `v4.2`), removed literal thought bubbles, replaced continuous shake with `getImpactShake()` (punch-only), added 3-point + cool rim + soft face bounce lighting and `buildAmbientMotes()`, verified 48 keyframes (`ep01-pov-ng-anak-pt1-v3`).

### Phase 10 — Current C-Tier Critique & A-Tier Masterpiece Mandate (`DP-015`, `2026-12-25 09:38 UTC`)
**Verbatim user request recorded in `ORIGINAL_REQUEST.md`:**
> "Okay what you did to the style, ensjre its saved so future videos i dont have to reitreate myself that i want the masterpiece style. Ensure its fully detailed no element is overlooked since its just on background. Which brings me to a point.
>
> Currently its good. I rate it C.
>
> To get to A level
> The background is just there. Not alive. Some even have plaij colors. Didnt i want originally that all background all element in the environment to be so detailed? You didn't follow it.
>
> Next
>
> Moving
>
> Like walking, actually hands, body movements, every movement in general is so stiff. I said i want jt animation style so everything should ba alive.
>
> Next
>
> Sound effects, like the throwing books, working, shock, door, and many more. Dont just limit your self to my example.
>
> Please cook. This is still c tier. Nowhere near masterpiece level. I'll upgrade the model to high just please. Improve yourself. Add another agent maybe to act as a doubtful qa video frames architecture checker. If it has like neglected element even window or just the floor or any solid color it will get mad. And please save it for future videos how your we made this, my iteration of prompts which is frustrating to not be back and forth.
>
> All models in teamwork should be helium high idc."

**Root causes confirmed by technical audit:**
- **91.3% (158/173)** of environment/prop materials were flat untextured solid colors with **0%** bump/roughness maps.
- **3 of 6** interior sets (`study_dining`, `pawnshop`, `mall_store`) had **no ceiling mesh**; dining chairs lacked legs; porch lacked iron railings; porch yard swallowed the asphalt road; `interior_sets_kit.js` had **0 `castShadow` meshes**; `messy_dad` hair z-fought on forehead across 6 shots.
- **6 of 16 shots** cropped or hid key actors outside camera frustums (`S04`, `S06`, `S07`, `S09`, `S10`, `S13`, `S14`).
- `r6_v4.js` lacked elbow/knee/wrist/ankle/hair secondary pivots and reallocated `1024×1024` canvases every frame.
- `animator.js` relied on symmetric pure sine loops with frame-resetting, foot-sliding, phantom `talk: 0.25` on silent actors, and unsynced `rage_throw` / `flyingClothes` (duffel `i=9` landed at `u = 1.055`).
- `sfx_and_mix.py` had only **6 mono synths** and zero ambience beds, footsteps, foley, or stereo width (`S03`, `S07`, `S12` were completely dry!).
- Governance docs (`STYLE_BIBLE.md`, `tokens.json`, `README.md`, `HANDOVER.md`) were still pointing at obsolete `DP-003` dual-style drafts!

### Phase 11 — Hardware Auto-Scaling, CC0 Audio Library & Relaxed Audio Mandate (`DP-016`–`DP-018`, `2026-12-25`)
- **`DP-016` (Hardware Auto-Scaling Renderer):** Upgraded `engine/build_episode.py` to probe CPU/RAM/VRAM/NVENC (`--workers auto`, `--gpu auto`, `--encoder auto`), using GPU EGL + `h264_nvenc` when usable with SwiftShader + `libx264` fallback, and scaling workers to `min(CPU, RAM, VRAM)`. `production/manifest.json` uses `quality.workers: "auto"` while `colab/runner.ipynb` stays static zero-edit.
- **`DP-017`–`DP-018` (55-Pack CC0 Audio Library):** Ingested verified **CC0 (public domain)** recordings via `tools/ingest_oga.py` (OpenGameArt) and `tools/ingest_freesound.py` (Freesound) — **55 packs / 537 files (~59 MB)** across `assets/audio/{people,sfx,ambience,music}/` with per-folder `README.md`, `_sources.json`, and `_freesound_sources.json`.
- **New Audio Iteration Lesson (*Messy Audio → Relaxed & Fitting Audio*):** Over-packed, frantic procedural SFX (e.g., dense `92`-cue synth mixes) sound **messy, harsh, and distracting**. New locked rule: **less is more.** Never spam random SFX. Every cue must match a **visible action** or **genuine emotional beat**; prefer curated **CC0 recordings** from `assets/audio/` over harsh procedural synths, backed by gentle ducked music and subtle room ambience.

---

## 2. "Never Repeat These Mistakes" Anti-Pattern Table

| # | Recurring Mistake | Root Cause | Permanent Fix / Gate |
| :-: | :--- | :--- | :--- |
| 1 | Leaving flat solid-color walls/floors/props | Taking shortcuts with `MeshStandardMaterial({ color })` | `pbr_textures.js` mandatory (`map`+`bumpMap`+`roughnessMap`); `window.__qaInspectScene()` fails on any solid color! |
| 2 | Missing ceilings, missing chair legs, missing railings, colliding porch/road | Skipping architectural elements assumed "off-camera" | [`ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md) + `qa_env_audit.py` ceiling & shadow checks |
| 3 | Dead frozen backgrounds | Only animating hero actors | Mandatory `group.userData.updateAmbient(t, rawU)` on **all** 7+ sets; `qa_env_audit.py` compares `t` vs `t + 0.35` `motionFingerprint` |
| 4 | Stiff mannequin acting & foot-sliding | Pure un-eased sine loops, hard frame resets, rigid brick limbs | Articulated `r6_v4` pivots + JT-animation 6 principles + speed-coupled stride + pure `t`-driven functions ([`ANIMATION_AND_ACTING_GUIDE.md`](./guides/ANIMATION_AND_ACTING_GUIDE.md)) |
| 5 | Goofy pink tongues in faces | Cartoon default mouth fill | `faces_v4.js` `v4.2+` strictly `#18181f` cavity + `#f8fafc` teeth — zero pink hues |
| 6 | Literal floating thought/memory bubbles | Over-literalizing script suggestions | Banned in `STYLE_BIBLE.md`; express memory/thought via visual cuts, lighting, and acting |
| 7 | Continuous camera jitter/shaking | Applying handheld noise on every frame | Banned; only `getImpactShake()` decaying `<= 0.35s` punch on real physical impacts |
| 8 | Glossy plastic characters or black outlines | Using `beveled_r6_anime` or `chunky_toy` defaults | Locked matte `r6_v4` (`roughness >= 0.88`, `metalness: 0.0`, `LatheGeometry` head) — automated check incl. glasses |
| 9 | Hollow 6-beep mono audio / silent cuts | Relying on generic `whoosh`/`boom` only | 4-bus stereo engine (`VO + Music + Ambience + SFX/Foley`), subtle ambience beds, `-14 LUFS`, `qa_audio_audit.py` |
| 10 | Cropped actors / subtitle collisions / forehead hair z-fighting | Inspecting only a tiny contact sheet | Full-res `start`/`mid`/`end` individual still review + `actorNdc` subtitle-band check + Doubtful QA Reviewer blocking below **A** |
| 11 | Asking user to edit Colab cells or leaving docs stale | Breaking repo contracts across turns | Static `colab/runner.ipynb`, control via `production/manifest.json` (`workers: "auto"`), keep `AGENT_RULES`/`HANDOVER`/`STYLE_BIBLE`/`registry.json` synced |
| 12 | **Messy / frantic SFX clutter & harsh synth spam** | Over-filling timelines with dense procedural cues regardless of visible action | **Relaxed & Fitting Audio Mandate:** less is more; match cues strictly to visible actions/emotional beats; prefer **CC0 recordings** from `assets/audio/` over harsh synths |

---

## 3. Standing User Preferences & How Future Videos Automatically Inherit Them

Every future episode starts automatically at **A-tier Masterpiece** across **any genre** because:
1. [`AGENT_RULES.md`](../AGENT_RULES.md) forces **every** agent to read [`ONE_SHOT_EPISODE_BLUEPRINT.md`](./ONE_SHOT_EPISODE_BLUEPRINT.md), `STYLE_BIBLE.md`, `USER_ITERATION_HISTORY.md`, and all Masterpiece guides **before writing a single line of scene/asset code**.
2. [`tokens.json`](./tokens.json) machine-locks `active_style: "r6_v4"`, matte roughness `>= 0.88`, `zero_solid_colors: true`, `allow_pink_tongues: false`, `no_continuous_camera_shake: true`, `no_literal_thought_bubbles: true`, `-14 LUFS`, and `minimum_ship_grade: "A"`.
3. Reusable engine modules (`pbr_textures.js`, `interior_sets_kit.js`, `detailed_city_kit.js`, `r6_v4.js`, `faces_v4.js`, `animator.js`, `story_fx.js`, `sfx_and_mix.py`) and the 55-pack CC0 audio library (`assets/audio/`) bake the bar directly into shared assets instead of relying on prompt memory.
4. Automated gates (`engine/qa_env_audit.py`, `engine/qa_audio_audit.py`, `engine/build_episode.py --qa-strict`) plus the adversarial **Doubtful QA Checker** (`guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`) reject any C-tier regression — including noisy/unfitting audio — before the user ever sees it.
5. `colab/runner.ipynb` remains **static zero-edit** with `DP-016` hardware auto-scaling (`quality.workers: "auto"`); future jobs simply update `production/manifest.json` and sync `main` → `production`.
6. **Note on earlier verbatim wording:** Verbatim user quotes from `DP-014` and `DP-015` are preserved in full above (sourced from `ORIGINAL_REQUEST.md`). Earlier turns (`DP-001`–`DP-013`) are summarized accurately from `DECISIONS.md` where verbatim chat transcripts were not archived in-repo.

---

### Phase 12 (`DP-020`–`DP-022`) — Blind Part 2 Reality Check (`C+`) → Hard Automated Craft Gates
- **User Critique:** *"Its good but maybe C+. Its lacking in details and scene, some walks or runs dont move etc. We dont meet the replicability. Try to improve how we handle replicability please and ill do new story after."*
- **Root Causes Diagnosed:**
  1. **Treadmill walks/runs & lockstep cameras:** `S01` (`0.39 u/s`), `S06` (`0.32 u/s`), and `S08` (`0.80 u/s`) barely translated, while `S11` tracked the camera in lockstep with the runner so motion looked frozen.
  2. **Stale shot holds when Fish Audio lengthened the episode:** 16 shots stretched over `58.5s` created a `5.9s` shot (`S10`) and a **`10.7s` dead hold** (`S14`).
  3. **Generic pose spam & thin set dressing:** `44%` of actor slots reused `idle_talk`/`caught_freeze` (vs `6.5%` in Part 1), `50%` of shots reused the same `street_night` set (vs `25%` max in Part 1), and `S12`'s lying kid had `actorsMoved=false`.
- **Permanent Fix (`DP-022`):**
  - **Code-enforced in `engine/qa_env_audit.py`:** Automatically **FAILS** any episode with treadmill walks/runs, single shots `> 5.5s`, `> 32%` `idle_talk`/`caught_freeze` spam, `< 8` unique actions, `actorsMoved=false`, or `> 45%` set monotony (and warns on lockstep follow-cams and static cameras). Verified: **Part 1 golden base = `PASS` (0 errors)**, **Part 2 blind build = `FAIL` (9 errors)**.
  - **Documented in `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md` (Section 1.5 Anti-C+ Craft Contract) & `AGENT_RULES.md`:** Audio-first shot sizing (`~1 shot per 2.2–3.0s`), `4–6+` bespoke story props per episode, angled cross-motion cameras, and strict 2-pass visual mute test before Colab.
