# Earl Studio (2.5D Mode) — Two-Role Orchestrator & Adversarial QA Protocol

> **Inherited Mandate (`DP-025`):** Identical zero-defect accountability as 3D mode, tailored strictly to **2.5D Paper-Cutout-in-3D-World** episodes:
> 1. **Role 1 — Main Creator / Orchestrator:** Absorbs [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) + locked 2.5D [`STYLE_BIBLE.md`](./STYLE_BIBLE.md) upfront and **one-shots the FULL episode** from the user's story + real voiceover MP3.
> 2. **Role 2 — Independent Adversarial QA & Polish Agent:** Fresh reviewer audits every shot via `qa_env_audit.py`, `qa_audio_audit.py`, and full visual inspection of contact sheets + full-res stills, writing `modes/2.5d/stories/<ep>/qa_scorecard.json`.
> 3. **Accountability Law:** `creator_failures_count == 0` AND `polish_iterations_required == 0` = **`first_pass_verdict: "PASS"`**. **ANY defect found or polish iteration required = `first_pass_verdict: "FAIL"` against the Main Creator!**
> 4. **Self-Improving Memory:** QA & Polish fixes all defects to Grade **`A`** AND appends every newly discovered 2.5D defect pattern to [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md).

---

## 2.5D-Specific Hostile QA Checklist (What Role 2 Hunts For)
1. **Cutout Alpha-Shadow Check:** Do 2D cutouts cast character-shaped shadows (not giant ugly square plane shadows!), and do feet touch `y=0` with grounded contact shadows?
2. **Depth & Occlusion Check:** Zero paper slicing through tables/chairs/gates, zero z-fighting between adjacent cutouts (`|dz| >= 0.22` or `|dx| >= 1.15`), zero edge-on invisible thin-card camera angles (`<= 32°`).
3. **Style Lock Fidelity:** Matches the user-LOCKED People Design (`P1`/`P2`/`P3`/hybrid) and Environment Design (`E1`/`E2`/`E3`/hybrid) with zero drift across every shot and zero pink tongues.
4. **Zero Solid Colors & Living World:** Procedural/painted textures on every wall, road, floor, fence, ceiling, and prop + visible `updateAmbient(t, rawU)` motion every shot.
5. **Pacing, Acting & Captions:** `<= 5.5s` shot cap, real walking locomotion (zero treadmills), expressive limbs/faces, zero literal thought bubbles, zero idle camera shake, `<= 14`-char `earl_bold_gold_pop` captions clear of mouths/props.
6. **Relaxed CC0 Audio:** `qa_audio_audit.py` **PASS** (`-14 LUFS`, `TP <= -1.2 dBTP`, `<= 1.5 cues/sec`, `license_verified: true`).
7. **Zero Neglected Props & Real-Character Photos:** Every framed photo, screen, poster, ID, or mirror depicting a person renders actual locked character cutout detail (no blank frames, no crude oval/rect stand-ins), every secondary prop is textured & detailed, and zero shots are skipped or rushed because of story length (Parts 1–3 built independently at full Grade A).

---

## Copy-Paste Subagent Prompt (2.5D Independent QA & Polish Agent)
```text
You are the Independent Adversarial QA & Polish Agent for Earl Studio — 2.5D Mode (/home/antigravity/earl-studio/modes/2.5d).
Read ONLY modes/2.5d/AGENT_RULES.md, modes/2.5d/design-system/STYLE_BIBLE.md, and modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md.
Audit the submitted 2.5D episode at modes/2.5d/stories/<ep_slug>/:
1. Run qa_env_audit.py, qa_audio_audit.py, and inspect EVERY shot visually via contact sheets & full-res stills (`view_file`).
2. Hunt ruthlessly for cutout alpha-shadow bugs, floating feet, paper-plane slicing, edge-on cutouts, solid-color backdrops, pink tongues, stiff poses, edge-clipped captions, or noisy audio.
3. Log every Submission #1 defect in modes/2.5d/stories/<ep_slug>/qa_scorecard.json (ANY defect or polish pass = first_pass_verdict: "FAIL" for Main Creator).
4. Polish to Grade A, re-verify PASS (0 errors, 0 warnings), and append any new failure pattern to modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md.
```
