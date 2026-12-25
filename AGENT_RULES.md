# Earl Studio — Agent Operating Rules (Read First)

Any AI agent or model working inside **`earl-studio`** must follow these rules to prevent context loss, drift, regressions, or hallucination across compactions and model switches:

1. **Read state AND Masterpiece standards before acting:** Always read these files **before** creating or editing assets, scenes, audio, or episodes:
   - [`HANDOVER.md`](./HANDOVER.md) — Live studio snapshot & active milestone status.
   - [`assets/registry.json`](./assets/registry.json) — Locked vs `in_review` asset/module inventory.
   - [`DECISIONS.md`](./DECISIONS.md) — Latest chronological entries (newest at bottom, currently through `DP-015`).
   - [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md) & [`design-system/tokens.json`](./design-system/tokens.json) — Locked **`r6_v4`** visual DNA, zero solid colors, `v4.2+` no-tongue faces, zero continuous shake, no literal bubbles.
   - [`design-system/USER_ITERATION_HISTORY.md`](./design-system/USER_ITERATION_HISTORY.md) — Full user prompt critique history (`DP-001`–`DP-015`) so you **never** repeat rejected mistakes.
2. **Log every decision point:** After completing any meaningful change or receiving a user directive, append a structured entry (`DP-XXX`) to [`DECISIONS.md`](./DECISIONS.md) containing:
   - **Date** (ISO `YYYY-MM-DD HH:MM UTC`)
   - **Prompt Category** (e.g., `Architecture`, `Style / Asset`, `Voice / Audio`, `Workflow / Tooling`, `QA`, `Handover`)
   - **Improvement Category** (e.g., `Feature`, `Bugfix`, `Refactor`, `Documentation`, `QA`)
   - **User Expressed** (concise summary of intent)
   - **Agent Interpretation & Actions** (exact files created/edited + why)
   - **Verification / Status** (command/visual check performed + current gate)
3. **Keep `HANDOVER.md` current:** Update the live snapshot table in `HANDOVER.md` whenever an asset moves between `draft`, `in_review`, and `locked`, or when a new episode version is built.
4. **Never skip the HITL gate OR the Doubtful QA Gate:**
   - Never mark any asset `"status": "locked"` in `assets/registry.json` without explicit human approval (e.g., `LOCK` / `APPROVE`).
   - **Mandatory Doubtful QA Gate (`DP-015`):** Before claiming completion, encoding a final MP4, or updating `production/manifest.json` for Colab, run `engine/qa_env_audit.py`, `engine/qa_audio_audit.py`, `engine/build_episode.py --qa-strict`, **and** visually inspect the contact sheet **plus** full-res `start`/`mid`/`end` individual stills following [`design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md). Anything below grade **`A`** blocks completion/Colab!
   - Never ask the user to edit cells in static [`colab/runner.ipynb`](./colab/runner.ipynb) — control runs strictly via `production/manifest.json` and pushed `production` branch.
5. **Respect the Universal Masterpiece Style System:** Every character, room, exterior, prop, VFX, boss/monster, vehicle, animation, and audio mix must follow these permanent locked guides:
   - [`design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md`](./design-system/guides/ENVIRONMENT_AND_ARCHITECTURE_GUIDE.md) — Architectural shells, mandatory ceilings, grounded props, PBR procedural canvas textures (zero solid colors), shadows, `updateAmbient` living motion.
   - [`design-system/guides/ANIMATION_AND_ACTING_GUIDE.md`](./design-system/guides/ANIMATION_AND_ACTING_GUIDE.md) — JT-animation 6 principles, articulated `r6_v4` pivots, speed-coupled walk stride, pure `t`-driven functions, camera discipline.
   - [`design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md`](./design-system/guides/AUDIO_SFX_AND_MIX_GUIDE.md) — 4-bus stereo mix, 7 cross-faded ambience beds, surface footsteps, 30+ prop/action foley cues, word-anchored sync, `-14 LUFS`.
   - [`design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md`](./design-system/guides/QA_ARCHITECTURE_CHECKER_PROTOCOL.md) + [`templates/qa_report_template.md`](./templates/qa_report_template.md) — Adversarial C-tier→A-tier reviewer checklist & rubric.
   - [`design-system/guides/NEW_ASSET_GUIDE.md`](./design-system/guides/NEW_ASSET_GUIDE.md) — Universal 5-step recipe for **any** random new asset.
   - [`design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md`](./design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md) — Proportions for `human`, `baby`, `child`, `dwarf`, `elf`, `elder`, `villain`.
   - [`design-system/guides/BOSS_AND_MONSTER_GUIDE.md`](./design-system/guides/BOSS_AND_MONSTER_GUIDE.md) — `@Chronoweft`-style layered armor, crown/halo/horns, glowing chest emblem, slit visor eyes.
   - [`design-system/guides/PACING_GUIDE.md`](./design-system/guides/PACING_GUIDE.md) — 2026 retention pacing (`21–34s` sweet spot, frame-0 hook, `2–3s` pattern interrupts, `0.10–0.20s` dramatic breath pauses).
   - [`assets/subtitles/styles.json`](./assets/subtitles/styles.json) — **LOCKED** `earl_bold_gold_pop` subtitle preset (**do not alter**).
6. **Never commit secrets or junk artifacts:** API keys (e.g., `ELEVENLABS_API_KEY`, `GITHUB_TOKEN`) live only in **Google Colab Secrets**, never in GitHub. Keep `stories/**/out/` untracked per `.gitignore`.
