# Earl Studio — Decision & Prompt-Interpretation Log

Every meaningful user prompt, design choice, improvement, bugfix, and gate transition is logged here chronologically. Read newest entries first (bottom of file) along with [`HANDOVER.md`](./HANDOVER.md).

---

## DP-001 — V1 Proof-of-Concept & Initial Lessons Learned
- **Date:** `2026-12-25 05:42 UTC`
- **Prompt Category:** `Exploration / Limit Test`
- **Improvement Category:** `Prototype / Benchmark`
- **User Expressed:** Wanted to test creating trendy Filipino *"In This Town"* Roblox-style short videos with reusable MD skills, modular code, and an Android-friendly workflow; gave agent full reins to produce a reviewable V1 output.
- **Agent Interpretation & Actions:**
  - Researched late-2026 viral formats (`laSenu/roblox-in-this-town`, `playlikemen/roblox-reels-skill`, pacing, caption safe zone at `71%`).
  - Built `/home/antigravity/sa-barangay-na-ito` (separate POC repo) using `edge-tts` (`fil-PH-AngeloNeural`, `fil-PH-BlessicaNeural`), procedural SFX/music mixer (`-14 LUFS`), local Three.js R6 renderer, and Playwright Chromium → FFmpeg.
  - Rendered **EP01 (`ep01-utang-counter.mp4`, `1080×1920`, `24fps`, `30.42s`, `10.6 MB`)**.
- **User Review Outcome:** Confirmed pipeline works end-to-end, **but** identified two quality gaps:
  1. `edge-tts` voice is **too monotone** for engaging storytelling.
  2. Raw `BoxGeometry` characters are **not polished enough**.
- **Verification / Status:** Benchmark completed; archived as reference POC at `/home/antigravity/sa-barangay-na-ito`.

---

## DP-002 — Pivot to Genre-Agnostic Studio & Zero-Edit Colab Architecture
- **Date:** `2026-12-25 05:56 UTC`
- **Prompt Category:** `Architecture / Workflow`
- **Improvement Category:** `Planning / System Design`
- **User Expressed:**
  - Did **not** want the studio locked to "barangay" stories — wants **any story genre** (e.g., child POV inside a house, father cheating, family drama, horror, comedy).
  - Wants **one Universal Style System** so future requested objects (e.g., *"a car"*) automatically adapt and match existing assets.
  - Wants **zero-edit Google Colab** usage from Android: GitHub holds instructions (`production/manifest.json`), static Colab notebook pulls and runs.
  - Wants **strict Human-in-the-Loop (HITL) supervision** (one-by-one preview sheets before any MP4 encoding) with plain-language feedback mapping.
- **Agent Interpretation & Actions:**
  - Designed 4-layer architecture: `design-system/` → `assets/` → `stories/` → `production/manifest.json` + static `colab/runner.ipynb`.
  - Documented HITL protocol: `DRAFT → PREVIEW (PNG/grid/sample) → FEEDBACK → REVISE → LOCK → ENCODE`.
  - Noted transparently that switching active chat model to Gemini Neon must be done by the user in the UI selector.
- **Verification / Status:** Approved by user (`"Okay, I like that plan"`).

---

## DP-003 — Scaffold Earl Studio, Dual-Style Comparison & Human/Baby Archetypes
- **Date:** `2026-12-25 06:08 UTC`
- **Prompt Category:** `Style / Asset / Repository`
- **Improvement Category:** `Feature / QA Bugfix / Scaffolding`
- **User Expressed:**
  - Name the repository **Earl Studio** (`earl-studio`).
  - Hold off on locking one visual style — **build BOTH** so the user can visually compare in HITL review.
  - **Build BOTH `human` (adult) and `baby` (toddler/child)** archetypes immediately in both 3D styles plus 2D expression decals.
- **Agent Interpretation & Actions:**
  - Initialized `/home/antigravity/earl-studio` (`main` + `production` branches, commit `921b3f4`).
  - Created [`design-system/tokens.json`](./design-system/tokens.json) & [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) defining **Style A (`beveled_r6`)** and **Style B (`chunky_toy`)**.
  - Created [`production/manifest.json`](./production/manifest.json), [`colab/runner.ipynb`](./colab/runner.ipynb), and [`assets/registry.json`](./assets/registry.json).
  - Vendored local `three.module.js`, `three.core.js`, and `RoundedBoxGeometry.js` (patched import to `./three.module.js`).
  - Built [`engine/web/core/faces.js`](./engine/web/core/faces.js) (1024×1024 universal 2D decals: `neutral`, `happy`, `sad`, `crying`, `guilty`, `angry`, `shocked`, `scared`), [`engine/web/archetypes/rig_builder.js`](./engine/web/archetypes/rig_builder.js) (beveled limbs, sculpted layered hair, baby curls, rosy cheeks, polo/onesie decals, ears), [`engine/web/turntable.html`](./engine/web/turntable.html), [`engine/web/turntable.js`](./engine/web/turntable.js), and [`engine/render_previews.py`](./engine/render_previews.py).
  - **QA Fixes Caught & Applied Before Handing to User:**
    1. Fixed stray horizontal stroke connecting eye ellipses on `guilty`, `shocked`, and `scared` (added explicit `ctx.beginPath()` via `drawWhiteEye`).
    2. Switched 3D head face decal to `transparent: true` overlay so square plane corners never peek past heavily rounded `chunky_toy` head bevels.
- **Verification / Status:**
  - Rendered all 4 sheets cleanly (`~18s`, `0 console errors`) and visually inspected with `view_file`:
    - `assets/archetypes/human/previews/style_compare_4way.png`
    - `assets/archetypes/human/previews/turntable_beveled_r6.png`
    - `assets/archetypes/human/previews/turntable_chunky_toy.png`
    - `assets/faces/previews/expressions_grid.png`
  - **Remote note:** `gh repo create earl-studio --private` failed with `Resource not accessible by integration (createRepository)`. Local `main` + `production` are ready to push once the repo exists on GitHub.
  - **Gate:** `in_review` — waiting on human style choice + character/expression notes.

---

## DP-004 — Add Decision Point Log & Anti-Hallucination Handover System
- **Date:** `2026-12-25 06:09 UTC`
- **Prompt Category:** `Documentation / Handover`
- **Improvement Category:** `Governance / Continuity`
- **User Expressed:** Wants a structured decision point log inside the repository documenting date, prompt interpretation category, improvement category, user intent, and exact file changes — plus detailed Markdown handover state — so any compacted chat or future model fully understands the exact repo state without hallucinating.
- **Agent Interpretation & Actions:**
  - Added [`AGENT_RULES.md`](./AGENT_RULES.md) (mandatory read-first + log-every-turn protocol).
  - Added [`HANDOVER.md`](./HANDOVER.md) (single-page live state snapshot, open gates, verified commands).
  - Added [`DECISIONS.md`](./DECISIONS.md) (this structured chronological log, backfilled from `DP-001` to `DP-004`).
- **Verification / Status:** Committed to `main` and synced to `production`.

---

## DP-005 — Select Style A Direction & Upgrade to `beveled_r6_anime` + Animated 2D Faces
- **Date:** `2026-12-25 06:14 UTC`
- **Prompt Category:** `Style / Character Polish / Animation`
- **Improvement Category:** `Feature / Visual Upgrade`
- **User Expressed:** Chose **Style A (Beveled Roblox R6)** over Chunky Toy-3D, but wanted it *"more anime, 2D Roblox style"* with **anime facial features** and **moving/animated expressions** (not static frozen decals).
- **Agent Interpretation & Actions:**
  - Upgraded [`engine/web/core/faces.js`](./engine/web/core/faces.js) into a **live animated 2D anime face engine** (`1024×1024` transparent decals) with:
    - Thick stylized upper eyelashes, gradient jewel irises, dual catchlights, tiny anime nose shadow, blush hatch lines (`///`), gloom dread lines (`|||`), floating sweat drop, pulsing red anger vein (`💢`), and animated falling tear drops.
    - Live per-frame animation parameters: `blink`, `talk` (lip-sync), `eyeX`/`eyeY` (darting gaze), `tremble`, and `t`.
  - Upgraded [`engine/web/archetypes/rig_builder.js`](./engine/web/archetypes/rig_builder.js) to add **`beveled_r6_anime`**: 3-step `MeshToonMaterial` cel-shading ramp, crisp inverted-hull dark ink outlines (`BackSide`), anime hair halo highlight, and live `root.userData.setFaceState(expr, anim)` hook.
  - Updated [`engine/web/turntable.js`](./engine/web/turntable.js) and [`engine/render_previews.py`](./engine/render_previews.py) to render `anime_r6_v2_compare.png`, `anime_turntable_v2.png`, `anime_face_motion_strip.png`, and `anime_expressions_v2.png`.
  - Marked `chunky_toy` as `rejected_by_user` and `beveled_r6_anime` as `in_review` v2 in [`assets/registry.json`](./assets/registry.json).
- **Verification / Status:** Rendered all 4 sheets in `19s` with `0 console errors`; visually inspected with `view_file`. **Gate:** `in_review` — awaiting human approval or tweaks before locking.

---

## DP-006 — Pivot to `classic_r6_curved` (Rounded Roblox Head + Wrapped Textures) From User Reference
- **Date:** `2026-12-25 06:21 UTC`
- **Prompt Category:** `Style Reference / Character Silhouette`
- **Improvement Category:** `Feature / Visual Upgrade / QA Bugfix`
- **User Expressed:** Liked the v2 **anime expressions & animated features**, **but** disliked the square cube Roblox head; uploaded a `@r6rants` YouTube Shorts screenshot showing classic **curved Roblox rounded-cylinder heads**, **no heavy black body outlines**, **detailed wrapped clothing textures**, and **bright clean daylight lighting**.
- **Agent Interpretation & Actions:**
  - Created [`engine/web/archetypes/classic_r6_curved.js`](./engine/web/archetypes/classic_r6_curved.js):
    - **True classic Roblox rounded-cylinder head** built with `LatheGeometry` (36 radial segments, softly domed top & bottom rims).
    - **Curved face decal arc** (`CylinderGeometry` segment) hugging the rounded head seamlessly using our animated 1024px anime 2D face engine (`blink`, `talk`, `eyeX`/`eyeY`, `tremble`, falling tears, sweat drop, anger vein).
    - **Full-wrap painted 2D clothing textures** (open plaid flannel over white tee, golden-stitched denim jeans w/ hip pockets, belt loops & sneakers; baby striped shirt + denim overalls w/ star patch).
    - **Clean PBR daylight lighting** (removed black inverted-hull outlines).
  - Created [`engine/render_v3_previews.py`](./engine/render_v3_previews.py) and added `showOutdoorPair()` in [`engine/web/turntable.js`](./engine/web/turntable.js).
  - **QA Fixes Applied Before Sharing:**
    1. First v3 draft had adult hair sitting too low over brows & mid-thigh pocket seams → raised sleek hair crown high above hairline (100% of brows/sweat drop/anger vein visible) and lifted pocket stitching to hip height.
