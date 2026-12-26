# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26 04:25 UTC` (`DP25-001` / `DP-036`)
> **Current Gate:** **`HITL DESIGN SELECTION (in_review)`** — Awaiting human selection of **People Design (`P1` / `P2` / `P3` / hybrid)** AND **Environment Design (`E1` / `E2` / `E3` / hybrid)**!
> **3D Mode Isolation:** Root 3D mode (`r6_v4`) remains 100% untouched. Future agents entering via `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` route strictly into `modes/2.5d/` when working on 2.5D.

---

## 1. Current 2.5D Inventory

| Component | Status | Key Files | Notes |
| :--- | :---: | :--- | :--- |
| **Mode Isolation & Routing** | `active` | `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `modes/2.5d/AGENT_RULES.md` | Strict 3D vs 2.5D separation |
| **Governance & Replicability Docs** | `active` | `HITL_DESIGN_REVIEW_PROTOCOL.md`, `STYLE_BIBLE.md`, `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`, `ORCHESTRATOR_QA_PROTOCOL.md`, `ONE_SHOT_EPISODE_BLUEPRINT.md`, `tokens.json`, `registry.json` | Inherits every lesson from `DP-001`–`DP-035` |
| **People Candidates (`P1`, `P2`, `P3`)** | **`in_review`** | `modes/2.5d/engine/web/core/cutout_people_candidates.js` | `P1_storyahe_bold`, `P2_chibi_anime_cel`, `P3_webtoon_drama` (adult + child/elder + live expressions/arms, 0 pink tongues, true silhouette shadow) |
| **Environment Candidates (`E1`, `E2`, `E3`)** | **`in_review`** | `modes/2.5d/engine/web/core/env_25d_candidates.js` | `E1_toon_inked_3d`, `E2_storybook_pbr_3d`, `E3_cinematic_mood_25d` across Outdoor Barrio, Indoor Table Occlusion, and Front Gate Doorway |
| **HITL Preview Renderer** | `verified` | `modes/2.5d/engine/render_hitl_25d.py`, `modes/2.5d/engine/web/hitl_25d_showcase.html` | Renders all 4 HITL visual selection sheets locally in VM |

---

## 2. Open HITL Gate (Next Step)
1. **Human reviews the 4 HITL preview sheets** (People Comparison, Expressions & Articulation, Environment Comparison across 3 setups, and Foreground-Occlusion & Shadow proof).
2. **Human confirms choice** (e.g., `"LOCK P1 + E1"`, `"LOCK P2 + E3"`, or requests hybrid tweaks for v2 preview).
3. Once locked, build the first **2.5D Golden Base Episode** (with full inline `// RATIONALE:` comments, `DIRECTOR_RATIONALE.md`, Two-Role First-Pass QA Scorecard, and Colab queue).
