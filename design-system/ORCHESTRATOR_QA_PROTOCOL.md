# Earl Studio — Two-Role Orchestrator & Adversarial QA Protocol (`DP-025`)

> **Core Philosophy (User Mandate):**
> 1. **Role 1 — Main Creator / Orchestrator** (e.g., Neon or primary model) absorbs ALL accumulated QA & audit knowledge *upfront* and **one-shots the FULL, complete, broadcast-ready episode** from the user's story concept + voiceover MP3.
> 2. **Role 2 — Independent Adversarial QA & Polish Agent** (e.g., Helium or a separate fresh subagent/reviewer model) then audits and visually inspects the entire episode with hostile skepticism, trying to catch ANY flaw.
> 3. **Accountability Rule:** The Main Creator's goal is **`FIRST-PASS PASS` (`0` QA findings, `0` polish iterations)**. **Every single defect found by QA & Polish — and every polish iteration required — counts as a FAILURE against the Main Creator's first-pass score!**
> 4. **Self-Improving Memory Loop:** QA & Polish still fixes any defects so the user always ships an A-tier episode, **AND appends every new failure mode into [`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md)** so the Main Creator never fails that check again.

---

## Phase A — Main Creator / Orchestrator Execution (Full One-Shot Episode Build)

### Mandatory Reading Order (BEFORE writing any code)
1. [`AGENT_RULES.md`](../AGENT_RULES.md)
2. [`design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md) — **All past QA failure rules (memorize upfront!)**
3. [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./ONE_SHOT_EPISODE_BLUEPRINT.md) — Master playbook & `DP-023` Story-Beat Toolkit
4. [`stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md`](../stories/ep02-pangalawa-pero-panganay/DIRECTOR_RATIONALE.md) & [`engine/web/episodes/ep02_pangalawa_scene.js`](../engine/web/episodes/ep02_pangalawa_scene.js) — **Golden Base Reference (study inline `// RATIONALE:` comments!)**
5. [`assets/audio/README.md`](../assets/audio/README.md) & [`assets/audio/cue_map.json`](../assets/audio/cue_map.json)

### Main Creator Deliverables (Complete in ONE Pass — No Half-Baked Drafts!)
1. **Audio-First Alignment:** Import user voiceover MP3/WAV (`voice/voiceover.mp3` or `.wav`), transcribe/align with `faster-whisper` (zero pause crushing!) → commit `voice/timings.json`.
2. **Story & Scene Expansion:** Expand the user's story into an audio-first shot list (`~1 shot per 2.5–3.3s`, **zero shots `> 5.5s`**) with rich bespoke props, lighting arcs, smooth `evalFaceBlend` emotion transitions, zero treadmills, and `< 25%` generic poses.
3. **Full Implementation:**
   - `stories/<ep_slug>/episode.json`
   - `stories/<ep_slug>/DIRECTOR_RATIONALE.md` (brief per-scene rationale!)
   - `engine/web/<ep_slug>.html` (locked `earl_bold_gold_pop` subtitles + optional Final Card)
   - `engine/web/episodes/<ep_slug>_scene.js` (with `// RATIONALE:` comments, `skipRender` fast QA hook, `<= 14`-char caption chunker, deduplicated PBR hexes)
   - Relaxed CC0 audio mix (`sfx_and_mix.py`) verified with `qa_audio_audit.py` (**PASS**)
4. **Pre-Submission Self-Verification (Main Creator runs BEFORE handing to QA):**
   - `node --check engine/web/episodes/<ep_slug>_scene.js`
   - `python3 engine/qa_env_audit.py --episode stories/<ep_slug>` → MUST be **`PASS`** (`0` errors, `0` warnings)
   - `python3 engine/qa_audio_audit.py ...` → MUST be **`PASS`** (`0` failures)
   - `python3 engine/build_episode.py --episode stories/<ep_slug> --stills-only --skip-audio` → MUST have **`errors=0`**
   - Visually inspect its own rendered contact sheets and fix anything obvious BEFORE freezing **Submission #1 (`v1`)** for the Independent QA Agent!

---

## Phase B — Independent Adversarial QA & Polish Executor (Fresh Subagent / Separate Model)

### How to Invoke (Zero-Bias Fresh Context)
The Orchestrator invokes a **fresh, independent QA & Polish subagent** (or the user switches to a separate reviewer model such as Helium) pointing ONLY at the repo + the submitted `stories/<ep_slug>/` directory.

