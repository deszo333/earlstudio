# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-27` (`DP25-010` / `DP-044` — **2.5D Engine v4** Self-Growing Studio Library, Auto-Catalog & Asset Promotion Pipeline)
> **Current Gate:** **`2.5D ENGINE v4 VERIFIED & ACTIVE — AUTO-CATALOG + VALIDATE_LIBRARY + 14 CHAR PRESETS + 18 PROPS + 6 STAGING RECIPES + 2 THEME PACKS`**
> **Turn-1 Resource Map:** **[`modes/2.5d/RESOURCE_CATALOG.md`](./RESOURCE_CATALOG.md)** (`catalog.json` + `engine/query_catalog.py`)
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People + `drawLocked25DPortrait`) + **`E3_cinematic_mood_25d`** (Environment)
> **Live Failure Ledger Count:** **`10`** (`FAILURE_LEDGER.md` — `F-001`–`F-010`)

## Reusable 2.5D Engine v4 Core Modules & Self-Growing Library
| Module / Tool | Purpose |
| :--- | :--- |
| `RESOURCE_CATALOG.md` + `assets/catalog.json` | Auto-generated compact Turn-1 index (`76 lines`) + machine-readable JSON catalog (`engine/generate_catalog.py`, `engine/query_catalog.py`) |
| `assets/characters/{characters.json, character_presets.js, USAGE.md}` | `14` verified, gender-validated `H1_p1p4_bold` PH archetypes (`buildCharacterPreset(id, overrides)`) + `12` hairstyles, `13` outfits, `31` poses, `7` hand shapes |
| `library/{staging_recipes.json, USAGE.md}` + `STUDIO_METRICS.json` | `6` Grade-A frustum-safe camera/blocking/audio recipes harvested from EP02 + compounding self-learning studio telemetry & auto-escalation rules |
| `themes/{_schema, _template, ph_suburban_home, ph_barrio_dusk}` | DRY parametric Theme Pack system with per-theme `USAGE.md` guides, `_template/` starter skeleton, and `engine/scaffold_asset.py` CLI |
| `engine/validate_library.py` & `engine/validate_themes.py` | Enforces `USAGE.md`, ES import/export resolution, `PH_HAIR_CATALOG` gender match, `characters.json`↔JS sync, CC0 audio disk checks, `CATALOG_STALE`, and `--audit-episode` trapped-builder checks |
| `core/{cutout_people_*, spatial_guard_25d, env_25d_helpers, props_25d_kit, camera_25d}.js` | `18` cross-theme props (`PROPS_USAGE.md`), walkable elevation snapping, aperture-clipped doorway exits, directional 3/4 walks, E3 dusk sky-bounce, end-card scrim, luminance telemetry |

## Active 2.5D Episodes & Suites
| Episode / Part | Status | Duration / Shots | Verification |
| :--- | :---: | :---: | :--- |
| `ep01-my-twin` | `rendered_limit_test` | `292.5s` / 82 shots | Limit test rendered on Colab (`228.94 MB`); lessons captured in `F-001`–`F-005` |
| `ep02-mang-brian/pt1` | **`upgraded_v2_pass`** | `44.196s` / 14 shots (5 sets) | **PASS** `qa_env_audit` (`14/14, errors=0, warnings=0, solidGuardActive=true`), regression re-verified on v3 |
| `ep02-mang-brian/pt2` | **`upgraded_v3_pass`** | `76.816s` / 22 shots (5 sets) | **PASS** `qa_env_audit` (`22/22, 0 err, 0 warn`), `F-010` + `QA-PT2-002/003/004` fixed on `ph_suburban_home` + before/after visual verification |
| `stress-test-25d` | **`regression_v3_pass`** | `28.5s` / 9 shots (7 sets) | **PASS** `qa_env_audit` (`9/9, errors=0, warnings=0`), both Theme Packs + elevation + doorway exit + 8/8 adversarial negative gates verified |

## Next Step
- Re-render upgraded **EP02 Part 2** via `colab/runner.ipynb` (`production/manifest.json` -> `ep02-mang-brian-pt2-25d-v1`) to see the v3 Theme Pack + flush porch + doorway exit upgrades in 24fps MP4.
- Build **Part 3: Maling Anak** directly on the **v3 Theme Pack** system (`ph_suburban_home` / `ph_barrio_dusk`) once voiceover MP3 arrives!