- **Verification / Status:** Rendered all 4 sheets in `22s` with `0 console errors`; visually inspected with `view_file`. **Gate:** `in_review` — waiting on user `LOCK` or tweaks.

---

## DP-007 — Match `@PetersGang` Reference Set (`r6_v4`: Matte + Bold Faces + Modular Scene Kit)
- **Date:** `2026-12-25 06:34 UTC`
- **Prompt Category:** `Style Reference / Face Readability / Adaptive Environments`
- **Improvement Category:** `Feature / Visual Upgrade / Modularity`
- **User Expressed:** Sent 9 `@PetersGang` (*"A Sink MONSTER Lives in This TOWN"*) screenshots; noted v3 was **too shiny**, **facial features were too small**, and requested that the repo **adaptively build matching environments/backgrounds** when asked for a specific scene.
- **Agent Interpretation & Actions:**
  - Created [`engine/web/core/faces_v4.js`](./engine/web/core/faces_v4.js): **BIG, bold, high-contrast 1024px animated 2D faces** spanning ~70% of the curved head width (bold pill eyes, thick expressive brows, crisp mouths + live `blink`, `talk`, `eyeX`/`eyeY`, `tremble`, tears, sweat, anger vein).
  - Created [`engine/web/archetypes/r6_v4.js`](./engine/web/archetypes/r6_v4.js): **Soft matte finish (`roughness: 0.90–0.94`, `metalness: 0.0`)** eliminating plastic shine; wider curved face arc (`1.88 rad`); varsity green jacket + white tee + cap (`human`) and striped shirt + overalls (`baby`).
  - Created [`engine/web/environments/modular_scene_kit.js`](./engine/web/environments/modular_scene_kit.js): reusable matte Roblox kit containing `buildSuburbanStreetScene` (asphalt road w/ double yellow lines, sidewalks, white picket fences, brick-and-siding houses w/ shutters, blocky cars, streetlamps, pine-covered hills) and `buildWindowInteriorScene` (brick-framed mullioned window looking into a lit room).
  - Created [`engine/render_v4_previews.py`](./engine/render_v4_previews.py) and updated [`engine/web/turntable.js`](./engine/web/turntable.js).
- **Verification / Status:** Rendered all 4 sheets in `16s` with `0 console errors`; visually inspected with `view_file`. **Gate:** `in_review` — awaiting human `LOCK` or tweaks (note: camera can pull back slightly wider on street/window frames in next pass).

---

## DP-008 — LOCK `r6_v4` + Build v5 Fantasy/Horror/City-Giant & Detailed Street Proof
- **Date:** `2026-12-25 06:41 UTC`
- **Prompt Category:** `Approval / Adaptability Stress Test / Environment Detail`
- **Improvement Category:** `Milestone Lock / Feature / Environment Upgrade`
- **User Expressed:** **Approved `r6_v4`**, but wanted proof the studio can adapt to **any genre/scale** before creating the GitHub repo — specifically requesting a **fantasy + horror** test with a **Fire Sword**, a **Monster**, and a **Giant bigger than the city**, plus **richer environment details**.
- **Agent Interpretation & Actions:**
  - Marked `r6_v4`, `human`, `baby`, and `faces_v4` as **`locked`** in [`assets/registry.json`](./assets/registry.json).
  - Created [`engine/web/props/fantasy_horror_kit.js`](./engine/web/props/fantasy_horror_kit.js): `buildFireSword()` (pommel, leather-wrapped grip, winged golden crossguard, ruby core, glowing fuller, layered flames, embers, orange point light), `buildHorrorMonster()` (ribbed hunched torso, glowing chest core, shoulder spikes, long claws, horned head & gaping maw), and `buildCityGiant()` (colossal monolith towering above skyscrapers w/ glowing eyes & lava chest fissures).
  - Created [`engine/web/environments/detailed_city_kit.js`](./engine/web/environments/detailed_city_kit.js): asphalt grit + crosswalk + wet puddles, brick/siding houses w/ window sills, shutters, glowing windows, chimneys, porch railings/steps, bushes, mailboxes, trash bins, streetlamps w/ light pools, layered pine trees, and skyline skyscrapers.
  - Created [`engine/web/v5_showcase.html`](./engine/web/v5_showcase.html), [`engine/web/v5_showcase.js`](./engine/web/v5_showcase.js), and [`engine/render_v5_adapt_test.py`](./engine/render_v5_adapt_test.py).
- **Verification / Status:** Rendered all 3 showcase images in `12s` with `0 console errors`; visually inspected with `view_file`. **Gate:** `r6_v4` + cast + faces are **`locked`**; v5 kits are `in_review`.

---

## DP-009 — Permanent Agent Design Guides, `@Chronoweft` Boss Kit, Locked Subtitles & Retention Pacing
- **Date:** `2026-12-25 07:37 UTC`
- **Prompt Category:** `Boss Design / Agent Guides / Subtitles / Pacing / Finalization`
- **Improvement Category:** `Feature / Standard Lock / Governance`
- **User Expressed:**
  - Asked whether future random requests (e.g., *"create a dwarf"*) will stay visually consistent via readable Markdown guides.
  - Provided a **`@Chronoweft`** screenshot (*"Everyone Was Chosen by a God... Except Me"*) as the standard for **monsters/bosses**.
  - Provided a **`"HEADS SHORTER."`** screenshot as the target **subtitle style**.
  - Asked for researched **social-media retention pacing** to stop viewers from scrolling, and to finalize the repo.
- **Agent Interpretation & Actions:**
  - Created 4 permanent Markdown guides in `design-system/guides/`:
    - [`NEW_ASSET_GUIDE.md`](./design-system/guides/NEW_ASSET_GUIDE.md)
    - [`CHARACTER_ARCHETYPE_GUIDE.md`](./design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md) (incl. worked `dwarf`, `elf`, `child`, `elder`, `villain` specs)
    - [`BOSS_AND_MONSTER_GUIDE.md`](./design-system/guides/BOSS_AND_MONSTER_GUIDE.md) (`@Chronoweft` layered armor, crown/halo/horns, glowing chest emblem, visor slits)
    - [`PACING_GUIDE.md`](./design-system/guides/PACING_GUIDE.md) (2026 retention benchmarks: `21–34s` sweet spot, frame-0 hook, `2–3s` resets, `0.08–0.14s` gaps)
  - Built [`engine/web/props/chronoweft_boss.js`](./engine/web/props/chronoweft_boss.js) (`solar_king`, `crimson_fiend`, `storm_titan`) + [`engine/web/v6_boss_showcase.js`](./engine/web/v6_boss_showcase.js) + [`engine/render_v6_bosses.py`](./engine/render_v6_bosses.py).
  - Locked **`earl_bold_gold_pop`** subtitle preset in [`assets/subtitles/styles.json`](./assets/subtitles/styles.json).
  - Updated [`AGENT_RULES.md`](./AGENT_RULES.md), [`HANDOVER.md`](./HANDOVER.md), and [`assets/registry.json`](./assets/registry.json).
- **Verification / Status:** Rendered `v6_chronoweft_monster_lineup.png` (`errors=0`) and visually inspected with `view_file`. **Gate:** `r6_v4` + `human` + `baby` + `faces_v4` + `subtitles` + all 4 guides are **`locked`**; repo ready to push to `deszo333/earl-studio` once created on GitHub.

---

## DP-010 — Push Earl Studio to `deszo333/earlstudio` on GitHub
- **Date:** `2026-12-25 07:42 UTC`
- **Prompt Category:** `Repository / Deployment / Architecture Question`
- **Improvement Category:** `Release / Remote Sync`
- **User Expressed:** Created the GitHub repo **`deszo333/earlstudio`** and asked to push everything there; also asked whether elements are reproducible like a library of designs/shapes vs just Markdown docs.
- **Agent Interpretation & Actions:**
  - Updated `REPO_URL` in [`colab/runner.ipynb`](./colab/runner.ipynb) to `https://github.com/deszo333/earlstudio.git`.
  - Updated [`HANDOVER.md`](./HANDOVER.md) remote status.
  - Added `origin` remote and pushed both `main` and `production` branches to `deszo333/earlstudio`.
- **Verification / Status:** Both branches live on GitHub and ready for 1-tap Colab execution.

---

## DP-011 — Build EP01 *POV ng Anak* Part 1 + Upgrade Colab Push-Back Loop
- **Date:** `2026-12-25 08:09 UTC`
- **Prompt Category:** `Story Production / Colab Return Loop`
- **Improvement Category:** `Feature / Pipeline / QA Bugfix`
- **User Expressed:** Picked **C (`laptop` pawned item)**, **Part 1 first**, and **`edge-tts` draft timing** to test end-to-end on Google Colab; requested the Colab notebook be able to store outputs back where the agent can inspect them.
- **Agent Interpretation & Actions:**
  - Created [`stories/ep01-pov-ng-anak/PLAN.md`](./stories/ep01-pov-ng-anak/PLAN.md) & [`stories/ep01-pov-ng-anak/pt1/episode.json`](./stories/ep01-pov-ng-anak/pt1/episode.json) (`30.08s`, `103` words, `3.52 wps`, `-14 LUFS`).
  - Built [`engine/tts_edge_draft.py`](./engine/tts_edge_draft.py), [`engine/sfx_and_mix.py`](./engine/sfx_and_mix.py), parallel 4-worker [`engine/build_episode.py`](./engine/build_episode.py), [`engine/web/ep01_pt1.html`](./engine/web/ep01_pt1.html) (locked `earl_bold_gold_pop`), and [`engine/web/episodes/ep01_pt1_scene.js`](./engine/web/episodes/ep01_pt1_scene.js).
  - Upgraded [`colab/runner.ipynb`](./colab/runner.ipynb) & [`production/manifest.json`](./production/manifest.json) to save outputs to **Google Drive** *and* push QA files (`contact_sheet.jpg`, `timings.json`, `run_report.json`) to branch `colab-outputs` + attach the `.mp4` as a **GitHub Release asset** (`run-ep01-pt1-v1`) when `GITHUB_TOKEN` is stored in Colab Secrets.
  - Applied QA fixes from contact sheet inspection (`S04` camera angle, `S06` framing, `62px` caption margin for long Tagalog words).
- **Verification / Status:** Audio + 8-shot contact sheet QA passed (`0 console errors`); pushed to `deszo333/earlstudio` (`main` + `production`). Ready for 1-tap Colab MP4 run!

---

