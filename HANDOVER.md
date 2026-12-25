# Earl Studio — Live Agent Handover State

> **Purpose:** Single-page briefing so any compacted session or new AI model understands the exact current state of **Earl Studio** without re-reading chat history or hallucinating.
> **Last Updated:** `2026-12-25 10:42 UTC` (`DP-015` — M6 Fix Wave 1 addressing Doubtful QA findings prior to final Part 1 sign-off)
> **Active Branch(es):** `main` (stable) · `production` (target branch read by static Google Colab runner)
> **Baseline Commit:** `147876f` (`ep01-pov-ng-anak-pt1-v3`, rated C-tier by user → upgraded to **`v4-masterpiece`**, currently in **M6 Fix Wave 1** — **NOT yet final A-tier signed off**)
> **Local Path:** `/home/antigravity/earl-studio`
> **GitHub Remote:** `https://github.com/deszo333/earlstudio`

---

## 1. Studio Vision & Locked Masterpiece Standard
- **Genre-agnostic, modular 3D short-video studio** (family drama POV, *"In This Town..."*, **fantasy + horror**, **comedy**, `@Chronoweft` gods/bosses, city-scale titans).
- **LOCKED Masterpiece System (`DP-015`):**
  - **`r6_v4` Matte Curved R6** (`roughness >= 0.88`, `metalness: 0.0`, `LatheGeometry` head, articulated elbow/wrist/knee/ankle/hair pivots, cached 1024px face canvas)
  - **`faces_v4` (`v4.2+`)** — **ZERO pink tongues** (`#18181f` cavity + `#f8fafc` teeth), 12 expressions, staggered blinks, live `lookX`/`lookY` pupils
  - **Zero Solid Colors Mandate** — procedural PBR canvas textures (`map` + `bumpMap` + `roughnessMap`) on **all** environments/props + mandatory ceilings + enclosed `+Z` reverse-angle walls + grounded furniture/railings + `updateAmbient(t, rawU)` living motion
  - **JT-Animation** — pure `t`-driven easing, anticipation/overshoot/follow-through, speed-coupled walk stride (zero foot-slide), synced prop actions, **zero continuous camera shake** (`getImpactShake()` punch-only `<= 0.35s`), **no literal thought/memory bubbles**
  - **4-Bus Stereo Audio** (`44.1 kHz`, 2ch): VO + Dynamic Music Score (`10` moods) + `7` Cross-Faded Stereo Ambience Beds + `57` procedural SFX/foley generators (`+ 8` aliases) & surface footsteps, `-14 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9`
  - **Locked Subtitles:** `earl_bold_gold_pop` (`assets/subtitles/styles.json` untouched, `73%` safe band)
  - **Doubtful QA Gate:** Automated (`build_episode.py --stills-only --qa-strict`, `qa_env_audit.py`, `qa_audio_audit.py`) + full-res `start`/`mid`/`end` visual inspection blocking ship/Colab below grade **`A`**
- **Zero-edit Google Colab execution:** Static notebook ([`colab/runner.ipynb`](./colab/runner.ipynb)) pulls `production`, reads [`production/manifest.json`](./production/manifest.json), streams live logs, saves to Google Drive, and pushes QA files to `colab-outputs` + MP4 Release asset when `GITHUB_TOKEN` is in Colab Secrets. **Never edit `colab/runner.ipynb`.**
- **Local VM vs Colab L4 rule:** Run `--stills-only --qa-strict` + `qa_env_audit.py` + `qa_audio_audit.py` locally in the VM; full 24fps MP4 encoding runs exclusively on **Google Colab L4** via `production/manifest.json` (static zero-edit `colab/runner.ipynb`, SwiftShader CPU-WebGL deterministic rendering).

---

## 2. Current Asset, Engine & Governance State

