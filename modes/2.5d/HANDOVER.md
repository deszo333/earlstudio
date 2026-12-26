# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26 04:46 UTC` (`DP25-002` / `DP-037`)
> **Current Gate:** **`HITL PEOPLE DESIGN SELECTION v2 (in_review)`** — **`E3_cinematic_mood_25d` is LOCKED**! Awaiting human selection of **PH People Design (`P1` / `P2` / `P3` / `P4` / `P5` / hybrid)** before freezing full 2.5D Style Lock.
> **3D Mode Isolation:** Root 3D mode (`r6_v4`) remains 100% untouched. Future agents entering via `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` route strictly into `modes/2.5d/` when working on 2.5D.

---

## 1. Current 2.5D Inventory

| Component | Status | Key Files | Notes |
| :--- | :---: | :--- | :--- |
| **Mode Isolation & Routing** | `active` | `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `modes/2.5d/AGENT_RULES.md` | Strict 3D vs 2.5D separation |
| **Governance & Replicability Docs** | `active` | `HITL_DESIGN_REVIEW_PROTOCOL.md`, `STYLE_BIBLE.md`, `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`, `ORCHESTRATOR_QA_PROTOCOL.md`, `ONE_SHOT_EPISODE_BLUEPRINT.md`, `tokens.json`, `registry.json` | Inherits every lesson from `DP-001`–`DP-037` |
| **Environment Style (`E3_cinematic_mood_25d`)** | **`locked`** | `modes/2.5d/engine/web/core/env_25d_candidates.js` | **LOCKED (`DP25-002`)** — moody warm-vs-cool 3D sets, bulb halation glow, dust motes, matte PBR, foreground occlusion (`E1`/`E2` rejected) |
| **PH People Candidates v2 (`P1`–`P5`)** | **`in_review`** | `modes/2.5d/engine/web/core/cutout_people_v2_ph.js` | 5 authentic Filipino styles (`P1_storyahe_ph`, `P2_pinoy_chibi_cel`, `P3_komiks_drama`, `P4_soft_storybook_ph`, `P5_bold_graphic_ph`); 4 family cast presets (`ate`, `kuya`, `nanay`, `bata`); kayumanggi tones, dark brown eyes, soft Pinoy nose, zero pink tongues, alpha-tested silhouette shadows |
| **HITL v2 Preview Renderer** | `verified` | `modes/2.5d/engine/render_hitl_25d_v2.py`, `modes/2.5d/engine/web/hitl_25d_showcase.{html,js}` | Renders 4 HITL v2 PH comparison sheets (5-way studio, live inside locked `E3` Barrio + Indoor Table, PH Family Cast Range, Close-up Emotions) |

---

## 2. Open HITL Gate (Next Step)
1. **Human reviews the 4 HITL v2 PH People sheets** (`earl_studio_25d_hitl_review_v2.md`): 5-Way Studio Lineup, Live Inside Locked `E3` (Barrio + Indoor Table Occlusion), PH Family Cast Range (`Ate`, `Kuya`, `Nanay`, `Bata`), and Close-Up PH Features & Emotions (`Happy`, `Heartbroken`, `Angry`).
2. **Human confirms choice** (e.g., `"LOCK P2"`, `"LOCK P4"`, or a custom hybrid like `"P3 proportions + P4 warm outlines"`).
3. Once locked, freeze `active_people_style` + `style_status: "locked"` and build the first **2.5D Golden Base Episode** (with full inline `// RATIONALE:` comments, `DIRECTOR_RATIONALE.md`, Two-Role First-Pass QA Scorecard, and Colab queue).
