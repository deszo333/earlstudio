# Earl Studio — Mandatory Agent Entry Point (Read First)

STOP. Before creating or editing ANY episode, scene, character, prop, audio, or script in this repo, you MUST read these files in order:

1. [`AGENT_RULES.md`](./AGENT_RULES.md) — Studio operating laws, HITL gates, Colab rules, locked visual/audio standards.
2. [`design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) — Every past QA/visual failure (EP01 Pt1, EP01 Pt2, EP02) turned into exact upfront engineering math & rules.
3. [`design-system/ORCHESTRATOR_QA_PROTOCOL.md`](./design-system/ORCHESTRATOR_QA_PROTOCOL.md) — Mandatory **Two-Role Architecture (`DP-025`)**:
   - **Role 1 (Main Creator / Orchestrator):** One-shots the FULL episode from the user's story + real voiceover MP3, targeting **FIRST-PASS PASS (`0` QA findings, `0` polish iterations)**.
   - **Role 2 (Independent Adversarial QA & Polish Agent):** Fresh reviewer audits every shot via `qa_env_audit.py`, `qa_audio_audit.py`, and pixel inspection of contact sheets, writing `stories/<ep>/qa_scorecard.json`. **ANY defect found or polish iteration required counts as a Main Creator FAILURE** and MUST be appended to `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`.
4. [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) — Master playbook, anti-C+ craft contract (`DP-022`), Story-Beat Toolkit (`DP-023`), and relaxed CC0 audio mandate (`DP-019`).
5. [`stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md`](./stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md) & [`engine/web/episodes/ep02_pangalawa_scene.js`](./engine/web/episodes/ep02_pangalawa_scene.js) — **Golden Base Reference** (study inline `// RATIONALE:` comments).
6. [`HANDOVER.md`](./HANDOVER.md) — Live studio snapshot and active Colab job.

## Non-Negotiable Quick Locks
- **Local VM:** stills, `qa_env_audit.py`, and `qa_audio_audit.py` only. **Full MP4 encoding runs exclusively on Google Colab** via `production/manifest.json` (`quality.workers: "auto"`). Never edit `colab/runner.ipynb`.
- **Never touch:** `assets/subtitles/styles.json` (`earl_bold_gold_pop`).
- **Zero solid colors** (procedural PBR everywhere), **zero pink tongues** (`faces_v4`), **zero idle camera shake**, **zero literal thought bubbles**, **matte `r6_v4`** (`roughness >= 0.88`, `metalness: 0.0`, explicit `hairStyle` + `outfit`).
- **Audio:** real user voiceover reused cleanly (`voice/voiceover.{mp3,wav,ogg}` + `voice/timings.json`), relaxed verified CC0 library (`assets/audio/cue_map.json`, `<= 1.5 cues/sec`).
