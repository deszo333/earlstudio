# Earl Studio — Mandatory Agent Entry Point & Mode Router (Read First)

> **HARD CODE GATE (AUTO-ENFORCED ON EVERY EPISODE):** Run `python engine/qa_md_rules.py <ep_dir>` and `python engine/qa_episode_gate.py <ep_dir> --gpu d3d11` before shipping to production (`approval_lock.json` is opt-in via `--require-approval-lock` so Colab never blocks). Human-in-the-loop audition/sign-off is optional (`--require-human-signoff`), but full studio craft & QA gates are NEVER optional.
> **PERMANENT 2.5D CRAFT BENCHMARK:** Always follow **[`modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md`](./modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md)** (Upgraded *Ang Mantsa sa Kisame* `E3` matte-PBR diorama + Connected Multi-Lot 3D World + Interactive Free-Walk Inspector `engine/serve_inspector.py` + calm diorama camera grammar).
> **DETERMINISTIC VISUAL INSPECTOR (GO SIGNAL):** Before pushing any episode, run `python engine/generate_qa_pack.py <ep_dir>` and spawn a fresh `visual-inspector` subagent injected with **[`modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md`](./modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md)**. Only **Grade `A` (`A-`/`A`/`A+`, `0` P0s)** in `qa_scorecard.json` passes `qa_md_rules.py`!

## STOP — MANDATORY READ-FIRST & ANTI-SKIM GATE (DO NOT SKIP)
Before writing **ANY** episode code, set, prop, or `episode.json`:
1. **Read [`FAILURE_LEDGER.md`](./FAILURE_LEDGER.md) IN FULL first.** Never skim.
2. **Proof of Read:** Your plan & `DIRECTOR_RATIONALE.md` MUST cite the current **Total Recorded Failures** count from `FAILURE_LEDGER.md`, list the **3 most relevant `F-XXX` failures** with concrete preventions, and include a **Complete Prop Inventory** + **Every-Shot Rationalization** (zero neglected props, zero placeholder photos/screens, zero frozen mannequins).
3. **One-Shot Failure Counter Law:** Main Creator MUST aim for **`0` defects and `0` polish passes**. **ANY** defect found by Role 2 QA or the user **increments the Live Failure Counter** in `FAILURE_LEDGER.md` and requires an **evidence-based reflection** (exact file/line/shot/log + honest root cause + permanent fix).
4. **Parts 1–3 Rule:** Long stories are built **one Part at a time** at full Grade A detail. Never rush or skip details because of length.

STOP. Earl Studio supports **TWO strictly isolated visual modes** inside one repository.
**ONLY read the track for the mode the user asks for** (do NOT mix 3D and 2.5D assets or rules!):

- **If the user asks for `2.5D` (Paper-Cutout 2D characters in 3D worlds):**
  → Go straight to **[`modes/2.5d/AGENT_RULES.md`](./modes/2.5d/AGENT_RULES.md)** AND **[`modes/2.5d/RESOURCE_CATALOG.md`](./modes/2.5d/RESOURCE_CATALOG.md)** (compact Turn-1 index of every reusable Theme Pack, Prop, Character Preset, Pose, Staging Recipe & CC0 Audio cue — reuse first, promote new reusable assets after QA via `engine/generate_catalog.py` + `engine/validate_library.py`!). Read ONLY the `modes/2.5d/` track (plus shared audio `assets/audio/`, locked subtitles `assets/subtitles/styles.json`, and Colab builder `engine/build_episode.py`).
- **If the user asks for `3D` (or doesn't specify, default 3D `r6_v4`):**
  → Follow the **3D Track** below in order:

## 3D Track — Mandatory Read Order
1. [`AGENT_RULES.md`](./AGENT_RULES.md) — Studio operating laws, HITL gates, Colab rules, locked 3D visual/audio standards.
2. [`design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) — Every past QA/visual failure (EP01 Pt1, EP01 Pt2, EP02) turned into exact upfront engineering math & rules.
3. [`design-system/ORCHESTRATOR_QA_PROTOCOL.md`](./design-system/ORCHESTRATOR_QA_PROTOCOL.md) — Mandatory **Two-Role Architecture (`DP-025`)**:
   - **Role 1 (Main Creator / Orchestrator):** One-shots the FULL episode from the user's story + real voiceover MP3, targeting **FIRST-PASS PASS (`0` QA findings, `0` polish iterations)**.
   - **Role 2 (Independent Adversarial QA & Polish Agent):** Fresh reviewer audits every shot via `qa_env_audit.py`, `qa_audio_audit.py`, and pixel inspection of contact sheets, writing `stories/<ep>/qa_scorecard.json`. **ANY defect found or polish iteration required counts as a Main Creator FAILURE** and MUST be appended to `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`.
4. [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) — Master playbook, anti-C+ craft contract (`DP-022`), Story-Beat Toolkit (`DP-023`), and relaxed CC0 audio mandate (`DP-019`).
5. [`stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md`](./stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md) & [`engine/web/episodes/ep02_pangalawa_scene.js`](./engine/web/episodes/ep02_pangalawa_scene.js) — **3D Golden Base Reference** (study inline `// RATIONALE:` comments + `engine/web/core/spatial_guard.js`).
6. [`HANDOVER.md`](./HANDOVER.md) — Live studio snapshot and active Colab job.

## Shared Non-Negotiable Locks (Apply to BOTH 3D and 2.5D)
- **Local VM:** stills, `qa_env_audit.py`, and `qa_audio_audit.py` only. **Full MP4 encoding runs exclusively on Google Colab** via `production/manifest.json` (`quality.workers: "auto"`). Never ask the user to edit `colab/runner.ipynb`.
- **Never touch:** `assets/subtitles/styles.json` (`earl_bold_gold_pop`).
- **Universal Bans:** **Zero solid flat untextured colors** on environments/props, **zero pink tongues**, **zero idle camera shake**, **zero literal thought bubbles**, **zero HITL lock without explicit human `LOCK`/`APPROVE`**.
- **Audio:** real user voiceover reused cleanly (`voice/voiceover.{mp3,wav,ogg}` + `voice/timings.json`), relaxed verified CC0 library (`assets/audio/cue_map.json`, `<= 1.5 cues/sec`).