| Component | Status | Version | Key Files | Notes |
| :--- | :--- | :---: | :--- | :--- |
| **Governance, Style Bible & Iteration History** | **`locked` (M6 doc fixes)** | `v4` (`DP-015`) | `design-system/STYLE_BIBLE.md`, `tokens.json`, `USER_ITERATION_HISTORY.md`, `guides/*.md`, `templates/qa_report_template.md` | Full C-tier→A-tier rules, exact CLI flags/order, verbatim SFX catalog (`57` + `8`), Doubtful QA blind spots added |
| **`r6_v4` (Articulated Matte Curved R6)** | **`m6_fix_wave_1`** | `v4.2` | `engine/web/archetypes/r6_v4.js` | Elbow/wrist/knee/ankle/clavicle/hair pivots, cached 1024px canvas, glasses `0.88` roughness; M6 Fix Wave 1 polishing outfit weave & hair/glasses arms |
| **`faces_v4` (Bold Zero-Tongue 2D Faces)** | **`locked`** | `v4.2+` | `engine/web/core/faces_v4.js` | ZERO pink tongues, 12 expressions, live `lookX`/`lookY` on `shocked`/`scared`, blink pulse on `crying` |
| **JT-Animation Engine (`animator.js`)** | **`m6_fix_wave_1`** | `v2` | `engine/web/core/animator.js` | Pure `t`-driven easing, anticipation/overshoot/settle, speed-coupled walk stride, synced `rage_throw`; M6 Fix Wave 1 fixing `caught_freeze`, `think_worry`, `crouch_cry` |
| **Story FX (`story_fx.js`)** | **`implemented` (M2)** | `v2` | `engine/web/core/story_fx.js` | Textured flying clothes/duffel (`u <= 0.88` landed pile), impact dust puffs, rain/moths, `getImpactShake()` punch-only (**no bubbles!**) |
| **Procedural PBR Textures (`pbr_textures.js`)** | **`m6_fix_wave_1`** | `v1` | `engine/web/core/pbr_textures.js` | Cached singleton `map` + `bumpMap` + `roughnessMap` factories + `enableSetShadows(root)`; M6 Fix Wave 1 softening `makePlasterMat` blotches |
| **Interior Sets Kit (6 Living Sets)** | **`m6_fix_wave_1`** | `v2` | `engine/web/environments/interior_sets_kit.js` | House Interior, Office Workplace, Study Dining, Pawnshop, Mall Store, House Front Porch; M6 Fix Wave 1 adding `+Z` office wall, pawnshop bar/sign clearance, house roof/windows/`42-B` |
| **Detailed Night City Kit** | **`m6_fix_wave_1`** | `v2` | `engine/web/environments/detailed_city_kit.js` | Procedural sky dome/moon/stars/clouds, utility poles/wires, skyscraper beacons, passing traffic, wet puddles; M6 Fix Wave 1 relocating/texturing manhole |
| **4-Bus Stereo SFX/Foley/Ambience Mixer** | **`verified` (M3)** | `v2` | `engine/sfx_and_mix.py`, `engine/qa_audio_audit.py` | `57` procedural SFX/foley generators + `8` aliases, `7` stereo ambience beds, `10` music moods, word-anchored stereo pan, synthetic IR reverb, `-14 LUFS` |
| **Fast TTS Silence Compressor** | **`verified` (M3)** | `v2.1` | `engine/tts_edge_draft.py` | Internal pause compression + `display_text` alignment fix (`L05`/`L10`/`L11`/`L16`) |
| **Strict QA Env Audit & Episode Builder** | **`m6_fix_wave_1`** | `v2` | `engine/qa_env_audit.py`, `engine/build_episode.py` | `window.__qaInspectScene(t)`, worker error capture, `--qa-strict`; M6 Fix Wave 1 fixing `clockHandles.secondHand`/`.minuteHand`, visible-only `motionFingerprint`, `missingBumpOrRough`, full-body bbox check |
| **Boss / Fantasy / Legacy Kits** | **`in_review`** | `v1` | `chronoweft_boss.js`, `fantasy_horror_kit.js`, `modular_scene_kit.js` | `@Chronoweft` presets (`solar_king`, `crimson_fiend`, `storm_titan`), Fire Sword, Monster, City Giant |
| **EP01 *POV ng Anak* Part 1 (`v4-masterpiece`)** | **`m6_r3_pending_final_signoff`** | `v4` | `stories/ep01-pov-ng-anak/pt1/episode.json`, `ep01_pt1_scene.js`, `ep01_pt1.html` | **`16` cuts, `25.08s`, `104 words`, `4.23 wps`, `92` cues, `-13.8 LUFS`, `-1.6 dBTP`, `LRA 4.3 LU`, `0` clips** — Part 1 R2 fixes applied (`S03`/`S05`/`S12`/hair/puddle); awaiting R3 final sign-off |
| **Static Colab Runner (`runner.ipynb`)** | **`verified` (static)** | `v3` | `colab/runner.ipynb`, `production/manifest.json` | Live-streaming logs + threaded server + `spawn` pool; SwiftShader CPU-WebGL deterministic rendering; untouched |

*(Status honesty note: M6 Reviewer 2 returned `APPROVE` (`0` integrity violations, `-1.6 dBTP`, `LRA 4.3 LU`). Doubtful QA R2 returned `B+` / `REQUEST_CHANGES` solely on `S03` arm/phone clipping (+ `S05_start` & minor polish). Surgical R3 fixes are now applied — **status is `m6_r3_pending_final_signoff` pending final R3 verification, NOT yet `APPROVE`.**)*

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
1. **M6 Fix Wave 1 → Final Part 1 Re-Audit:** Complete visual/geometry/QA-check fixes (`worker_fix_assets` + `worker_fix_docs`), re-run `--stills-only --qa-strict` + `qa_env_audit.py` + `qa_audio_audit.py`, and re-verify full-res `start`/`mid`/`end` frames until genuine grade **`A` / `A+`**.
2. **Repo Hygiene:** Untrack 31 legacy committed files under `stories/ep01-pov-ng-anak/pt1/out/` (`git rm -r --cached stories/ep01-pov-ng-anak/pt1/out/`).
3. **EP01 Part 2 (*"Hindi Ko Kapatid"*):** Blind fresh-agent replicability proof after Part 1 `v4` passes and is pushed.
4. **Voice Upgrade:** Upgrade from draft Edge-TTS (`fil-PH-AngeloNeural`) to ElevenLabs (Colab Secret) or Android voice recording once `v4-masterpiece` visuals & SFX are approved.
