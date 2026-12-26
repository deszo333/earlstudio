# Doubtful QA Video-Frames & Architecture Report — `<episode_id / version>`

- **Date (UTC):** `YYYY-MM-DD HH:MM UTC`
- **Main Creator / Orchestrator Model:** `<e.g., Neon / primary model>`
- **Independent QA & Polish Agent Model:** `<e.g., Helium / fresh subagent>` *(assumes C-tier until proven A-tier)*
- **Episode / Manifest:** `<stories/.../episode.json>` · `job_id: <...>`
- **Commit / Branch:** `<hash>` (`main` / `production`)
- **First-Pass Verdict (`DP-025`):** **`<PASS (0 findings, 0 iterations) | FAIL>`** *(ANY finding or polish iteration = Main Creator FAILURE!)*
- **Main Creator Failures Count:** `<0 = perfect | N defects found>` · **Polish Iterations Required:** `<0 = perfect | K>`
- **New Failure Patterns Added to `PRE_FLIGHT_ZERO_DEFECT_MEMORY.md`:** `<yes / n/a>`
- **Final Ship Grade:** **`<A+ | A | B | C | D | F>`** *(MUST be `A` or `A+` to ship / queue Colab)*
- **Gate Decision:** **`<APPROVE | BLOCK — FIX LOOP | HARD REJECT>`**

---

## 1. Automated Audit Summary

| Check | Command | Result | Exact Metrics / Violations |
| :--- | :--- | :---: | :--- |
| **1. Strict Stills, Sheets & Audio Build** | `python3 engine/build_episode.py --episode <ep_dir> --stills-only --qa-strict` | `PASS / FAIL` | `stillsErrors: _`, `contact_sheet.jpg`, `qa_start_mid_end_sheet.jpg`, `qa_env_report.json` |
| **2. Material / Solid-Color & Boards** | `python3 engine/qa_env_audit.py --report <ep_dir>/out/final/qa_env_report.json` | `PASS / FAIL` | `solidColorMaterials: _`, `missingBumpOrRough: _` (hard-fail on large opaque boards/posters!) |
| **2. Ceilings, `+Z` Walls & Shadow Rig** | `qa_env_audit.py` (`window.__qaInspectScene`) | `PASS / FAIL` | `setHasCeiling: _`, `frontWallVoid: _`, `mapSize: _`, `casting/receiving: _/_` |
| **2. Matte `r6_v4` Lock** | `qa_env_audit.py` (`rigRoughnessViolations`) | `PASS / FAIL` | `violations: _` (all `>= 0.88`, `metalness: 0.0`) |
| **2. Full-Body BBox, Face & Subtitle Band** | `qa_env_audit.py` (`actorNdc`) | `PASS / FAIL` | `bboxOutOfFrustum: _`, `faceVisible: _`, `overlapsSubtitleBand: _` |
| **2. Visible-Only Living Motion** | `qa_env_audit.py` (`t` vs `t + 0.35`) | `PASS / FAIL` | `staticSets: _`, `clockHandles: secondHand/minuteHand`, `hiddenMotesExcluded: yes/no` |
| **3. Audio Mix, Loudness & Alignment** | `python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json` | `PASS / FAIL` | `LUFS: _`, `TP: _ dBTP`, `LRA: _`, `cues: _`, `dryShots: _`, `ttsMismatches: _` |

*(Execution rule: Run steps `1–3` locally in the VM. Full 24fps MP4 encoding runs exclusively on Google Colab via `production/manifest.json` with `quality.workers: "auto"` using static zero-edit `colab/runner.ipynb` (`DP-016` auto-scales GPU EGL/NVENC with SwiftShader/`libx264` fallback).)*

---

## 2. Locked Prohibition & Blind-Spot Checks (Zero Tolerance)

- [ ] **Relaxed & Fitting Audio:** Audio is calm, cohesive, and free of random/unfitting SFX; curated **CC0 recordings** from `assets/audio/` preferred over harsh synths
- [ ] **Blind-Agent Replicability:** A fresh blind agent reading only this repo ([`ONE_SHOT_EPISODE_BLUEPRINT.md`](../design-system/ONE_SHOT_EPISODE_BLUEPRINT.md)) could hit A-tier in a different genre
- [ ] Zero pink tongues in `faces_v4.js` (`v4.2+`)
- [ ] Zero literal thought / memory bubbles
- [ ] Zero continuous idle camera shake (`getImpactShake()` punch-only `<= 0.35s`)
- [ ] Frame `0` (`t = 0.0`) maps to `S01` (no ending-shot spoiler flash)
- [ ] Zero open front (`+Z`) reverse-angle void behind camera
- [ ] Zero character-to-furniture / self-clipping (chair backrest, counter, glass bars, chest, co-actor hands)
- [ ] Hero signs uncropped & unobstructed by bars/lanterns; handheld bags gravity-stabilized with upright logos
- [ ] Zero subtitle stroke-welding on long Tagalog words (`>= 10` chars → max 2 words/chunk or widened gap)
- [ ] Zero hair z-fighting / scalp speckles, detached sideburns, or floating glasses without temple arms
- [ ] Zero plain untextured solid colors on floors, walls, ceilings, windows, props, sky, street, or clothing
- [ ] `clockHandles.secondHand` / `.minuteHand` wired; visible-only `motionFingerprint` (no hidden motes faking `bgMoved`)
- [ ] `missingBumpOrRough` hard-fails on large opaque boards/posters/doormats; full-body bbox + face orientation checked
- [ ] Zero `chunky_toy` / `beveled_r6_anime` regressions
- [ ] `assets/subtitles/styles.json` (`earl_bold_gold_pop`) untouched & synced `±50ms`
- [ ] `colab/runner.ipynb` untouched (zero-edit Colab runner preserved)

---

## 3. Full-Res Frame-by-Frame Inspection (`start` / `mid` / `end` + Contact Sheet)

*Never inspect contact sheet alone — inspect full-res individual stills including background corners, floors, ceilings, windows, signage, shadows, and hand/prop contact.*

| Shot | Set | Stills Inspected | Architecture / PBR | Ambient Life | Acting / Motion | Framing / Subtitle | Audio / Foley | Verdict |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| `S01` | | `start/mid/end` | | | | | | `PASS/FAIL` |
| `S02` | | `start/mid/end` | | | | | | `PASS/FAIL` |
| `...` | | `start/mid/end` | | | | | | `PASS/FAIL` |

*(Copy rows for every shot in the episode.)*

---

## 4. Defect Log (Required Before Re-Check)

| ID | Severity (`BLOCKER` / `MAJOR` / `MINOR`) | Shot / File:Line | Exact Defect Observed | Required Fix | Verified Fixed? |
| :-: | :---: | :--- | :--- | :--- | :---: |
| `D-01` | | | | | `[ ]` |

---

## 5. Final Sign-Off Notes & `DECISIONS.md` Cross-Link

- **Contact Sheet Inspected:** `<path>`
- **Individual Stills Inspected:** `<count / directory>`
- **MP4 Motion Check:** `<path / extracted frames verified>`
- **Decision Log Entry:** `DP-___`
- **Overall Assessment:** *(Honest, skeptical 2–4 sentence verdict explaining why this build earned its grade.)*
