# Earl Studio — Live Agent Handover State

> **Purpose:** Single-page briefing so any compacted session or new AI model understands the exact current state of **Earl Studio** without re-reading chat history or hallucinating.
> **Last Updated:** `2026-12-25 08:48 UTC`
> **Active Branch(es):** `main` (stable) · `production` (target branch read by static Google Colab runner)
> **Local Path:** `/home/antigravity/earl-studio`
> **GitHub Remote:** `https://github.com/deszo333/earlstudio` (`main` + `production` pushed)

---

## 1. Studio Vision (What We Are Building)
- **Genre-agnostic, modular 3D short-video studio** (drama POV, *"In This Town..."*, **fantasy + horror**, **comedy**, `@Chronoweft` gods/bosses, city-scale titans — anything!).
- **LOCKED Visual System:** **`r6_v4`** (matte curved Roblox R6 with full articulated joints + custom cast outfits/hair + bold animated 2D faces) + **`@Chronoweft` Boss/Monster Guide** + **`earl_bold_gold_pop` Subtitles** + **2026 Retention Pacing Guide**.
- **Zero-edit Google Colab execution + Push-Back:** Static notebook ([`colab/runner.ipynb`](./colab/runner.ipynb)) pulls `production`, reads [`production/manifest.json`](./production/manifest.json), streams live logs, saves outputs to Google Drive, and (if `GITHUB_TOKEN` is in Colab Secrets) pushes QA files to branch `colab-outputs` + attaches the `.mp4` as a GitHub Release (`run-<job_id>`).

## 2. Current Asset & System State

| Component | Status | Version | Key Files | Notes |
| :--- | :--- | :---: | :--- | :--- |
| **`r6_v4` + `faces_v4` (Articulated + Outfits)** | **`locked`** | `v4.1` | `engine/web/archetypes/r6_v4.js`, `faces_v4.js` | Articulated hip/waist/shoulder/neck pivots + hand prop sockets + 7 outfits + 7 hairstyles |
| **Procedural Acting Engine (`animator.js`)** | **`ready`** | `v1` | `engine/web/core/animator.js` | 15 live acting presets (`walk`, `sneak_peek`, `flirt_affair`, `work_type`, `study_write`, `rage_throw`, `crouch_cry`, etc.) |
| **Story FX (`story_fx.js`)** | **`ready`** | `v1` | `engine/web/core/story_fx.js` | 3D spring-pop Memory Bubbles, mid-air flying clothes arcs, handheld shake |
| **Detailed Interior Sets Kit** | **`ready`** | `v1` | `engine/web/environments/interior_sets_kit.js` | 6 full-blown sets: House Interior, Office Workplace, Study Dining, Pawnshop, Mall Store, House Front Porch |
| **Fast TTS Silence Compressor** | **`ready`** | `v2` | `engine/tts_edge_draft.py` | Compresses internal pauses `> 0.085s` → `0.045s` + remaps WordBoundary timestamps |
| **EP01 *POV ng Anak* Part 1 (`v2`)** | **`queued_for_colab`** | `v2` | `stories/ep01-pov-ng-anak/pt1/episode.json` | **16 rapid-fire cuts**, `26.25s`, `4.3 wps`, `0 errors` — ready for 1-tap Colab L4 |
| **Static Colab Runner (`runner.ipynb`)** | **`verified`** | `v3` | `colab/runner.ipynb`, `production/manifest.json` | Verified working on Colab L4; live-streaming logs + threaded server + `spawn` pool |

## 3. Verified Commands
```bash
# Fast audio + 16-panel QA contact sheet (~20s in VM):
python3 engine/build_episode.py stories/ep01-pov-ng-anak/pt1 --stills-only

# Sync production branch for 1-tap Colab run:
git checkout production && git merge --ff-only main && git push origin production && git checkout main
```

## 4. Open Decisions
1. **Workflow Direction:** User asked whether to stick with **Android + Cloud/Colab Three.js (Earl Studio)** OR move to **PC with Roblox Studio MCP + ForgeMCP** (from uploaded `roblox-story-shorts.zip`) — or combine the best of both (hybrid).
2. **Voice Upgrade:** Upgrade from draft Edge-TTS (`fil-PH-AngeloNeural`) to ElevenLabs / Kokoro / own Android voice memo once EP01 v2 visual pacing is approved.
3. **EP01 Part 2 (*"Hindi Ko Kapatid"*):** Next episode after Part 1 v2 review.
