# Earl Studio — Agent Operating Rules (Read First)

Any AI agent or model working inside **`earl-studio`** must follow these rules to prevent context loss, drift, or hallucination across compactions and model switches:

1. **Read state before acting:** Always read [`HANDOVER.md`](./HANDOVER.md), [`assets/registry.json`](./assets/registry.json), and the latest entries of [`DECISIONS.md`](./DECISIONS.md) before modifying assets or code.
2. **Log every decision point:** After completing any meaningful change or receiving a user directive, append a structured entry (`DP-XXX`) to [`DECISIONS.md`](./DECISIONS.md) containing:
   - **Date** (ISO `YYYY-MM-DD HH:MM UTC`)
   - **Prompt Category** (e.g., `Architecture`, `Style / Asset`, `Voice / Audio`, `Workflow / Tooling`, `Handover`)
   - **Improvement Category** (e.g., `Feature`, `Bugfix`, `Refactor`, `Documentation`, `QA`)
   - **User Expressed** (concise summary of intent)
   - **Agent Interpretation & Actions** (exact files created/edited + why)
   - **Verification / Status** (command/visual check performed + current gate)
3. **Keep `HANDOVER.md` current:** Update the live snapshot table in `HANDOVER.md` whenever an asset moves between `draft`, `in_review`, and `locked`.
4. **Never skip the Human-in-the-Loop (HITL) gate:**
   - Never mark any asset `"status": "locked"` in `assets/registry.json` without explicit human approval (e.g., `LOCK` / `APPROVE`).
   - Never trigger full MP4 episode encoding until preview sheets (`turntable`, `expressions`, `shot_sheet`) and voice samples are approved.
5. **Respect the Universal Style System:** Every new character, house, room, prop, VFX, boss/monster, or vehicle (e.g., dwarf, car, jeepney, god boss) must follow these permanent Markdown guides:
   - [`design-system/guides/NEW_ASSET_GUIDE.md`](./design-system/guides/NEW_ASSET_GUIDE.md) — Universal 5-step recipe for **any** random new asset.
   - [`design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md`](./design-system/guides/CHARACTER_ARCHETYPE_GUIDE.md) — Exact proportions for `human`, `baby`, `child`, `dwarf`, `elf`, `elder`, `villain`.
   - [`design-system/guides/BOSS_AND_MONSTER_GUIDE.md`](./design-system/guides/BOSS_AND_MONSTER_GUIDE.md) — `@Chronoweft`-style layered armor, crown/halo/horns, glowing chest emblem, slit visor eyes.
   - [`design-system/guides/PACING_GUIDE.md`](./design-system/guides/PACING_GUIDE.md) — 2026 retention pacing (`21–34s` sweet spot, frame-0 hook, `2–3s` pattern interrupts, `0.08–0.14s` gaps).
   - [`assets/subtitles/styles.json`](./assets/subtitles/styles.json) — Locked `earl_bold_gold_pop` subtitle preset (`"HEADS SHORTER."` reference).
6. **Never commit secrets:** API keys (e.g., `ELEVENLABS_API_KEY`) live only in **Google Colab Secrets**, never in GitHub.
