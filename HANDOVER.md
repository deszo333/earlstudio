# Earl Studio — Live Agent Handover State

> **Purpose:** Single-page briefing so any compacted session or new AI model understands the exact current state of **Earl Studio** without re-reading chat history or hallucinating.
> **Last Updated:** `2026-12-25 06:14 UTC`
> **Active Branch(es):** `main` (stable) · `production` (target branch read by static Google Colab runner)
> **Local Path:** `/home/antigravity/earl-studio`
> **Remote Push Status:** Pending remote creation — `gh repo create` returned `Resource not accessible by integration (createRepository)`. Local `main` and `production` branches are committed and ready to push to `https://github.com/deszo333/earl-studio.git` once created manually or attached to a project.

---

## 1. Studio Vision (What We Are Building)
- **Genre-agnostic, modular 3D short-video studio** (NOT limited to one barangay premise). Supports **child-POV family drama**, **"In This Town..."** surreal rules, **Pinoy horror**, **comedy**, etc.
- **Selected Direction:** **Style A-Anime (`beveled_r6_anime`)** — Beveled Roblox R6 silhouette + crisp 3-step cel/toon shading + inverted-hull ink outlines + **live animated 2D anime-feature faces** (`blink`, `talk`, `eyeX`/`eyeY`, `tremble`, falling tears, anger vein, sweat drop, gloom lines).
- **Phone-steered supervision:** User works primarily from Android. All reviews happen via fast lightweight PNG sheets (`turntable`, `expressions`, `motion_strip`, `room_preview`, `shot_sheet`).
- **Zero-edit Google Colab execution:** One static notebook ([`colab/runner.ipynb`](./colab/runner.ipynb)) pulls `production`, reads [`production/manifest.json`](./production/manifest.json), executes the queued job, and saves outputs directly to Google Drive.
- **Universal Style System:** Every future asset (houses, rooms, props, **cars**, VFX, subtitles) inherits [`design-system/tokens.json`](./design-system/tokens.json) and [`design-system/STYLE_BIBLE.md`](./design-system/STYLE_BIBLE.md).

## 2. Current Asset & System State (Matches `assets/registry.json`)

| Component | Status | Version | Key Files | Waiting On |
| :--- | :--- | :---: | :--- | :--- |
| **Style A-Anime (`beveled_r6_anime`)** | `in_review` | `v2` | `engine/web/archetypes/rig_builder.js`, `engine/web/core/faces.js` | Human approval of toon/outline/face vibe or tweaks |
| **Style B (`chunky_toy`)** | `rejected_by_user` | `v1` | `design-system/tokens.json` | Kept archived for reference only |
| **Archetype: `human` (Adult)** | `in_review` | `v2` | `assets/archetypes/human/previews/anime_*.png` | Human review of `anime_turntable_v2.png` or `LOCK` |
| **Archetype: `baby` (Toddler/Child)** | `in_review` | `v2` | `assets/archetypes/baby/previews/anime_*.png` | Human review of `anime_turntable_v2.png` or `LOCK` |
| **Animated Anime 2D Faces (1024px, 8 expr.)** | `in_review` | `v2` | `engine/web/core/faces.js`, `assets/faces/previews/anime_expressions_v2.png` | Human review of motion strip + expressions 1–8 or `LOCK` |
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