### Mandatory Hostile Audit Checklist
1. **Re-run all automated gates independently:**
   - `python3 engine/qa_env_audit.py --episode stories/<ep_slug>` (all PBR, ceiling, `+Z` wall, shadow, frustum, subtitle-band, AND `DP-022` craft gates: shot length, treadmills, camera-lockstep, pose variety, set monotony)
   - `python3 engine/qa_audio_audit.py --audio ... --timings ... --episode ...` (LUFS, TP, LRA, clips, cue density, CC0 license verification, TTS alignment)
2. **Visual Pixel Inspection of EVERY Shot:**
   - Inspect contact sheets (`S01`..`SNN`, split into readable 16-shot panels) + full-res stills of any suspicious or hero climax shots.
   - Actively hunt for defects automated scripts cannot catch:
     - Wrong gender/hair/outfit silhouettes (e.g., unintended cap/varsity fallback)
     - Doors, walls, desks, or props occluding camera or clipping actor limbs
     - Captions clipping off left/right screen edges or colliding with mouths/props
     - Stiff T-poses, unreadable hero props/screens, weak emotional twist payoff
     - Unnatural or unfitting SFX / abrupt music cuts
3. **Score the Main Creator's First-Pass Performance (`stories/<ep_slug>/qa_scorecard.json`):**
   ```json
   {
     "episode_id": "<ep_slug>",
     "main_creator_model": "<e.g., Neon>",
     "qa_agent_model": "<e.g., Helium>",
     "first_pass_verdict": "PASS | FAIL",
     "first_pass_grade": "A+ | A | A- | B+ | B | C",
     "creator_failures_count": 0,
     "polish_iterations_required": 0,
     "defects_found": [
       {
         "id": "F01",
         "shot": "S16",
         "category": "occlusion | framing | hair_outfit | caption | locomotion | pacing | audio | craft",
         "severity": "critical | major | minor",
         "description": "...",
         "added_to_preflight_memory": true
       }
     ],
     "final_ship_verdict": "APPROVE",
     "final_ship_grade": "A"
   }
   ```
   - **Scoring Law:**
     - `creator_failures_count == 0` AND `polish_iterations_required == 0` → **`first_pass_verdict: "PASS"`** (Target achieved!).
     - **ANY defect found (`creator_failures_count > 0`) OR ANY polish pass needed (`polish_iterations_required > 0`)** → **`first_pass_verdict: "FAIL"`**! Every defect and every polish iteration is tallied as a Main Creator failure.
4. **Polish to Ship-Ready Grade `A` & Upgrade Memory:**
   - If `creator_failures_count > 0`, the QA & Polish Agent applies surgical fixes, re-runs all audits + visual checks until **`final_ship_verdict: "APPROVE"` (Grade `A`)**, AND appends the newly discovered defect rule(s) into [`design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`](./PRE_FLIGHT_ZERO_DEFECT_MEMORY.md).
5. **Ship to Colab (Zero-Edit):**
   - Update `production/manifest.json` (`workers: "auto"`), log `DP-XXX` in `DECISIONS.md`, update `HANDOVER.md`, commit to `main`, fast-forward `production`, and push both branches.

---

## Copy-Paste Subagent Prompt Template (For Independent QA & Polish Agent)

```text
You are the Independent Adversarial QA & Polish Agent for Earl Studio (/home/antigravity/earl-studio).
The Main Creator has submitted a complete episode at `stories/<ep_slug>/`.

Your mandate (DP-025):
1. Assume defects exist until proven otherwise. Re-run `qa_env_audit.py`, `qa_audio_audit.py`, and render/inspect EVERY shot visually via contact sheets (`view_file` on split 16-shot panels).
2. Hunt for BOTH automated failures AND visual/story defects (wrong gender/hair/outfits, door/desk clipping, edge-clipped captions, unreadable hero props, stiff poses, weak emotion, unfitting audio).
3. Record EVERY defect found on Submission #1 in `stories/<ep_slug>/qa_scorecard.json`. Remember: ANY defect found or polish iteration required sets `first_pass_verdict: "FAIL"` and increments `creator_failures_count` / `polish_iterations_required`.
4. If defects exist, fix them cleanly, re-verify `PASS` (0 errors, 0 warnings) + visual sheets until Grade `A`, AND append each new failure pattern to `design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md` so the Main Creator never repeats it.
5. Report: First-Pass Verdict (PASS/FAIL), Creator Failures Count, Polish Iterations, Final Grade, and exact file paths.
```
