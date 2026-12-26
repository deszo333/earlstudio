# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26 05:02 UTC` (`DP25-004` / `DP-038`)
> **Current Gate:** **`STYLE LOCKED — READY FOR FIRST 2.5D EPISODE PRODUCTION`**
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People) + **`E3_cinematic_mood_25d`** (Environment)
> **3D Mode Isolation:** Root 3D mode (`r6_v4`) remains 100% untouched. Future agents entering via `AGENTS.md` / `GEMINI.md` / `CLAUDE.md` route strictly into `modes/2.5d/` when working on 2.5D.

---

## 1. Current 2.5D Inventory

| Component | Status | Key Files | Notes |
| :--- | :---: | :--- | :--- |
| **Mode Isolation & Routing** | `active` | `AGENTS.md`, `GEMINI.md`, `CLAUDE.md`, `modes/2.5d/AGENT_RULES.md` | Strict 3D vs 2.5D separation |
| **Governance & Replicability Docs** | **`locked`** | `HITL_DESIGN_REVIEW_PROTOCOL.md`, `STYLE_BIBLE.md`, `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`, `ORCHESTRATOR_QA_PROTOCOL.md`, `ONE_SHOT_EPISODE_BLUEPRINT.md`, `tokens.json`, `registry.json` | Inherits every lesson from `DP-001`–`DP-038` |
| **People Style (`H1_p1p4_bold`)** | **`locked`** | `modes/2.5d/engine/web/core/cutout_people_locked.js` (`cutout_people_v2_ph.js`) | **LOCKED (`DP25-004`)** — `P1` bold `14px` espresso silhouette & compact iconic proportions + `P4` warm radial kayumanggi skin, emotion-reactive dark-brown eyes/eyelids/tears, soft Pinoy nose, terracotta lips (0 pink tongues), & 5-archetype PH cast distinction |
| **Environment Style (`E3_cinematic_mood_25d`)** | **`locked`** | `modes/2.5d/engine/web/core/env_25d_locked.js` (`env_25d_candidates.js`) | **LOCKED (`DP25-002`)** — moody warm-vs-cool 3D sets, practical bulb halation glow, floating dust motes, matte PBR (0 solid colors, 0 ink edges), foreground Z-occlusion |
| **HITL Archive Renderers** | `archived` | `render_hitl_25d.py`, `render_hitl_25d_v2.py`, `render_hitl_25d_v3.py`, `hitl_25d_showcase.{html,js}` | Preserved for regression checks / future genre extensions |

---

## 2. Next Milestone
- **Build the first 2.5D Golden Base Episode** (awaiting user's story + voiceover MP3, or converting an existing story on request):
  - Import strictly from `modes/2.5d/engine/web/core/cutout_people_locked.js` (`H1_p1p4_bold`) and conform every set to `E3_cinematic_mood_25d`.
  - Follow the **Two-Role First-Pass Zero-Defect Protocol** (`ORCHESTRATOR_QA_PROTOCOL.md`), embed full inline `// RATIONALE:` comments + `DIRECTOR_RATIONALE.md`, pass local QA (`qa_env_audit.py` + `qa_audio_audit.py` + pixel inspection), and queue `production/manifest.json` for Google Colab 24fps MP4 encoding.
