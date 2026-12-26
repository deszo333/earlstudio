# Earl Studio — Agent Operating Rules (Read First)

Any AI agent or model working inside **`earl-studio`** must follow these rules to prevent context loss, drift, regressions, or hallucination across compactions and model switches:

1. **Read state, Pre-Flight Zero-Defect Memory & Golden Base BEFORE acting:** Always read these files **before** creating or editing assets, scenes, audio, or episodes:
   - [`design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) — **READ FIRST!** Distilled cheat sheet of EVERY past QA/visual failure (EP01 Pt1, Pt2, EP02) turned into exact upfront rules so the Main Creator builds **zero-defect episodes on Attempt #1**.
   - [`design-system/ORCHESTRATOR_QA_PROTOCOL.md`](./design-system/ORCHESTRATOR_QA_PROTOCOL.md) — **Mandatory Two-Role Architecture (`DP-025`):** Main Creator / Orchestrator one-shots the full episode from the voice MP3; Independent Adversarial QA & Polish Agent tries to break it; **every QA finding or polish iteration counts as a Main Creator FAILURE** and gets fed back into `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`.
   - [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) — Master playbook (pre-build thinking pass, anti-C+ craft contract, `DP-023` Story-Beat Toolkit, genre-agnostic matrix, relaxed CC0 audio mandate).
   - [`stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md`](./stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md) & [`engine/web/episodes/ep02_pangalawa_scene.js`](./engine/web/episodes/ep02_pangalawa_scene.js) — **Golden Base Reference** with inline `// RATIONALE:` comments per scene and code block.
   - [`HANDOVER.md`](./HANDOVER.md) — Live studio snapshot & active milestone status.
   - [`assets/registry.json`](./assets/registry.json) — Locked vs `in_review` asset/module inventory.
   - [`DECISIONS.md`](./DECISIONS.md) — Latest chronological entries (newest at bottom, currently through `DP-025`).
   - [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) & [`design-system/tokens.json`](./design-system/tokens.json) — Locked **`r6_v4`** visual DNA, zero solid colors, `v4.2+` no-tongue faces, zero continuous shake, no literal bubbles.
   - [`design-system/USER_ITERATION_HISTORY.md`](./design-system/USER_ITERATION_HISTORY.md) — Full user prompt critique history (`DP-001`–`DP-025`) so you **never** repeat rejected mistakes.
2. **Log every decision point:** After completing any meaningful change or receiving a user directive, append a structured entry (`DP-XXX`) to [`DECISIONS.md`](./DECISIONS.md) containing:
   - **Date** (ISO `YYYY-MM-DD HH:MM UTC`)
   - **Prompt Category** (e.g., `Architecture`, `Style / Asset`, `Voice / Audio`, `Workflow / Tooling`, `QA`, `Handover`)
   - **Improvement Category** (e.g., `Feature`, `Bugfix`, `Refactor`, `Documentation`, `QA`)
   - **User Expressed** (concise summary of intent)
   - **Agent Interpretation & Actions** (exact files created/edited + why)
   - **Verification / Status** (command/visual check performed + current gate)
3. **Keep `HANDOVER.md` current:** Update the live snapshot table in `HANDOVER.md` whenever an asset moves between `draft`, `in_review`, and `locked`, or when a new episode version is built.
4. **Never skip the Two-Role First-Pass QA Gate OR the HITL Gate:**
   - Never mark any asset `"status": "locked"` in `assets/registry.json` without explicit human approval (e.g., `LOCK` / `APPROVE`).
   - **Mandatory Two-Role First-Pass Zero-Defect Gate (`DP-015`, `DP-022`, `DP-025`):**
     - **Role 1 (Main Creator / Orchestrator):** Expands the story/scenes from the real voice MP3, applies `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` upfront, self-checks `qa_env_audit.py` + `qa_audio_audit.py` + stills, and aims for **ZERO findings (`0` failures, `0` polish iterations)** when reviewed.
     - **Role 2 (Independent Adversarial QA & Polish Agent):** Independently audits (`qa_env_audit.py`, `qa_audio_audit.py`, visual inspection of every frame), logs **`stories/<ep>/qa_scorecard.json`** (where **every defect found or polish pass required counts as a Main Creator FAILURE**!), polishes any defects to Grade **`A`**, and **appends every newly caught defect pattern into `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`**.
   - **User Voiceover Reuse (`DP-021`, `DP-024`):** When an episode has committed `voice/voiceover.{mp3,wav,ogg}` + `voice/timings.json`, `build_episode.py` automatically decodes/reuses them (zero pause crushing). Always size your shot count to the **real voiceover duration** (`~1 shot per 2.5–3.3s`, zero shots `> 5.5s`).
   - Never ask the user to edit cells in static [`colab/runner.ipynb`](./colab/runner.ipynb) — control runs strictly via `production/manifest.json` (`quality.workers: "auto"`, `DP-016` hardware auto-scaling for CPU/RAM/VRAM/NVENC) and pushed `production` branch.
5. **Respect the Universal Masterpiece Style System & Relaxed CC0 Audio Standard:** Every character, room, exterior, prop, VFX, boss/monster, vehicle, animation, and audio mix must follow these permanent locked guides:
   - [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) — Master one-shot playbook across all genres.
   - [`design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md) — Architectural shells, mandatory ceilings, enclosed `+Z` walls, grounded props, PBR procedural canvas textures (zero solid colors), shadows, `updateAmbient` living motion.
   - [`design-system/guides/ANIMATION_AND_ACTING_GUIDE.md`](./design-system/guides/ANIMATION_AND_ACTING_GUIDE.md) — JT-animation 6 principles, articulated `r6_v4` pivots, speed-coupled walk stride, pure `t`-driven functions, camera discipline.
   - [`design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md) + [`assets/audio/README.md`](./assets/audio/README.md) — **Relaxed & Fitting Audio Standard:** less is more, **never spam random SFX**, every cue must match a visible action or genuine emotional beat. Always prefer curated **CC0 recordings** from `assets/audio/` (`people/`, `sfx/`, `ambience/`, `music/`, 55 packs / 537 files; **never** add unlicensed or NC audio) over harsh procedural synths. Calm, cohesive 4-bus stereo mix at `-14 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`.
   - [`design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md) + [`templates/qa_report_template.md`](./templates/qa_report_template.md) — Adversarial C-tier→A-tier reviewer checklist & rubric (includes relaxed-audio and blind-agent replicability gates).
   - [`design-system/guides/NEW_ASSET_GUIDE.md`](./design-system/guides/NEW_ASSET_GUIDE.md) — Universal 5-step recipe for **any** random new asset.
   - [`design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md`](./design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md) — Proportions for `human`, `baby`, `child`, `dwarf`, `elf`, `elder`, `villain`.
   - [`design-system/guides/BOSS_AND_MONSTER_GUIDE.md`](./design-system/guides/BOSS_AND_MONSTER_GUIDE.md) — `@Chronoweft`-style layered armor, crown/halo/horns, glowing chest emblem, slit visor eyes.
   - [`design-system/guides/PACING_GUIDE.md`](./design-system/guides/PACING_GUIDE.md) — 2026 retention pacing (`21–34s` sweet spot, frame-0 hook, `2–3s` pattern interrupts, `0.10–0.20s` dramatic breath pauses).
   - [`assets/subtitles/styles.json`](./assets/subtitles/styles.json) — **LOCKED** `earl_bold_gold_pop` subtitle preset (**do not alter**).
6. **Never commit secrets or junk artifacts:** API keys (e.g., `ELEVENLABS_API_KEY`, `GITHUB_TOKEN`) live only in **Google Colab Secrets**, never in GitHub. Keep `stories/**/out/` untracked per `.gitignore` *(legacy `stories/ep01-pov-ng-anak/pt1/out/` has already been untracked from git).*