## DP-012 — Fix Colab Runner Live Logging & `build_episode.py` Multiprocessing Stability
- **Date:** `2026-12-25 08:18 UTC`
- **Prompt Category:** `Bugfix / Colab Runtime Stability`
- **Improvement Category:** `Fix / Observability / Reliability`
- **User Expressed:** Hit `CalledProcessError: ... build_episode.py ... returned non-zero exit status 1` on Google Colab Cell 3 (Python 3.13, Ubuntu 24.04 Noble) with no visible stderr. Cell 2 completed with `Dependencies ready!`.
- **Agent Interpretation & Actions:**
  - Updated [`colab/runner.ipynb`](./colab/runner.ipynb):
    - Cell 2 now runs `!playwright install-deps chromium` and `!playwright install chromium` without silencing errors (`> /dev/null 2>&1`).
    - Cell 3 now uses `run_stream()` (`subprocess.Popen` with `stdout=PIPE, stderr=STDOUT`, `python3 -u`) so every `[TTS]`, `[MIX]`, `[QA]`, `[W0]` line and traceback prints live inside Colab.
  - Updated [`engine/build_episode.py`](./engine/build_episode.py):
    - Switched local asset server from single-threaded `socketserver.TCPServer` to `http.server.ThreadingHTTPServer` (`daemon_threads = True`) for safe concurrent Chromium requests.
    - Switched `ProcessPoolExecutor` to `multiprocessing.get_context("spawn")` to avoid Linux `fork()` crashes after Playwright/threads.
    - Auto-capped `workers` to `min(args.workers, total_frames, os.cpu_count())` to prevent OOM on free 2-vCPU Colab runtimes.
  - Updated [`.gitignore`](./.gitignore) to ignore `**/out/`.
- **Verification / Status:** Local `--stills-only --skip-audio` passed (`errors=0`), `py_compile` & `runner.ipynb` JSON validation passed. Pushed to `main` & `production`.

---

## DP-013 — Short-Movie Engine Overhaul: Skeletal Acting, 6 Full-Blown Sets, 3D Memory Bubbles, Zero-Pause Pacing & 16-Cut EP01 v2
- **Date:** `2026-12-25 08:47 UTC`
- **Prompt Category:** `Quality Overhaul / Living Animation / Rich Environments / Fast Pacing`
- **Improvement Category:** `Major Engine Upgrade / Reusable Studio Library / EP01 v2`
- **User Expressed:** Rated v1 Colab render (`8` static cuts, `30.08s`) as **F-tier** — felt like a PowerPoint slideshow with dead pauses, stiff unmoving clones, sparse rooms, and too few scenes. Demanded a living short movie with real walking, sneaking, peeking, flirting, thinking (memory bubbles), working in a full-blown office, full-blown house, detailed props, and rapid-fire scene density.
- **Agent Interpretation & Actions:**
  - Upgraded [`engine/web/archetypes/r6_v4.js`](./engine/web/archetypes/r6_v4.js) with **articulated joints** (`body`, `upperBody` waist, `head`, `armL`/`armR` shoulders, `handL`/`handR` prop sockets, `legL`/`legR` hips) + **custom cast outfits & hairstyles** (`parted`, `messy_dad`, `long_hair`, `pigtails`, `clerk_neat`, `cap`, `office_polo` w/ ID lanyard, `sando_tatay`, `dress_glam`, `school_girl`/`school_boy`, `clerk_vest`, `hoodie`, `baby_overalls`) — backwards-compatible with locked `r6_v4`.
  - Built reusable [`engine/web/core/animator.js`](./engine/web/core/animator.js) — 15 procedural skeletal acting presets (`walk`, `walk_sad`, `run`, `sneak_peek`, `flirt_affair`, `caught_freeze`, `work_type`, `study_write`, `think_worry`, `pawn_handover`, `clerk_inspect`, `shop_walk`, `shop_admire`, `rage_throw`, `rage_point`, `shock_recoil`, `crouch_cry`, `idle_talk`).
  - Built reusable [`engine/web/core/story_fx.js`](./engine/web/core/story_fx.js) — 3D spring-pop **Memory/Thought Bubbles** (`affair_heart`, `tuition_peso`, `laptop_dream`), **parabolic mid-air flying clothes system**, and cinematic handheld camera shake.
  - Built reusable [`engine/web/environments/interior_sets_kit.js`](./engine/web/environments/interior_sets_kit.js) — 6 full-blown detailed matte sets: `buildHouseInterior`, `buildOfficeWorkplace` (dual glowing monitors, overtime clock, night skyline, coworkers), `buildStudyDiningRoom` (kitchen, spinning electric fan, tuition envelope), `buildPawnshopInterior` (`"SANGLAAN"`, steel bars, pawned shelves, sliding laptop + ₱1000 bills), `buildMallStoreInterior` (`"PAYDAY SALE"`, clothing racks, pedestals), and `buildHouseFrontPorch`.
  - Upgraded [`engine/tts_edge_draft.py`](./engine/tts_edge_draft.py) with automatic **internal silence compression** (squeezes any mid-sentence silence `> 0.085s` down to `0.045s` while remapping `WordBoundary` timestamps) + faster delivery (`+18%`), cutting dead air (`26.25s | 111 words | 4.3 wps`).
  - Rewrote [`stories/ep01-pov-ng-anak/pt1/episode.json`](./stories/ep01-pov-ng-anak/pt1/episode.json) & [`engine/web/episodes/ep01_pt1_scene.js`](./engine/web/episodes/ep01_pt1_scene.js) into **16 rapid-fire living scenes** (`~1.6s` average per cut), bumped [`production/manifest.json`](./production/manifest.json) to `ep01-pov-ng-anak-pt1-v2`.
- **Verification / Status:** Visually inspected all 16 panels on the 4×4 contact sheet across 2 QA passes (`0 console errors`), fixed door/cubicle blocking & bubble z-depth, and pushed to `main` & `production` ready for 1-tap Colab L4 render.

---

## DP-014 — Masterpiece v3 Polish: Clean v4.2 Mouths (No Tongues), Zero Camera Vibration, No Literal Bubbles, 3-Point Filmic Lighting & 48-Frame QA
- **Date:** `2026-12-25 09:19 UTC`
- **Prompt Category:** `Final Masterpiece Polish / Expressions / Cinematography / QA`
- **Improvement Category:** `Visual Quality / Animation / Lighting / Bugfix`
- **User Expressed:** Liked v2's living energy, but hated the goofy pink tongues, said the literal memory bubbles were too literal, noticed continuous camera shaking, missing/blocked faces, dark frames, and edge clipping. Asked for one final masterpiece run where every single frame is thoroughly detailed and spotless.
- **Agent Interpretation & Actions:**
  - Redrew [`engine/web/core/faces_v4.js`](./engine/web/core/faces_v4.js) (`v4.2`): removed ALL pink tongues; replaced with crisp classic white-teeth smiles (kept smiling even while talking), fierce gritted-teeth shout, clean dark-oval shock/talk mouths, and sparkling animated tears.
  - Upgraded [`engine/web/core/story_fx.js`](./engine/web/core/story_fx.js): replaced continuous vibrating shake with `getImpactShake()` (**zero jitter** on normal shots, decaying 0.28s impact punch ONLY on slams/shouts); lowered flying-clothes trajectories below Tatay's face; added `buildAmbientMotes()`.
  - Upgraded [`engine/web/environments/interior_sets_kit.js`](./engine/web/environments/interior_sets_kit.js): lowered office back divider for clean reverse close-ups, softened `monitorGlow` to eliminate forehead blue hotspot, and added a printed red `TUITION ₱ DUE TODAY` slip right beside Anak's keyboard.
  - Upgraded [`engine/web/episodes/ep01_pt1_scene.js`](./engine/web/episodes/ep01_pt1_scene.js) & [`stories/ep01-pov-ng-anak/pt1/episode.json`](./stories/ep01-pov-ng-anak/pt1/episode.json): removed literal memory bubbles, added 3-point + cool rim + soft facial bounce lighting so night shots glow clearly, and re-directed all 16 cuts cleanly (`S01`–`S16`).
  - Bumped [`production/manifest.json`](./production/manifest.json) to `ep01-pov-ng-anak-pt1-v3`.
- **Verification / Status:** Visually inspected **48 keyframes** (`start`, `mid`, `end` across all 16 shots, `0 console errors`) + final surgical pass (`S05`, `S06`, `S07`, `S10`, `S13`). Pushed to `main` & `production`.

---

## DP-015 — A-Tier Masterpiece Upgrade, Permanent Persistence, Zero-Solid-Color PBR, JT-Animation, 4-Bus Stereo SFX & Doubtful QA Checker
- **Date:** `2026-12-25 09:45 UTC`
- **Prompt Category:** `Quality Critique / Masterpiece Standard / Governance Persistence / QA Gate`
- **Improvement Category:** `Major Studio Standard Lock / Engine Architecture / Audio / Documentation / QA`
- **User Expressed:** Rated EP01 Part 1 `v3` as **C-tier** (*"Nowhere near masterpiece level"*). Identified 4 core gaps and demanded permanent persistence so future videos automatically inherit A-tier without repeating prompts:
  1. **Dead, plain backgrounds:** Wanted every background/architectural element fully detailed and alive — zero plain solid colors.
  2. **Stiff movement:** Walking, hands, and body acting still felt stiff — demanded genuine **JT-animation** aliveness.
  3. **Sparse sound effects:** Needed rich foley/SFX beyond 6 basic synths (throwing books/clothes, working/typing, shock, door, footsteps, ambience, and many more — not limited to user examples).
  4. **Doubtful QA Checker & Prompt History:** Add an adversarial QA video-frames & architecture checker that rejects neglected windows/floors/solid colors, and save the full iteration history of user prompts/critiques inside the repository.
- **Root Causes Diagnosed (Audit of baseline `147876f`):**
  - `158 / 173` (`91.3%`) environment/prop materials were flat solid colors with `0%` bump/roughness maps; `3/6` interior sets lacked ceilings (`study_dining`, `pawnshop`, `mall_store`); dining chairs lacked legs; porch lacked iron railings & swallowed the asphalt road; `interior_sets_kit.js` had `0` `castShadow` meshes; `messy_dad` hair z-fought across 6 shots.
  - `6` shots cropped/hid key actors outside frustums (`S04`, `S06`, `S07`, `S09`, `S10`, `S13`, `S14`).
  - `r6_v4.js` lacked elbow/knee/wrist/ankle/hair secondary pivots & reallocated `1024×1024` canvases every frame; `animator.js` used symmetric un-eased sine loops, foot-sliding, phantom `talk: 0.25`, and unsynced `rage_throw`/`flyingClothes` (duffel `i=9` landed at `u = 1.055`).
  - `sfx_and_mix.py` had only `6` mono synths and `0` ambience beds/footsteps/foley (`S03`, `S07`, `S12` dry).
  - Governance docs (`STYLE_BIBLE.md`, `tokens.json`, `README.md`, `HANDOVER.md`, `assets/registry.json`) were stale against `DP-013`/`DP-014`.
