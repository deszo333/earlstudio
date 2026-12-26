# Earl Studio (2.5D Mode) — Decision & Iteration Log

Every 2.5D mode decision point is logged here (`DP25-XXX`) and mirrored in the repository root [`DECISIONS.md`](../../DECISIONS.md).

---

## DP25-001 — Scaffold Isolated 2.5D Mode & HITL People/Environment Design Selection (`DP-036`)
- **Date:** `2026-12-26 04:25 UTC`
- **Prompt Category:** Architecture / Mode Isolation / Style HITL
- **Improvement Category:** Feature / Governance / Visual Exploration
- **User Expressed:** Shared 3 `@jaonimations` (*STORYAHE*) screenshots confirming true **2.5D (expressive 2D paper-cutout characters standing inside real 3D worlds with foreground occlusion & ground shadows)** is the desired direction; asked to read all original MDs & decision points, replicate every studio standard and replicability lock inside an isolated 2.5D mode, and present **People Design** and **Environment Design** choices for Human-in-the-Loop (HITL) selection before locking.
- **Agent Actions:**
  - Updated `AGENTS.md`, `GEMINI.md`, and `CLAUDE.md` with an explicit **3D vs 2.5D Mode Router** so future agents strictly read ONLY the mode requested.
  - Created complete isolated `modes/2.5d/` governance & replicability suite (`AGENT_RULES.md`, `HANDOVER.md`, `DECISIONS_25D.md`, `assets/registry.json`, `design-system/{HITL_DESIGN_REVIEW_PROTOCOL.md,STYLE_BIBLE.md,tokens.json,PRE_FLIGHT_ZERO_DEFECT_MEMORY.md,ORCHESTRATOR_QA_PROTOCOL.md,ONE_SHOT_EPISODE_BLUEPRINT.md}`).
  - Built 3 articulated 2.5D People candidates (`P1_storyahe_bold`, `P2_chibi_anime_cel`, `P3_webtoon_drama` in `cutout_people_candidates.js` — cached 1024px canvas, articulated waving/pointing arms, live blink/mouth/gaze, zero pink tongues, alpha-tested silhouette cast shadows) and 3 Environment candidates (`E1_toon_inked_3d`, `E2_storybook_pbr_3d`, `E3_cinematic_mood_25d` in `env_25d_candidates.js` — Outdoor Barrio Road, Indoor Dining Table w/ Foreground Chair Occlusion, and Front Gate Doorway w/ Warm Bulb).
  - Rendered and visually inspected all 4 HITL review sheets via `modes/2.5d/engine/render_hitl_25d.py`.
- **Gate Status:** **`in_review`** — awaiting user confirmation (`LOCK` or hybrid tweak) for People Design + Environment Design.
