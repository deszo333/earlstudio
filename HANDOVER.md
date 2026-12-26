# Earl Studio — Live Agent Handover State

> **Purpose:** Single-page briefing so any compacted session or new AI model understands the exact current state of **Earl Studio** without re-reading chat history or hallucinating.
> **Last Updated:** `2026-12-26 02:18 UTC` (`DP-025` — Two-Role Orchestrator + Independent Adversarial QA Protocol, Pre-Flight Zero-Defect Memory, EP02 Golden Base annotated & queued for Colab!)
> **Active Branch(es):** `main` (stable) · `production` (target branch read by static Google Colab runner — queued for **`ep02-pangalawa-pero-panganay-elevenlabs`**)
> **Golden Base References:** **EP01 Part 1** (`stories/ep01-pov-ng-anak/pt1`) + **EP02** (`stories/ep02-pangalawa-pero-panganay`, `33/33` Env & Craft QA PASS, `103.27s` ElevenLabs female VO, annotated with inline `// RATIONALE:` comments & `DIRECTOR_RATIONALE.md`)
> **Local Path:** `/home/antigravity/earl-studio`
> **GitHub Remote:** `https://github.com/deszo333/earlstudio`

---

## 1. Studio Vision & Locked Masterpiece Standard
- **Genre-agnostic, modular 3D short-video studio** (family drama POV, *"In This Town..."*, **fantasy + horror**, **comedy**, **sci-fi**, `@Chronoweft` gods/bosses, city-scale titans).
- **One-Shot Blueprint (Read First):** [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) captures the complete EP01 Part 1 craft bar and genre-agnostic translation matrix for blind fresh agents.
- **LOCKED Masterpiece System (`DP-015`–`DP-018`):**
  - **`r6_v4` Matte Curved R6** (`roughness >= 0.88`, `metalness: 0.0`, `LatheGeometry` head, articulated elbow/wrist/knee/ankle/hair pivots, cached 1024px face canvas)
  - **`faces_v4` (`v4.2+`)** — **ZERO pink tongues** (`#18181f` cavity + `#f8fafc` teeth), 12 expressions, staggered blinks, live `lookX`/`lookY` pupils
  - **Zero Solid Colors Mandate** — procedural PBR canvas textures (`map` + `bumpMap` + `roughnessMap`) on **all** environments/props + mandatory ceilings + enclosed `+Z` reverse-angle walls + grounded furniture/railings + `updateAmbient(t, rawU)` living motion
  - **JT-Animation** — pure `t`-driven easing, anticipation/overshoot/follow-through, speed-coupled walk stride (zero foot-slide), synced prop actions, **zero continuous camera shake** (`getImpactShake()` punch-only `<= 0.35s`), **no literal thought/memory bubbles**
  - **4-Bus Stereo Audio + Relaxed & Fitting Audio Mandate (`DP-017`/`DP-018`):** Curated **CC0 library (`55` packs / `537` files, ~59 MB)** in `assets/audio/{people,sfx,ambience,music}/` (library first, procedural `sfx_and_mix.py` fallback only). Less is more: **never spam random SFX**; every cue matches a visible action or genuine emotional beat; calm, cinematic mix (`-14 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9`)
  - **Locked Subtitles:** `earl_bold_gold_pop` (`assets/subtitles/styles.json` untouched, `73%` safe band)
  - **Doubtful QA Gate:** Automated (`build_episode.py --stills-only --qa-strict`, `qa_env_audit.py`, `qa_audio_audit.py`) + full-res `start`/`mid`/`end` visual inspection blocking ship/Colab below grade **`A`**
- **Zero-edit Google Colab execution + Auto-Scaling (`DP-016`):** Static notebook ([`colab/runner.ipynb`](./colab/runner.ipynb)) pulls `production`, reads [`production/manifest.json`](./production/manifest.json) (`quality.workers: "auto"`), streams live logs, saves to Google Drive, and pushes QA files to `colab-outputs` + MP4 Release asset when `GITHUB_TOKEN` is in Colab Secrets. `build_episode.py` auto-detects CPU/RAM/VRAM/NVENC (GPU EGL + `h264_nvenc` when usable, SwiftShader + `libx264` fallback), scaling workers to `min(CPU, RAM, VRAM)`. **Never edit `colab/runner.ipynb`.**
- **Local VM vs Colab rule:** Run `--stills-only --qa-strict` + `qa_env_audit.py` + `qa_audio_audit.py` locally in the VM; full 24fps MP4 encoding runs exclusively on **Google Colab** via `production/manifest.json`.

---

## 2. Current Asset, Engine & Governance State