- **Agent Interpretation & Actions (M4 Governance & Standards Persistence — paired with M1–M6 engine/audio/QA upgrades):**
  - Rewrote [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) & updated [`design-system/tokens.json`](./design-system/tokens.json): locked `active_style: "r6_v4"` (`roughness >= 0.88`, `metalness: 0.0`, `LatheGeometry` head), `v4.2+` zero-tongue faces, Zero Solid Colors Mandate, no literal thought bubbles, zero continuous camera shake, `2048px` shadows + `PMREMGenerator` bounce, locked `earl_bold_gold_pop` subtitles, and archived `chunky_toy` / `beveled_r6` as `rejected_by_user` (preserving keys for legacy `turntable.js` compatibility).
  - Created [`design-system/USER_ITERATION_HISTORY.md`](./design-system/USER_ITERATION_HISTORY.md): complete chronological `DP-001`→`DP-015` chronicle with verbatim user critiques, "Never Repeat These Mistakes" anti-pattern table, and automatic inheritance mechanism.
  - Created 4 locked Masterpiece guides + reusable QA report template:
    - [`design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md)
    - [`design-system/guides/ANIMATION_AND_ACTING_GUIDE.md`](./design-system/guides/ANIMATION_AND_ACTING_GUIDE.md)
    - [`design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md)
    - [`design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md)
    - [`templates/qa_report_template.md`](./templates/qa_report_template.md)
  - Updated [`design-system/guides/PACING_GUIDE.md`](./design-system/guides/PACING_GUIDE.md) (cross-linked `AUDIO_SFX_AND_MIX_GUIDE.md` & `0.10–0.20s` dramatic breath pause standard).
  - Updated [`AGENT_RULES.md`](./AGENT_RULES.md) (mandatory read-first links + Doubtful QA gate), [`HANDOVER.md`](./HANDOVER.md), [`README.md`](./README.md) (removed stale dual-style blurb), and [`assets/registry.json`](./assets/registry.json) (registered `pbr_textures`, `interior_sets_kit`, `animator`, `story_fx`, `sfx_and_mix`, `qa_env_audit`, `qa_audio_audit`, all new guides, `faces_v4.2+`, articulated `r6_v4`).
  - Preserved static zero-edit [`colab/runner.ipynb`](./colab/runner.ipynb) and locked [`assets/subtitles/styles.json`](./assets/subtitles/styles.json) untouched.
- **Verification / Status:** JSON validation passed on `tokens.json` & `registry.json`; zero stale `pending_hitl_selection` / dual-style references remain; `DP-001`–`DP-014` preserved intact; awaiting M1–M3/M5 code implementation + M6 Doubtful QA Checker **A-tier** sign-off before pushing `main` & `production`.





## DP-016 — Hardware auto-scaling renderer
`build_episode.py` detects CPU/RAM/VRAM/NVENC (probed), picks GPU EGL + NVENC when usable (SwiftShader/libx264 fallback), scales workers to min(CPU, RAM, VRAM), upgrades to native 1080x1920 on strong GPUs. Manifest `quality.workers: "auto"` (number = cap). Notebook stays zero-edit.

## DP-017 — CC0 audio library
`assets/audio/{sfx,music,ambience}/<pack>/` from OpenGameArt (CC0 verified by `tools/ingest_oga.py`), each folder has README.md (source, license, where to use, per-file length/hints); `_sources.json` is the registry. Mixer hook-up (library first, generated fallback) is pending. Never add unlicensed or NC audio.

## DP-018 — Freesound CC0 people & action SFX expansion
Added 31 CC0 packs via `tools/ingest_freesound.py` (18 `people/*` vocal/reaction packs + 13 `sfx/*` packs for throws, slaps, glass, dishes, phone, coins, stingers, risers, heartbeat, clock). Total library: 55 packs / 537 files (~59 MB). Every folder has a `README.md` with source, license, and where-to-use guide; `_freesound_sources.json` logs every clip. Mixer hook-up (library first, generated fallback) is next.

## DP-019 — Relaxed & Fitting CC0 Audio Hook-Up + M7 One-Shot Replicability Lock
- Wired `assets/audio/` CC0 library into `engine/sfx_and_mix.py` via `assets/audio/cue_map.json` with license verification (`_sources.json` + `_freesound_sources.json`), safe resampling/trimming/fading, unbroken music track merging, and softened fallback ambience.
- Decluttered EP01 Part 1 from **92 → 24 cues** (`3.67 → 0.96 cues/sec`, `-74%`), using unbroken `sad_emotional_piano/piano_20loop.ogg` + `crickets_1.mp3` + 19 verified CC0 files (`-14.0 LUFS`, `-1.2 dBTP`, `0` clips, QA `PASS`).
- Updated `engine/qa_audio_audit.py` to enforce `max_cues_per_sec=1.5` anti-clutter cap and CC0 license verification.
- Created `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md` and updated `AGENT_RULES.md`, `HANDOVER.md`, `STYLE_BIBLE.md`, `USER_ITERATION_HISTORY.md`, `AUDIO_SFX_AND_MIX_GUIDE.md`, `QA_ARCHITECTURE_CHECKER_PROTOCOL.md`, and `templates/qa_report_template.md` for one-shot cross-genre replicability.

## DP-020 — M8 Blind Part 2 One-Shot Proof & M9 Independent Validation
- **M8 (blind fresh agent, zero coaching):** Built `stories/ep01-pov-ng-anak/pt2` (*"Hindi Ko Kapatid"*) using only repo docs, blueprint, and assets: 16 shots, `23.64s`, `86` words (`3.64` wps), `0` console errors, Env QA `PASS` (`16/16`, `0` err, `0` warn), Audio QA `PASS` (`20/20` = **100% CC0**, `0.846 cues/sec`, `-14.0 LUFS`, `-1.2 dBTP`, `LRA 1.4 LU`, `license_verified: true`).
- **M9 (independent read-only validator vs Pt1 golden base):** **`PASS WITH MINOR POLISH`** (Grade **`B+`**; Technical/Audio **`A`**, Visual Staging/Twist Payoff **`B-`**). Protected files untouched.
- **Polish before Colab render of Pt2:** widen `S04_boss_scold` spacing, improve `S12`–`S15` hazard/twist face readability (`other_kid` cap angle & brighter amber glow), pull back `S01` camera to show the open door clearly, then drop in user Fish Audio `01.mp3–03.mp3`.

## DP-021 — EP01 Part 2 rebuilt with user Fish Audio (58.49s) + M9 polish + Colab auto-reuse
- Stitched user's 3 Fish Audio clips (`01.mp3`–`03.mp3`, natural pauses intact) → `stories/ep01-pov-ng-anak/pt2/voice/voiceover.wav` (**58.49s**, 44.1 kHz).
- Aligned **141 words** via `faster-whisper` (`small`, Tagalog) → `voice/timings.json` (**2.41 wps** — calm, un-rushed emotional pacing) with clean Tagalog captions.
- Reordered `S02`–`S05` to match spoken Fish Audio flow exactly.
- Applied M9 visual polish: `S01` open-door framing, `S04` boss spacing, brighter `S12` amber hazard glow, subtle `other_kid` breathing shiver, `S15` unobstructed twist framing.
- Updated `engine/build_episode.py` to auto-detect and reuse `ep_dir/voice/voiceover.wav` + `timings.json` so Colab never overwrites user Fish Audio with Edge-TTS.
- Verification: Audio QA **`PASS`** (`-14.0 LUFS`, `-1.2 dBTP`, `LRA 4.6 LU`, `20/20` CC0 cues, `0.342 cues/sec`, `license_verified: true`), Stills **`errors=0`**, Env QA **`PASS` (`16/16`, `0` err, `0` warn)**.
- Queued `production/manifest.json` for `ep01-pov-ng-anak-pt2-fish-audio`.

## DP-022 — Replicability Lock v2: Hard Automated Craft Gates in `qa_env_audit.py`
- **Date:** 2026-12-26 00:55 UTC
- **Prompt Category:** QA / Replicability
- **User Expressed:** EP01 Part 2 Colab render felt **`C+`** ("lacking in details and scene, some walks or runs dont move, we dont meet the replicability") — strengthen replicability before starting a new story.
- **Agent Interpretation & Actions:**
  - Upgraded `engine/qa_env_audit.py` with `_audit_episode_craft()` reading `episode.json` alongside `qa_env_report.json` to **automatically FAIL** C-tier shortcuts:
    1. `treadmill_walk` / `treadmill_run` (walks `>2s` must travel `>=1.10u` & `>=0.50 u/s`; runs `>=2.20u` & `>=1.35 u/s`) + `camera_cancels_locomotion` warning when camera tracks in lockstep.
    2. `shot_too_long` (hard `<=5.5s` single-shot cap so 55–60s Fish Audio episodes get 20–24 dynamic cuts instead of 10s dead holds).
    3. `generic_pose_spam` (`idle_talk` + `caught_freeze` `<=32%` of actor slots) and `low_action_variety` (`>=8` unique actions).
    4. `static_actor_pose` (`actorsMoved=true` required on every shot with visible actors).
    5. `set_monotony` (no single set `>45%` of shots unless `"single_location": true`).
  - Added Section 1.5 (**Anti-C+ Craft Contract**) to `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`, updated `AGENT_RULES.md` and `design-system/USER_ITERATION_HISTORY.md` (Phase 12).
- **Verification:** `python3 -m py_compile engine/qa_env_audit.py` OK; `qa_env_audit.py` on **EP01 Part 1** = **`PASS` (16/16, 0 errors)**; on **EP01 Part 2** = **`FAIL` (9 errors — caught every user-reported defect)**.

## DP-023 — Universal Story-Beat Acting, Smooth Emotion Fades & Triggered Lighting Toolkit
- **Date:** 2026-12-26 01:07 UTC
- **Prompt Category:** Engine / Animation / Replicability
- **User Expressed:** Inspired by reference frames (`1000024110_frames`, Lola waiting on Christmas Eve — spin, carrying steaming food, headlight sweep through window, fixing hair, doorway smile slowly fading into heartbreak): add universal, genre-agnostic engine primitives so **any** future story can achieve this level of beat-driven detail.
- **Agent Interpretation & Actions:**
  - `engine/web/core/animator.js`: Added 8 universal beat-driven actions (`spin_twirl`, `fix_hair`, `carry_place`, `open_door`, `sit_wait`, `head_turn_react`, `slump_sway`, `kneel_reach`) + additive `opts.bodyYaw`.
  - `engine/web/core/faces_v4.js` & `engine/web/archetypes/r6_v4.js`: Added `hopeful` and `heartbroken` subtle expressions, zero-GC dual-buffer smooth expression crossfading (`blendTo` / `blendAmt`), and `evalFaceBlend(spec, rawU, t, words)` helper for `faceFade` triggers.
  - `engine/web/core/story_fx.js`: Added 4 reusable atmospheric/storytelling primitives (`buildLightSweepSystem`, `buildSteamSystem`, `buildCandleFlickerLight`, `buildStoryClock`).
  - Documented full toolkit + Hero-Set (`single_location: true`) rule in `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md` (Section 1.6), `design-system/guides/ANIMATION_AND_ACTING_GUIDE.md`, and `AGENT_RULES.md`.
- **Verification:** Syntax check across all edited JS modules + Playwright headless unit/regression verification on EP01 Part 1 (`--stills-only --qa-strict` + `qa_env_audit.py` PASS 16/16).

## DP-024 — EP02 (*"Pangalawa Pero Panganay"*) Complete Episode Build (ElevenLabs Female VO + 33/33 QA PASS)
- **Date:** 2026-12-26 02:12 UTC
- **Prompt Category:** New Episode / Full Production (`/goal`)
- **User Expressed:** Uploaded ElevenLabs female voiceover (`Trisha`, `99.55s`) for the r/PanganaySupportGroup breadwinner story and asked for a complete episode.
- **Agent Actions:**
  - Transcribed/aligned **249 words** across **32 lines** (`103.27s` total incl. `0.12s` lead + `3.60s` Final Card tail) with `faster-whisper` (`small`, Tagalog); committed `stories/ep02-pangalawa-pero-panganay/voice/{voiceover.mp3,timings.json}`.
  - Updated `engine/build_episode.py` to auto-decode committed `voiceover.mp3/ogg/flac` with `voice_lead_s`/`voice_tail_s` padding so Colab never overwrites user voiceovers.
  - Added `morning_birds`, `spoon_clink`, and `transfer_whoosh` CC0 mappings to `assets/audio/cue_map.json`.
  - Added `'long'` alias and reusable `'bun'` hairstyle to `engine/web/archetypes/r6_v4.js`.
  - Created `engine/web/ep02_pangalawa.html` (locked `earl_bold_gold_pop` subtitles + serif Final Card), `engine/web/episodes/ep02_pangalawa_scene.js` (6 bespoke PBR sets, female protagonist with long hair & outfit progression, `nanay` bun+dress, `₱243.50`/Insufficient phone alert, floral oilcloth dining table + burnt-edge egg/rice + steam + sliding envelope, work desk + steaming mug + balm + payday calendar + arcing bank transfer cards, living room sneakers/bags, rainy jalousie window + headlight sweep + crossed-out notebook + mirror frame, golden sunrise + face-down phone + opening sash window), and `stories/ep02-pangalawa-pero-panganay/episode.json` (33 shots, 16 unique actions).
  - Visually inspected v1 & v2 33-shot contact sheets; fixed female hair/outfits, living room doorway occlusion (`S16`/`S17`/`S20`), `<=14`-char caption edge clipping, foreground phone insert (`S02`), bedroom desk clearing, `S06` pose, `S17` framing, and `S28` mirror alignment.
  - Queued `production/manifest.json` for `ep02-pangalawa-pero-panganay-elevenlabs`.
- **Verification:**
  - `qa_audio_audit.py`: **`PASS`** (`103.27s`, `31` cues, `29` CC0 + `2` fallback, `license_verified: true`, `0` failures).
  - `qa_env_audit.py` (with DP-022 Anti-C+ Craft Gates): **`PASS 33/33 | errors=0 | warnings=0`** (`max_shot 3.96s`, `avg 3.13s`, `16` unique actions, `0.0%` generic poses, `0` treadmills, `6` sets).
  - `build_episode.py --stills-only`: **`errors=0`**.

## DP-025 — 100% Replicability Architecture: Two-Role Orchestrator + Adversarial QA Scorecard + Pre-Flight Memory + EP02 Rationale
- **Date:** 2026-12-26 02:19 UTC
- **Prompt Category:** Architecture / Replicability / Governance
- **User Expressed:** Ensure 100% replicability of EP02 for any future model: embed per-scene/per-code rationale directly into EP02, feed all prior QA & audit lessons upfront to the **Main Creator / Orchestrator** (e.g., Neon) so it expands any new story from the voice MP3 and **one-shots a first-pass QA-clean episode**, and run a separate **Independent Adversarial QA & Polish Agent** (e.g., Helium) where **every defect caught or polish iteration required counts as a Main Creator FAILURE** and gets fed back into pre-flight memory.
- **Agent Interpretation & Actions:**
  - Annotated `engine/web/episodes/ep02_pangalawa_scene.js` with full top-level + per-set + cast + prop + QA `// RATIONALE:` comments.
  - Created `stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md` documenting complete per-scene & per-shot (`S01`–`S33`) director's reasoning and every v1→v2 fix.
  - Created `design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` distilling every past QA/visual defect (EP01 Pt1, Pt2, EP02) into exact upfront engineering math & code rules (audio-first shot count, 9:16 frustum distances, `buildHouseInterior` `z=+0.52` doorway trap, desk toggling, `r6_v4` hair/outfit lock, `<=14`-char captions, zero treadmills, PBR cache deduplication, `skipRender` QA hook, relaxed CC0 audio).
  - Created `design-system/ORCHESTRATOR_QA_PROTOCOL.md` codifying the Two-Role system, `qa_scorecard.json` First-Pass Failure Accountability rule, self-improving Pre-Flight Memory loop, and copy-paste QA subagent handoff prompt.
  - Updated `AGENT_RULES.md`, `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`, `templates/qa_report_template.md`, and `HANDOVER.md`.
- **Verification:** `node --check` on `ep02_pangalawa_scene.js`, JSON validation across governance/manifest/episode files, and relative markdown link audit across all new/updated docs (`0` broken links).

## DP-026 — Auto-Loaded Root Agent Entry Files (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`)
- **Date:** 2026-12-26 02:24 UTC
- **Prompt Category:** Replicability / Agent Discovery
- **User Expressed:** Ensure future AI agents/models actually read the rules, Pre-Flight Zero-Defect Memory, Orchestrator+QA protocol, and EP02 rationale before executing.
- **Agent Interpretation & Actions:** Added concise auto-discovered entry-point files at repo root (`AGENTS.md`, `GEMINI.md`, `CLAUDE.md`) enforcing the exact read-first order, Two-Role First-Pass Zero-Defect QA scorecard, and non-negotiable studio locks.
- **Verification:** Relative markdown links verified (`0` broken); committed and pushed to `main` and `production`.

## DP-027 — Zero-Quality-Loss Render Speedups (CDP Fast Capture + Pre-Baked Film Grain)
- **Date:** 2026-12-26 02:39 UTC
- **Prompt Category:** Performance / Colab Render Speed
- **User Expressed:** Requested zero-quality-loss speedups for Colab rendering while keeping full native `1080×1920` (`scale: 1.0`) sharpness.
- **Agent Actions:**
  - `engine/build_episode.py`: Replaced per-frame `page.screenshot()` with direct CDP `Page.captureScreenshot` (`optimizeForSpeed: true`, JPEG quality 92) with automatic fallback to `page.screenshot()` (timeout 120s + 1 retry).
  - `engine/web/episodes/ep02_pangalawa_scene.js`: Pre-baked 6 film grain `ImageData` frames once at startup and cycled them in `renderGrain(seed)` instead of generating 500k+ random bytes per frame on CPU.
- **Verification:** `py_compile` + `node --check` passed; pushed to `main` and `production`.

## DP-028 — Honor `quality.scale` from `manifest.json` (`0.6667` Fast Lanczos Render)
- **Date:** 2026-12-26 02:42 UTC
- **Prompt Category:** Performance / Colab Render Speed
- **User Expressed:** Requested speedup #3 (`scale: 0.6667`, 720×1280 → Lanczos 1080×1920) on top of CDP fast capture + pre-baked film grain (`DP-027`).
- **Agent Actions:** Removed the forced `scale = 1.0` override in `engine/build_episode.py` so `production/manifest.json`'s `quality.scale` (`0.6667`) is strictly honored (~2.25× fewer pixels per frame). Set `"scale": 1.0` in `manifest.json` anytime native sharpness is desired.
- **Verification:** `py_compile` passed; pushed to `main` and `production`.

## DP-029 — Pipeline Speed Audit & Restructure (Immediate Render Start, Verified GPU WebGL2 Probe, Three.js Render Scale, Fast MP4 Contact Sheet)
- **Date:** `2026-12-26 03:00 UTC`
- **Prompt Category:** Performance / Audit / Architecture Restructure
- **User Expressed:** Render and contact sheet creation were still far too slow and rendering did not start immediately; asked to audit, research, restructure `engine/build_episode.py`, and provide evidence-based facts/calculations on whether 50× speedup is possible.
- **Root Causes Found (Measured on VM):**
  1. `build_episode.py` always rendered a sequential single-threaded CPU SwiftShader contact sheet *before* detecting the GPU or starting parallel MP4 workers (~2–4 min dead wait).
  2. `device_scale_factor=0.6667` did NOT shrink Three.js WebGL drawingBuffer (`1080×1920` remained hardcoded in all 3 episode scenes), causing full 1080p MSAA → downscale → Lanczos upscale back to 1080p.
  3. `DP-027` CDP `Page.captureScreenshot(optimizeForSpeed=True)` regressed to **`6,300 ms/frame`** on SwiftShader (vs `3,591 ms` PNG and `5,312 ms` Playwright JPEG at 1080 GL).
  4. Chromium GPU activation was never verified or logged (`UNMASKED_RENDERER_WEBGL`), risking silent fallback to SwiftShader on Colab L4/T4/A100.
  5. `plan["use_ramdisk"]` (`/dev/shm`) was computed but unused; NVENC used `-preset p4` and redundant Lanczos scaling.
- **Agent Actions:**
  - `engine/build_episode.py`:
    - Moved `_detect_resources()` first + added `_probe_gpu_backend()` (tests `vulkan_headless_new` → `angle_egl` → `egl_native` → `swiftshader`, logs `[WEBGL] backend=... | renderer=...`, warns loudly on GPU-machine software fallback; skips throwaway probe in `0.0s` when no GPU exists).
    - Full MP4 renders now **skip the pre-render browser contact sheet** and start parallel workers immediately; `_make_contact_sheet_from_mp4()` extracts midpoint frames straight from the finished MP4 in parallel via FFmpeg.
    - Replaced slow CDP `optimizeForSpeed` path with `page.screenshot(type="jpeg", quality=90, animations="disabled", timeout=120000)`.
    - Passes `?scale=<s>` and calls `window.setRenderScale(s)` while keeping `device_scale_factor=1.0` so HTML captions stay sharp `1080×1920` and FFmpeg skips redundant `-vf scale=1080:1920:flags=lanczos`.
    - Wired `plan["use_ramdisk"]` to `/dev/shm` temp dir with `finally:` cleanup; tuned NVENC `-preset p4 → p2` (`-cq 19`); added `[TIMING]` breakdown in stdout & `run_report.json`.
  - `engine/web/episodes/ep02_pangalawa_scene.js`, `ep01_pt1_scene.js`, `ep01_pt2_scene.js`: Read `?scale=` and expose `window.setRenderScale(s)` updating `renderer.setSize(Math.round(W*s), Math.round(H*s), false)`.
  - `colab/runner.ipynb`: Added `libvulkan1` to Cell 2 `apt-get install`.
- **Verification (Measured on 4-core CPU VM):**
  - `py_compile`, `node --check` (all 3 scenes), and `json.tool colab/runner.ipynb` passed.
  - `Playwright JPEG`: `5,312 ms/frame` (1080 GL) → **`2,270 ms/frame`** (720 GL = **2.34× faster**; **2.78× faster** vs DP-027 CDP `6,300 ms`).
  - `_probe_gpu_backend` on CPU VM: `18.84s` → **`0.0s`**.
  - `_make_contact_sheet_from_mp4` (16 shots): `6.54s` sequential → **`3.41s` parallel** (vs ~2–4 min pre-render browser pass).

## DP-030 — Fix Colab L4 Silent SwiftShader Fallback (NVIDIA GL/Vulkan ICD + Full Chromium + Probe Diagnostics)
- **Date:** `2026-12-26 03:03 UTC`
- **Prompt Category:** Bugfix / Performance / Colab GPU Acceleration
- **User Evidence:** Colab L4 output confirmed `[WEBGL] backend=swiftshader | renderer=...SwiftShader Device (Subzero)...` and `[WARN] GPU 'NVIDIA L4' detected, but Chromium WebGL fell back to SOFTWARE rendering!`. All 3 GPU probe candidates fell back in `2.15s`.
- **Root Causes (Research-Backed):**
  1. Colab ships compute-only NVIDIA drivers (`nvidia-smi` / NVENC work) without matching `libnvidia-gl-<driver_major>` (`nvidia_icd.json` Vulkan ICD / EGL libs), so `vulkaninfo` sees 0 GPUs.
  2. Playwright's `headless=True` uses stripped-down `chromium_headless_shell` instead of full Chromium (`channel="chromium"` + `--headless=new`), and may inject SwiftShader defaults.
- **Agent Actions:**
  - `colab/runner.ipynb` Cell 2: Added `libvulkan1 vulkan-tools libpci3 dbus`, auto-detects `nvidia-smi` driver major version and installs matching `libnvidia-gl-${major}`, starts `dbus`, and prints Vulkan ICD files + `vulkaninfo --summary` GPU check.
  - `engine/build_episode.py`: Added `_find_nvidia_vulkan_icd()` (sets `VK_ICD_FILENAMES`), `_build_launch_kwargs()` (strips SwiftShader defaults via `ignore_default_args`, uses `channel="chromium"` for `vulkan_headless_new` with safe fallback), wired into both `_probe_gpu_backend()` and `_render_chunk()`, and prints `[WEBGL-PROBE] <backend> -> <renderer>` per candidate.
- **Verification:** `py_compile` + `json.tool colab/runner.ipynb` passed; pushed to `main` and `production`.

## DP-031 — Add NVIDIA EGL Vendor Forcing & Exact GL/Vulkan User-Space Diagnostics
- **Date:** `2026-12-26 03:09 UTC`
- **Prompt Category:** Bugfix / Performance / Colab GPU Diagnostics
- **User Evidence:** Colab L4 probe showed `vulkan_headless_new -> NO_WEBGL`, `angle_egl -> ANGLE (Mesa, llvmpipe)`, `egl_native -> NO_WEBGL`, while rendering started immediately on 12 workers using `/dev/shm` RAM disk.
- **Agent Actions:**
  - `engine/build_episode.py`: Added `_find_nvidia_egl_vendor()` + `_log_gpu_diagnostics()` (prints exact `driver`, `vk_icd`, `egl_vendor`, `libEGL_nvidia`), passes `__EGL_VENDOR_LIBRARY_FILENAMES` + `__GLX_VENDOR_LIBRARY_NAME=nvidia` on EGL backends so ANGLE stops picking Mesa `llvmpipe`, and emits a clear warning if user-space NVIDIA GL/Vulkan libs are missing.
  - `colab/runner.ipynb` Cell 2: Stopped silencing `apt-get install libnvidia-gl-${major}` output and prints its exit code.
- **Verification:** `py_compile` + `json.tool` passed; pushed to `main` and `production`.

## DP-032 — Fix Black `CanvasTexture` on ANGLE-Vulkan + Parallel Audio + Worker 0 Profiler + NVENC `-cq 22`
- **Date:** `2026-12-26 03:19 UTC`
- **Prompt Category:** Bugfix / Performance / Colab GPU Rendering
- **User Evidence:** Colab L4 `vulkan_headless_new` rendered all `CanvasTexture` PBR surfaces solid black (screenshot `photo-20261226-111751-e1je3i.jpg`) while plain skin/vertex colors, lighting, and HTML captions stayed visible. Earlier run finished in `193.83s` (`audio=26.74s`, `render=152.25s`, `125.0 MB`).
- **Agent Actions:**
  - `engine/build_episode.py`:
    - `_probe_gpu_backend()` now **prefers `angle_egl` FIRST** when `10_nvidia.json` & `libEGL_nvidia` exist, and runs a real **`HTMLCanvasElement` → `texImage2D` red-pixel `gl.readPixels()` test** rejecting any backend that renders black textures.
    - Runs `mix_audio()` in a **background thread** overlapping the entire parallel video render (saves `~27s`).
    - Added Worker 0 10-frame timing profiler (`[PROFILE W0] mode=... gl=... setFrame=...ms capture=...ms pipe=...ms total=...ms/frame`).
    - Tuned `h264_nvenc` `-cq 19 → 22` (and `libx264` `-crf 20 → 22`) to cut MP4 size ~`125 MB → ~60–75 MB`.
    - Added `--capture screenshot|canvas|auto` (defaults to fast proven `screenshot`; `fast_capture.js` remains opt-in via `--capture canvas`).
  - `engine/web/core/fast_capture.js` + `engine/web/ep02_pangalawa.html`: Added reusable Canvas2D frame compositor (verified pixel-identical to `page.screenshot()`).
- **Verification:**
  - `py_compile` + `node --check` passed.
  - Visual parity check on VM: `ss_mid.jpg` and `fc_mid.jpg` both preserve 100% rich PBR textures & colors (`ss_mid.jpg` = `234.1 ms` vs `fc_mid.jpg` = `5,820.8 ms` on SwiftShader, confirming `screenshot` MUST stay default).

## DP-033 — Deterministic 3D Spatial Guard (`spatial_guard.js`), Hard Collision/Face/Grounding QA Gates, EP02 Clipping Fixes & 8s Stress Test
- **Date:** `2026-12-26 03:56 UTC`
- **Prompt Category:** Architecture / Physics & Collision Prevention / Replicability
- **User Evidence:** 4 Colab EP02 screenshots confirmed textures/colors are restored (`DP-032`), **but** exposed 4 spatial clipping bugs (`n7gxg8`: red-hoodie actor walking through coffee table, `kjbm54`: desk lamp clipping into shoulder, `w8dk7j`: head pitched straight down / knees under desk, `kgqome`: mirror frame clipping arms/head). Requested real reusable code helpers (not just prompting), an 8s complex stress test (dancing, jumping, kicking, tearing apart, hugging), and keeping 3D perfected first before adding a separate 2.5D mode later.
- **Agent Actions:**
  - Created `engine/web/core/spatial_guard.js` (0 external deps, built on Three.js native `Box3` + `Vector3`): `registerSolid`, `registerGroundedProp`, `snapToFloor`, `placeOnTop`, `standClearOf`, stateless parallel-safe `evalKickArc` (gravity + bounce + floor contact), and `auditScene` (`solidCollisions`, `actorOverlaps`, `faceHidden`, `propFloating`).
  - Updated `engine/qa_env_audit.py`: Samples `spatialAudit` at `start`, `mid`, and `end` of every shot (catching mid-walk table clips!) and enforces hard FAIL gates for `SOLID_COLLISION`, `ACTOR_OVERLAP`, `FACE_HIDDEN`, and `PROP_FLOATING`.
  - Fixed all 4 EP02 clipping bugs & wired `spatialGuard` into `ep02_pangalawa_scene.js` + `stories/ep02-pangalawa-pero-panganay/episode.json` (`work_desk` lamp shifted clear, `mirrorGrp` widened to `2.36×2.48`, `S16` walk lane moved to open floor `z=-1.35`, `S23` seated at `z=-1.38` with readable `sad` face).
  - Created 8s complex stress test: `engine/web/stress_test_3d.html`, `engine/web/episodes/stress_test_3d_scene.js`, `stories/stress-test-3d-spatial/episode.json`, and `timings.json` (5 actors: dance, jump, kick w/ `evalKickArc` bounce, tear-apart box splitting into 2 tumbling halves, safe hug with `0.95m` separation & `minCenterDist: 0.85m`, grounded tabletop props).
- **Verification:**
  - `py_compile`, `node --check`, and `json.tool` passed across all new & edited files.
  - `qa_env_audit.py --episode stories/stress-test-3d-spatial`: **`PASS | 3/3 shots passed | errors=0 | warnings=0`**.
  - Visually inspected 6-frame contact sheet (`stress_test_3d_sheet.jpg`) with `view_file`; caught and widened hug separation `0.58m → 0.95m` (`minCenterDist: 0.85m`).

## DP-034 — Fix Stress-Test Staging, Real `Box3` Shoulder Overlap Check, Brighten Ceiling & Optional Colab `cloudflared` Bridge
- **Date:** `2026-12-26 04:05 UTC`
- **Prompt Category:** Bugfix / Spatial QA / Colab Bridge
- **User Evidence:** Colab stress-test screenshot (`photo-20261226-120249-7lqiks.jpg`) showed: (1) front huggers blocking dancer/kicker/boxes, (2) shoulder overlap between huggers, (3) dark unlit ceiling, and (4) requested Colab live tunnel bridge support.
- **Agent Actions:**
  - `engine/web/core/spatial_guard.js`: Upgraded `checkActorOverlaps()` to check actual world `Box3` overlap on `torsoPivot` / shoulders (default `minCenterDist: 0.85m`, `actorBoxTolerance: 0.08m`), catching blocky `r6_v4` shoulder overlaps that center distance alone misses.
  - `engine/web/episodes/stress_test_3d_scene.js`: Brightened ceiling (`emissiveIntensity: 0.45` + overhead `roomFill` bounce light); cleanly staged `S01` (`dancer`, `jumper`, `kicker` + red `KICK` box unobstructed), `S02` (orange `TEAR` box splitting cleanly in open center), and `S03` (`huggerA`/`huggerB` appearing unobstructed at `1.95m → 1.05m` separation).
  - `colab/runner.ipynb`: Added optional Cell 5 (`ENABLE_TUNNEL = False`) using `cloudflared` quick tunnel to serve rendered outputs over a temporary HTTPS URL alongside the existing GitHub Release/`colab-outputs` bridge (Cell 4).
- **Verification:** `node --check`, `json.tool colab/runner.ipynb`, and `qa_env_audit.py --episode stories/stress-test-3d-spatial` passed (**`3/3 | errors=0 | warnings=0`**); visually verified `stress_test_3d_v2_sheet.jpg` with `view_file`.

## DP-035 — Runtime Solid Collision Solver (`resolveActorCollisions`) + Real Limb-vs-Limb `Box3` Check + Clean Face-to-Face Hug
- **Date:** `2026-12-26 04:12 UTC`
- **Prompt Category:** Bugfix / Physics Solver / Spatial Truth
- **User Evidence:** Colab stress-test screenshots (`rzuloj.jpg`, `o3h7nd.jpg`) showed huggers still overlapping shoulders/arms when angled at `1.05m`.
- **Root Cause Found:** In `r6_v4.js`, `tw=1.02` + two `aw=0.49` arms = **`2.00m` total shoulder-to-shoulder width**, and `spatial_guard.js` was only a passive checker that skipped arms and never pushed overlapping actors apart at runtime.
- **Agent Actions:**
  - `engine/web/core/spatial_guard.js`: Added runtime `resolveActorCollisions()` push-out solver (separates actor-vs-actor & actor-vs-solid furniture every frame) and upgraded `checkActorOverlaps()` to test real `Box3` intersections across `head`, `torso`, `legL`, `legR`.
  - `engine/web/episodes/stress_test_3d_scene.js`: Wired `guard.resolveActorCollisions()` into `setFrame(t)`, turned `huggerA`/`huggerB` strictly face-to-face (`rot.y = ±π/2`, `2.05m → 1.04m`), and moved `dancer` to `(-1.90, y, -2.95)` clear of `kicker` (caught by the new limb-vs-limb QA check: `0.182m` overlap at end of `S01`!).
- **Verification:** Visually inspected `hug_verify_sheet.jpg` (`5.9s`, `6.5s`, `7.2s`, `7.9s`) — zero head/torso/leg pass-through; `qa_env_audit.py` re-verified `3/3 PASS | errors=0 | warnings=0`.

## DP-036 — Isolated 2.5D Mode (`modes/2.5d/`) + Mode Router + HITL People & Environment Selection (`DP25-001`)
- **Date:** `2026-12-26 04:32 UTC`
- **Prompt Category:** Architecture / Mode Isolation / Style HITL
- **Improvement Category:** Feature / Governance / Visual Exploration
- **User Expressed:** Shared 3 `@jaonimations` (*STORYAHE*) screenshots confirming true 2.5D (expressive 2D paper-cutout characters standing inside real 3D worlds with foreground occlusion & ground shadows); asked to read all original studio MDs & decision points, replicate every studio standard and replicability lock inside an isolated 2.5D mode, and present People Design and Environment Design choices for HITL approval.
- **Agent Actions:**
  - Updated `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md` with a strict **3D vs 2.5D Mode Router** so future agents read ONLY the requested mode's track.
  - Created isolated `modes/2.5d/` governance & replicability suite (`AGENT_RULES.md`, `HANDOVER.md`, `DECISIONS_25D.md`, `assets/registry.json`, `design-system/{HITL_DESIGN_REVIEW_PROTOCOL.md,STYLE_BIBLE.md,tokens.json,PRE_FLIGHT_ZERO_DEFECT_MEMORY.md,ORCHESTRATOR_QA_PROTOCOL.md,ONE_SHOT_EPISODE_BLUEPRINT.md}`).
  - Built 3 articulated 2.5D People candidates (`P1_storyahe_bold`, `P2_chibi_anime_cel`, `P3_webtoon_drama` in `modes/2.5d/engine/web/core/cutout_people_candidates.js`) with cached `1024×1536` canvases, zero pink tongues, articulated limbs, grounded contact shadows, and alpha-tested silhouette cast shadows.
  - Built 3 Environment candidates (`E1_toon_inked_3d`, `E2_storybook_pbr_3d`, `E3_cinematic_mood_25d` in `modes/2.5d/engine/web/core/env_25d_candidates.js`) tested across Barrio Road, Indoor Table Occlusion, and Front Gate Doorway, plus `render_hitl_25d.py` + `hitl_25d_showcase.{html,js}`.
  - Self-inspected all 3 rendered HITL sheets via `view_file`, fixed eyebrow tilt signs, color-agnostic P2 cel shading, organic grass texture, palm canopy framing, and ASCII sheet headers, and re-verified clean (`errors=0`).
- **Verification / Gate:** All Python/JS/JSON syntax checks passed; all 3 HITL sheets rendered (`errors=0`) and visually verified. **Gate:** `in_review` — awaiting user HITL selection (`LOCK` or hybrid tweaks) for People + Environment design.

## DP-037 — 2.5D Mode: Lock `E3_cinematic_mood_25d` Environment + HITL v2 5-Style Authentic PH People Comparison (`DP25-002`)
- **Date:** `2026-12-26 04:46 UTC`
- **Prompt Category:** Style HITL Lock / Cultural Authenticity / Character Design
- **Improvement Category:** Feature / Governance / Visual Exploration
- **User Expressed:** Approved and selected **`E3`** (`E3_cinematic_mood_25d`) for the 2.5D Environment Design; undecided on People Design and asked for more authentic Filipino (PH) features and richer comparison renders before locking.
- **Agent Actions:**
  - Locked `E3_cinematic_mood_25d` (`E1`/`E2` marked `rejected_by_user`) and added `ph_character_mandate` + 5 `people_candidates_v2_ph` in `modes/2.5d/design-system/{tokens.json,STYLE_BIBLE.md}`, `modes/2.5d/assets/registry.json`, `modes/2.5d/HANDOVER.md`, and `modes/2.5d/DECISIONS_25D.md` (`DP25-002`).
  - Built `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` (5 authentic PH cutout styles `P1_storyahe_ph`–`P5_bold_graphic_ph`, 4 PH family presets `ate`/`kuya`/`nanay`/`bata`, kayumanggi skin, dark brown eyes, soft Pinoy noses, messy *pusod*/barbers/*nanay* bun/*bata* bangs, *pambahay*/*daster*/*sando*/hoodie/*tsinelas*, zero pink tongues, alpha-tested silhouette shadows) + `modes/2.5d/engine/render_hitl_25d_v2.py` + updated `hitl_25d_showcase.js`.
  - Rendered and visually verified all 4 HITL v2 sheets (`5-way Studio`, `Live Inside Locked E3 Barrio + Indoor Table`, `PH Family Cast Range`, `Close-Up PH Features & Emotions`); caught & fixed Canvas2D `ctx.restore()` cheek-ring stroke bug and per-style close-up framing.
- **Verification / Gate:** Syntax + JSON validation passed; all 4 HITL v2 sheets rendered (`errors=0`) and verified clean. **Environment:** **`LOCKED (`E3`)`**. **People:** **`in_review`** — awaiting user HITL confirmation (`LOCK P#` or hybrid).

## DP-038 — 2.5D Mode FULL STYLE LOCK: `H1_p1p4_bold` People + `E3_cinematic_mood_25d` Environment (`DP25-003` / `DP25-004`)
- **Date:** `2026-12-26 05:02 UTC`
- **Prompt Category:** Style HITL Lock (Final Approval)
- **Improvement Category:** Governance / Character Design / Production Lock
- **User Expressed:** Requested a custom hybrid combining `P1`'s bold iconic style with `P4`'s expressive PH features & character distinction; reviewed HITL v3 (`H1`/`H2`/`H3` bridge, live inside locked `E3`, 5-character PH family cast `Ate`/`Kuya`/`Nanay`/`Tatay`/`Bata`, and 6 close-up expressions) and selected **`H1`** (`H1_p1p4_bold`).
- **Agent Actions:**
  - Created canonical locked builders `modes/2.5d/engine/web/core/cutout_people_locked.js` (`H1_p1p4_bold`) and `modes/2.5d/engine/web/core/env_25d_locked.js` (`E3_cinematic_mood_25d`).
  - Froze `modes/2.5d/design-system/{tokens.json,STYLE_BIBLE.md}`, `modes/2.5d/assets/registry.json`, `modes/2.5d/HANDOVER.md`, and `modes/2.5d/DECISIONS_25D.md` (`DP25-003`, `DP25-004`) to **`style_status: "locked"`**.
- **Verification / Gate:** JSON + JS syntax checks passed; all HITL v3 visual proofs verified clean (`errors=0`). **2.5D Mode Status:** **`LOCKED`** (`H1_p1p4_bold` + `E3_cinematic_mood_25d`) — ready for first 2.5D episode!

## DP-039 — 2.5D EP01 "My Twin" queued (see DP25-005). QA incomplete; render on Colab to inspect.

## DP-040 — 2.5D EP02 Part 1 "Si Mang Brian" Built, Audited & Queued (`2026-12-26`, see `DP25-006`)
- Full Part 1 (`44.196s`, 14 shots, 5 E3 sets) built with new reusable `drawLocked25DPortrait()` (kills `F-001` permanently). Role 2 QA caught real defects (`F-006`, `F-007`), all fixed and logged in `FAILURE_LEDGER.md` (`5 -> 7`). Re-verified `qa_env_audit` **PASS (14/14, 0 err, 0 warn)**, `qa_audio_audit` **PASS**, `manifest.json` queued for Colab 24fps MP4 render.

## DP-041 — 2.5D Engine v2 Deep-Upgrade Sprint (`2026-12-26`, see `DP25-007`)
- Implemented studio-wide reusable 2.5D upgrades without altering locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` style or touching `3D r6_v4` / `assets/subtitles/styles.json`:
  - `1027c59`: Articulated `H1` hands, proportional 2-seg elbow/knee IK, deterministic secondary motion, `PH_HAIR_CATALOG` (12 gender-validated styles), new PH outfits, `getHandWorldPos()`.
  - `a35b9de`: `spatial_guard_25d.js` (slab-vs-`Box3`, Z-clearance `>= 0.25m`, `attachToActorHand()`, `resolveActorCollisions()`), anti-stub gates in `engine/qa_env_audit.py`, and `QA-007` shot-window timing fix in `qa_env_audit.py` + `build_episode.py`.
  - `aa9926f`: Reusable `env_25d_helpers.js`, `props_25d_kit.js`, and `camera_25d.js`.
  - `b1a0e07`: Upgraded `ep02_mang_brian_pt1` proving ground (`F-008` fixed; `PASS 14/14, 0 err, 0 warn` + live collision injection caught).
  - `a378742`: Added `modes/2.5d/stories/stress-test-25d/` (`PASS 6/6, 0 err, 0 warn` + 6/6 adversarial negative gates + visual inspection).

## DP-042 — 2.5D EP02 Part 2 "Ang Nawawalang Kurtina" Built on Engine v2 & Queued (`2026-12-26`, see `DP25-008`)
- Full Part 2 (`76.816s`, 22 shots, 5 E3 sets) built with 100% v2 Engine modules (`spatial_guard_25d`, `props_25d_kit`, `env_25d_helpers`, `camera_25d`). `qa_env_audit` **PASS (22/22, 0 err, 0 warn, `solidGuardActive: true`)**, `qa_audio_audit` **PASS (-14.15 LUFS)**, Role 2 QA **Grade A-** (`F-009` logged honestly, ledger `8 -> 9`). Queued for Colab 24fps MP4 render.

## DP-043 — 2.5D Engine v3: DRY Theme Packs, Walkable Elevation, Doorway Physics & Next-Gen Motion (`2026-12-26`, see `DP25-009`)
- Studio-wide 2.5D Engine v3 sprint resolving `F-010` permanently while keeping locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` style and `3D r6_v4` / `styles.json` untouched:
  - `165feb5`: `spatial_guard_25d.js` walkable-surface smoothstep elevation (`registerWalkableSurface`, `snapActorToSupport`, `snapPropToSupport`), aperture-clipped `applyDoorwayExit()`, recessed outward-swinging `buildSwingDoor()`, and `qa_env_audit.py` hard gates (`ACTOR_SUNKEN`, `DOOR_NO_RECESS`, `CRUSHED_BLACK_FRAME`, camera-space `ACTOR_OCCLUDING_WALKER`, `LOW_CONTRAST_WASH`).
  - `c6c7593`: `cutout_people_v2_ph.js` pure-`t` anti-foot-sliding `computeWalkState()`, directional 3/4 walks w/ foreground arm layering & depth-shaded back limbs, 12 new acting poses, and `getFootWorldPos()`.
  - `eab5227`: `env_25d_helpers.js` calibrated E3 dusk/night sky-bounce fill, light pool decals, drifting clouds, rain streaks FX, `applyEndCardScrim()`, and `computeCanvasLuminanceStats()`.
  - `42494cf`: DRY parametric Theme Pack system (`modes/2.5d/themes/{_schema,ph_suburban_home,ph_barrio_dusk}`) + `engine/validate_themes.py` CC0 audio & schema validator.
  - `0be3cd9`: Upgraded EP02 Pt 2 proving ground (fixed `F-010` + `QA-PT2-002/003/004`, before/after visually verified) & expanded `stress-test-25d` to 9 shots covering both Theme Packs. Verified `validate_themes.py` PASS, `qa_env_audit.py` PASS on `pt2` (`22/22`), `pt1` (`14/14`), `stress-test-25d` (`9/9`), and 8/8 adversarial negative tests.

## DP-044 — 2.5D Engine v4: Self-Growing Studio Library, Auto-Catalog, Staging Recipes & Promotion Pipeline (`2026-12-27`, see `DP25-010`)
- Built the self-documenting, self-validating 2.5D Studio Library & Asset Promotion Pipeline while preserving locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` visual style and keeping `3D r6_v4` / `styles.json` / `colab/runner.ipynb` untouched:
  - `5814e2a`: Harvested & promoted 6 reusable EP02 props (`buildHousePlaque`, `buildShrub`, `buildMissingCurtainWindow`, `buildWroughtIronGate`, `buildGiftBag`, `makeYardPhotoBackdrop`) into `props_25d_kit.js` (`18` exports) + `PROPS_USAGE.md`, and refactored `ep02_mang_brian_pt2_sets.js` to reuse them.
  - `20869ed`: Added per-theme `USAGE.md` (`ph_suburban_home`, `ph_barrio_dusk`) + `modes/2.5d/themes/_template/` starter skeleton.
  - `42604e3`: Added 14-preset gender-validated Character Library (`modes/2.5d/assets/characters/`), 6 Grade-A Staging Recipes (`modes/2.5d/library/staging_recipes.json`), and `modes/2.5d/STUDIO_METRICS.json`.
  - `204c3db`: Built `engine/generate_catalog.py` (`modes/2.5d/RESOURCE_CATALOG.md` compact 76-line index + `catalog.json`), `engine/query_catalog.py`, `engine/scaffold_asset.py`, and `engine/validate_library.py` (`USAGE.md`, ES import/export resolution, hair/gender, JSON↔JS sync, CC0 audio, `CATALOG_STALE`, `--audit-episode`).
  - Wired Turn-1 catalog discovery & post-QA promotion gates into `AGENTS.md`, `modes/2.5d/AGENT_RULES.md`, `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`, `ORCHESTRATOR_QA_PROTOCOL.md`, `registry.json`, and `HANDOVER.md`. Verified via visual catalog sheets, 8/8 adversarial validator tests, `validate_library.py` PASS, and `qa_env_audit.py` regression PASS on `stress-test-25d` (`9/9`) & `ep02-mang-brian/pt2` (`22/22`).

## DP-045 — 2.5D EP02 Part 3 "Maling Anak" Built on Engine v4 & Trilogy Queued (`2026-12-26`, see `DP25-011`)
- Built full Part 3 finale (`77.146s`, `24` shots, `5` E3 sets on `ph_suburban_home`, `12/12` CC0 SFX cues, `4` CC0 music tracks, ElevenLabs John Henry voiceover).
- Promoted **`buildBed()`** and **`buildStairs()`** into `modes/2.5d/engine/web/core/props_25d_kit.js`, updated `PROPS_USAGE.md`, and regenerated `RESOURCE_CATALOG.md` + `assets/catalog.json` (`0` trapped local builders).
- Logged `F-011` honestly in `FAILURE_LEDGER.md` (`10 -> 11`). Role 2 Independent QA (`qa_scorecard.json`) audited Submission #2 (`B+`, flagging `S18` `static_camera` / caption overlap); targeted polish fixed `S18` camera & `DIRECTOR_RATIONALE.md` heading count while preserving `girl x=1.25` framing. Queued `ep02-mang-brian-pt3-25d-v1` in `production/manifest.json` for Colab 24fps MP4 render.

## DP-046 — 2.5D Engine v4.1 `F-012` Permanent Fixes: `buildWindowActorFrame`, `buildStairwellModule`, `stories 1|2`, Regional Luma & Window QA Gates (`2026-12-27`, see `DP25-012`)
- Resolved all 3 EP02 Pt 3 Colab visual defects (`F-012`, ledger `11 -> 12`) at the engine, QA, and episode levels while codifying the **`Craft > Reuse`** law in `modes/2.5d/AGENT_RULES.md`:
  - `theme_engine.js` (`stories: 1 | 2`, `withWindow: true | false`); `props_25d_kit.js` (`buildWindowActorFrame` w/ flush dark recess, zero face-bisecting center mullion & hardware `clipActorToWindow()`, `buildStairwellModule` w/ dual rails, runner, upper landing, recessed 2nd-floor doorway & warm sconces).
  - `spatial_guard_25d.js`, `env_25d_helpers.js`, `qa_env_audit.py`: added hard gates `WINDOW_OVERLAP`, `WINDOW_ACTOR_LEAKED_LIMBS`, and 3×3 `REGIONAL_CRUSHED_BLACK` (proven live against unfixed EP02 Pt 3 before applying fixes!).
  - Fixed EP02 Pt 3 `sunny_yard_flashback` (`S02`–`S05a`) & `hallway_stairs` (`S09`–`S10b`), regenerated `RESOURCE_CATALOG.md` + `catalog.json`, verified BEFORE vs AFTER renders, `validate_library.py` PASS, and `qa_env_audit.py` PASS (`pt3 24/24`, `pt2 22/22`, `stress-test-25d 9/9`, all `0 err, 0 warn`).

## DP-047 — 2.5D Engine v5 Forensic Architecture, 21 Hard QA Gates & 100/100 EP03 Part 1 Rebuild (`2026-12-27`, see `DP25-013`)
- Promoted ALL 11 distinct systemic failure classes (`F-013`–`F-023`, ledger `12 -> 23`) from the independent 27-page EP03 Part 1 Forensic Audit PDF into reusable Engine v5 core modules and hard automated QA gates while strictly preserving locked `H1_p1p4_bold` × `E3_cinematic_mood_25d` visual style and keeping `3D r6_v4` / `styles.json` / `colab/runner.ipynb` untouched:
  - **4 New Core Modules:** `lighting_engine_25d.js` (motivated dark-room fill cap `<=0.12`, inverse-square actor shading, live pixel `sampleActorHeadRimContrast`, matte plaster & PH plywood+*liston* ceiling), `illustration_renderer_25d.js` (opaque-masked overhead `buildOverheadSketchSheet` w/ 4 progressive LODs + `buildTopDownSleepingBedOverlay`), `scene_state_ledger_25d.js` (deterministic cross-cut prop/location ledger), and `captions_25d.js` (sentence-boundary-safe `earl_bold_gold_pop` chunking + `SAFE_ZONE_9_16` + internal-ID-stripped `applyCleanEndCard`).
  - **Rig & Props Upgrades:** `cutout_people_v2_ph.js` (emotion-gated blinks, 3/4 walk parallax, world-vector deictic IK, max-2s micro-acting, dual-sole Contact-AO), `props_25d_kit.js` (`buildCeilingWithPortal`, `buildForSaleSign`, `buildEmptyWallNailMark`, unified-socket `buildFlashlight`, organic fBm `buildCeilingHatch`, `buildSteamingMug` grounding fix -> `31` exports).
  - **21 Hard Forensic QA Gates + Captions-OFF Story-Sync Verification:** Verified `21/21` adversarial negative tests PASS; visually inspected ALL 32 forensic timestamps + 12-frame Captions-OFF `S01`–`S10` Story-Sync sheet; live `qa_env_audit.py` **PASS** across **all 4 episodes (`84/84 shots, 0 errors, 0 warnings`)**: `ep03/pt1` (`29/29`), `ep02/pt3` (`24/24`), `ep02/pt2` (`22/22`), `stress-test-25d` (`9/9`); `validate_themes.py`, `validate_library.py`, and `generate_catalog.py --check` **PASS (0 errors, 0 warnings)**. Queued `ep03-ang-mantsa-sa-kisame-pt1-25d-v2` in `production/manifest.json`.
