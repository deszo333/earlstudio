# Earl Studio — Live Agent Handover State

> **Purpose:** Single-page briefing so any compacted session or new AI model understands the exact current state of **Earl Studio** without re-reading chat history or hallucinating.
> **Last Updated:** `2026-12-25 06:41 UTC`
> **Active Branch(es):** `main` (stable) · `production` (target branch read by static Google Colab runner)
> **Local Path:** `/home/antigravity/earl-studio`
> **Remote Push Status:** Pending remote creation — `gh repo create` returned `Resource not accessible by integration (createRepository)`. Local `main` and `production` branches are committed and ready to push to `https://github.com/deszo333/earl-studio.git` once created manually or attached to a project.

---

## 1. Studio Vision (What We Are Building)
- **Genre-agnostic, modular 3D short-video studio** (drama POV, *"In This Town..."*, **fantasy + horror**, **comedy**, city-scale titans — anything!).
- **LOCKED Visual System:** **`r6_v4`** — Soft **matte** (`roughness: 0.90–0.94`, `metalness: 0.0`) classic Roblox **rounded-cylinder head (`LatheGeometry`)** + **BIG, bold, high-contrast live-animated 2D faces** (`1.88 rad` curved arc) + **wrapped clothing textures**.
- **Phone-steered supervision:** Fast lightweight PNG sheets (`turntable`, `expressions`, `street_scene`, `v5_showcase`).
- **Zero-edit Google Colab execution:** One static notebook ([`colab/runner.ipynb`](./colab/runner.ipynb)) pulls `production`, reads [`production/manifest.json`](./production/manifest.json), executes the queued job, and saves outputs directly to Google Drive.

## 2. Current Asset & System State (Matches `assets/registry.json`)

| Component | Status | Version | Key Files | Waiting On |
| :--- | :--- | :---: | :--- | :--- |
| **`r6_v4` (Matte + Bold `@PetersGang` R6)** | **`locked`** | `v4` | `engine/web/archetypes/r6_v4.js` | Approved `2026-12-25` |
| **Archetype: `human` & `baby`** | **`locked`** | `v4` | `engine/web/archetypes/r6_v4.js` | Approved `2026-12-25` |
| **Bold Matte Animated 2D Faces (1024px)** | **`locked`** | `v4` | `engine/web/core/faces_v4.js` | Approved `2026-12-25` |
| **`detailed_city_kit` (Street + Skyline)** | `in_review` | `v1` | `engine/web/environments/detailed_city_kit.js` | Human review |
| **`fantasy_horror_kit` (Fire Sword, Monster, Giant)** | `in_review` | `v1` | `engine/web/props/fantasy_horror_kit.js` | Human review |
| **Static Colab Runner + Manifest** | `draft` (ready) | `v1` | `colab/runner.ipynb`, `production/manifest.json` | Needs `deszo333/earl-studio` created on GitHub |
| **Static Colab Runner + Manifest** | `draft` (ready) | `v1` | `colab/runner.ipynb`, `production/manifest.json` | Needs `deszo333/earl-studio` created on GitHub |
| **Environments / Props / Vehicles** | `draft` | `v0` | `assets/environments/`, `assets/props/`, `assets/vehicles/` | Start after style + archetypes are locked |
| **Voice (Non-Monotone) & Subtitles** | `draft` | `v0` | `voice/providers/`, `assets/subtitles/` | Test ElevenLabs vs own Android voice recording |

## 3. Verified Commands
```bash
# Re-render all 4 HITL preview sheets (~18 seconds, 0 console errors):
python3 engine/render_previews.py

# Check live repo history:
git log -n 5 --oneline

# Push once github.com/deszo333/earl-studio exists:
git remote add origin https://github.com/deszo333/earl-studio.git
git push -u origin main production
```

## 4. Open Questions Waiting on the Human
1. **Pick Visual Style:** **Style A (`beveled_r6`)**, **Style B (`chunky_toy`)**, or a **blend** (e.g., Style A proportions + Style B smooth gloss)?
2. **Feedback on `human` & `baby` turntables:** Proportions, hair tufts, outfit decals, ears, or shoes to tweak before locking?
3. **Feedback on Expressions (`1–8`):** Any face (`neutral`, `happy`, `sad`, `crying`, `guilty`, `angry`, `shocked`, `scared`) to redraw?
4. **GitHub Remote:** Create `deszo333/earl-studio` (private) on GitHub (or connect this chat to a project) so I can push `main` + `production` for Colab.
5. **Previous V1 Prototype Location:** The earlier `sa-barangay-na-ito` POC (including the rendered `30.42s` monotone Edge-TTS pilot MP4) remains separate at `/home/antigravity/sa-barangay-na-ito` for reference only.

## 5. Immediate Next Steps Once Human Replies
1. Apply any requested tweaks to `design-system/tokens.json`, `rig_builder.js`, or `faces.js` and re-run `python3 engine/render_previews.py`.
2. Flip approved items to `"status": "locked"` in `assets/registry.json`.
3. Build **Phase 4** (modular 4-wall interior `room_shell` + child-height POV camera) or **Phase 6** (expressive voice comparison: ElevenLabs vs own phone voice).
4. Append a new `DP-XXX` entry to [`DECISIONS.md`](./DECISIONS.md) and update this file.