| Component | Status | Version | Key Files | Notes |
| :--- | :--- | :---: | :--- | :--- |
| **One-Shot Blueprint & Governance** | **`active` (M7 lock)** | `v4` (`DP-015`–`DP-018`) | `design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`, `STYLE_BIBLE.md`, `tokens.json`, `USER_ITERATION_HISTORY.md`, `guides/*.md`, `templates/qa_report_template.md` | Master blind-agent playbook across 6 genres, relaxed CC0 audio mandate, DP-016 auto-scaling docs, Doubtful QA gates |
| **`r6_v4` (Articulated Matte Curved R6)** | **`m6_fix_wave_1`** | `v4.2` | `engine/web/archetypes/r6_v4.js` | Elbow/wrist/knee/ankle/clavicle/hair pivots, cached 1024px canvas, glasses `0.88` roughness; M6 Fix Wave 1 polishing outfit weave & hair/glasses arms |
| **`faces_v4` (Bold Zero-Tongue 2D Faces)** | **`locked`** | `v4.2+` | `engine/web/core/faces_v4.js` | ZERO pink tongues, 12 expressions, live `lookX`/`lookY` on `shocked`/`scared`, blink pulse on `crying` |
| **JT-Animation Engine (`animator.js`)** | **`m6_fix_wave_1`** | `v2` | `engine/web/core/animator.js` | Pure `t`-driven easing, anticipation/overshoot/settle, speed-coupled walk stride, synced `rage_throw`; M6 Fix Wave 1 fixing `caught_freeze`, `think_worry`, `crouch_cry` |
| **Story FX (`story_fx.js`)** | **`implemented` (M2)** | `v2` | `engine/web/core/story_fx.js` | Textured flying clothes/duffel (`u <= 0.88` landed pile), impact dust puffs, rain/moths, `getImpactShake()` punch-only (**no bubbles!**) |
| **Procedural PBR Textures (`pbr_textures.js`)** | **`m6_fix_wave_1`** | `v1` | `engine/web/core/pbr_textures.js` | Cached singleton `map` + `bumpMap` + `roughnessMap` factories + `enableSetShadows(root)`; M6 Fix Wave 1 softening `makePlasterMat` blotches |
| **Interior Sets Kit (6 Living Sets)** | **`m6_fix_wave_1`** | `v2` | `engine/web/environments/interior_sets_kit.js` | House Interior, Office Workplace, Study Dining, Pawnshop, Mall Store, House Front Porch; `+Z` office wall, pawnshop bar/sign clearance, house roof/windows/`42-B` |
| **Detailed Night City Kit** | **`m6_fix_wave_1`** | `v2` | `engine/web/environments/detailed_city_kit.js` | Procedural sky dome/moon/stars/clouds, utility poles/wires, skyscraper beacons, passing traffic, wet puddles |
| **CC0 Audio Library (`DP-017`/`DP-018`)** | **`verified` (library ready)** | `v1` | `assets/audio/{people,sfx,ambience,music}/`, `_sources.json`, `_freesound_sources.json`, `tools/ingest_oga.py`, `tools/ingest_freesound.py` | **55 CC0 packs / 537 files (~59 MB)**: OpenGameArt (`DP-017`) + Freesound (`DP-018`, 18 `people/*` + 13 `sfx/*`). Never add unlicensed/NC audio |
| **4-Bus Stereo SFX/Foley/Ambience Mixer** | **`sound_director_active`** | `v2` | `engine/sfx_and_mix.py`, `engine/qa_audio_audit.py` | `57` procedural SFX/foley generators + `8` aliases, `7` stereo ambience beds, `10` music moods, `-14 LUFS`; **active pass wiring CC0 library first (relaxed/fitting mix, generated fallback)** |
| **Fast TTS Silence Compressor** | **`verified` (M3)** | `v2.1` | `engine/tts_edge_draft.py` | Internal pause compression + `display_text` alignment fix (`L05`/`L10`/`L11`/`L16`) |
| **Hardware Auto-Scaling Builder (`DP-016`)** | **`verified` (M8)** | `v3` | `engine/build_episode.py`, `production/manifest.json` | Auto-probes CPU/RAM/VRAM/NVENC (`--workers auto`, `--gpu auto`, `--encoder auto`); GPU EGL + NVENC when usable, SwiftShader + `libx264` fallback |
| **Strict QA Env Audit** | **`m6_fix_wave_1`** | `v2` | `engine/qa_env_audit.py` | `window.__qaInspectScene(t)`, worker error capture, `clockHandles.secondHand`/`.minuteHand`, visible-only `motionFingerprint`, `missingBumpOrRough`, full-body bbox |
| **Boss / Fantasy / Legacy Kits** | **`in_review`** | `v1` | `chronoweft_boss.js`, `fantasy_horror_kit.js`, `modular_scene_kit.js` | `@Chronoweft` presets (`solar_king`, `crimson_fiend`, `storm_titan`), Fire Sword, Monster, City Giant |
| **EP01 *POV ng Anak* Part 1 (`v4-masterpiece`)** | **`m6_r3_pending_final_signoff`** | `v4` | `stories/ep01-pov-ng-anak/pt1/episode.json`, `ep01_pt1_scene.js`, `ep01_pt1.html` | **`16` cuts, `25.08s`, `104 words`, `4.23 wps`** — undergoing Sound Director relaxed CC0 audio pass + final R3/M9 verification |
| **Static Colab Runner (`runner.ipynb`)** | **`verified` (static)** | `v3` | `colab/runner.ipynb`, `production/manifest.json` | Live-streaming logs + threaded server + `spawn` pool; `quality.workers: "auto"`; untouched zero-edit |

*(Status honesty note: M6 Reviewer 2 returned `APPROVE` on technical integrity (`-1.6 dBTP`, `LRA 4.3 LU`). Doubtful QA R2 returned `B+` / `REQUEST_CHANGES` on `S03` arm/phone clipping & minor polish. **Active wave:** M7 Replicability Lock + Sound Director relaxed CC0 audio hook-up (`DP-017`/`DP-018`) + final M9 verification — **NOT yet final `APPROVE`.**)*

---

## 3. Verified Commands & Execution Order

Run locally in the VM (no full local MP4 encoding — leave 24fps MP4 encoding to Google Colab L4 via `production/manifest.json`):

```bash
# 0. Validate governance JSON files:
python3 -m json.tool design-system/tokens.json > /dev/null && python3 -m json.tool assets/registry.json > /dev/null

# 1. Build audio + stills + contact_sheet.jpg + qa_start_mid_end_sheet.jpg + qa_env_report.json:
python3 engine/build_episode.py --episode <ep_dir> --stills-only --qa-strict

# 2. Audit environment, materials, ceilings, shadows, frustum & living motion from the generated report:
python3 engine/qa_env_audit.py --report <ep_dir>/out/final/qa_env_report.json

# 3. Audit stereo audio mix, loudness, ambience beds, cue density & display_text alignment:
python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
```

Concrete example for EP01 Part 1:
```bash
python3 engine/build_episode.py --episode stories/ep01-pov-ng-anak/pt1 --stills-only --qa-strict
python3 engine/qa_env_audit.py --report stories/ep01-pov-ng-anak/pt1/out/final/qa_env_report.json
python3 engine/qa_audio_audit.py --audio stories/ep01-pov-ng-anak/pt1/out/audio/mix_final.wav --timings stories/ep01-pov-ng-anak/pt1/out/audio/timings.json --episode stories/ep01-pov-ng-anak/pt1/episode.json
```
*(Note: standalone `engine/sfx_and_mix.py` takes `--episode <ep_dir>` as a directory, whereas `engine/qa_audio_audit.py` takes `--episode <ep_dir>/episode.json` as a file path.)*

```bash
# Sync production branch for 1-tap Google Colab L4 MP4 render (ONLY after M6 A-tier PASS):
git checkout production && git merge --ff-only main && git push origin production && git checkout main
```

---

## 4. Open Decisions & Next Steps
1. **Sound Director Pass (`DP-017`/`DP-018`) → Relaxed CC0 Audio Hook-Up:** Wire `engine/sfx_and_mix.py` to prefer curated CC0 clips from `assets/audio/` (fallback to procedural synths) with a calm, fitting, uncrowded mix for EP01 Part 1.
2. **M7/M9 Final Verification → Part 1 Re-Audit:** Complete visual/geometry/QA-check fixes and relaxed audio pass, re-run `--stills-only --qa-strict` + `qa_env_audit.py` + `qa_audio_audit.py`, and re-verify full-res `start`/`mid`/`end` frames until genuine grade **`A` / `A+`**.
3. **Repo Hygiene (Done):** Legacy `stories/ep01-pov-ng-anak/pt1/out/` has already been untracked from git (`**/out/` stays ignored per `.gitignore`).
4. **EP01 Part 2 (*"Hindi Ko Kapatid"*):** Blind fresh-agent replicability proof using [`design-system/ONE_SHOT_EPISODE_BLUEPRINT.md`](./design-system/ONE_SHOT_EPISODE_BLUEPRINT.md) after Part 1 `v4` passes and is pushed.
5. **Voice Upgrade:** Upgrade from draft Edge-TTS (`fil-PH-AngeloNeural`) to ElevenLabs (Colab Secret) or Android voice recording once `v4-masterpiece` visuals & relaxed CC0 audio are approved.
