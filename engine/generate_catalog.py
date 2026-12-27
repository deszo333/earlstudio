#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode) — Deterministic Auto-Catalog Generator (Engine v4)

Scans the live codebase (themes, props_25d_kit, env/camera/spatial core, cutout_people_v2_ph,
character presets, staging recipes, verified CC0 cue_map) and deterministically writes:
  1. modes/2.5d/assets/catalog.json      (full machine-readable index)
  2. modes/2.5d/RESOURCE_CATALOG.md      (compact tiered <=180-line Turn-1 agent index)

Usage:
  python engine/generate_catalog.py            # write both catalog files
  python engine/generate_catalog.py --check    # fail (exit 1) if either file is stale
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODE_DIR = ROOT / "modes" / "2.5d"
THEMES_DIR = MODE_DIR / "themes"
CORE_DIR = MODE_DIR / "engine" / "web" / "core"
CHARS_JSON = MODE_DIR / "assets" / "characters" / "characters.json"
RECIPES_JSON = MODE_DIR / "library" / "staging_recipes.json"
CUE_MAP_JSON = ROOT / "assets" / "audio" / "cue_map.json"

OUT_CATALOG_JSON = MODE_DIR / "assets" / "catalog.json"
OUT_RESOURCE_MD = MODE_DIR / "RESOURCE_CATALOG.md"

EXPORT_FN_RE = re.compile(r"^export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(", re.M)
EXPORT_CONST_RE = re.compile(r"^export\s+const\s+([A-Za-z0-9_]+)\s*=", re.M)
REEXPORT_BLOCK_RE = re.compile(r"^export\s*\{([^}]+)\}", re.M)


def _extract_js_exports(js_path: Path) -> list[dict[str, str]]:
    if not js_path.exists():
        return []
    text = js_path.read_text(encoding="utf-8")
    lines = text.splitlines()
    found: dict[str, dict[str, str]] = {}

    for m in EXPORT_FN_RE.finditer(text):
        name = m.group(1)
        start_line = text.count("\n", 0, m.start())
        # Extract concise parameter preview (handles both single-line and multiline destructured params!)
        paren_start = m.end() - 1
        depth = 0
        paren_end = paren_start
        for pos in range(paren_start, min(len(text), paren_start + 500)):
            ch = text[pos]
            if ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth == 0:
                    paren_end = pos
                    break
        sig = re.sub(r"\s+", " ", text[paren_start + 1 : paren_end].strip())
        if len(sig) > 64:
            sig = sig[:61] + "..."
        doc = ""
        for back in range(1, min(10, start_line + 1)):
            prev = lines[start_line - back].strip()
            if prev.startswith("/**"):
                break
            if prev.startswith("*") and not prev.startswith("*/") and not prev.startswith("* @"):
                cand = prev.lstrip("* ").strip()
                if cand and not cand.startswith("Harvested") and not cand.startswith("RATIONALE"):
                    doc = cand
        found[name] = {"name": name, "kind": "function", "params": sig, "doc": doc}

    for mc in EXPORT_CONST_RE.finditer(text):
        name = mc.group(1)
        found.setdefault(name, {"name": name, "kind": "const", "params": "", "doc": ""})

    for m in REEXPORT_BLOCK_RE.finditer(text):
        for raw in m.group(1).split(","):
            tok = raw.strip().split(" as ")[-1].strip()
            if tok and re.match(r"^[A-Za-z0-9_]+$", tok):
                found.setdefault(tok, {"name": tok, "kind": "re-export", "params": "", "doc": ""})

    return [found[k] for k in sorted(found.keys())]


def _parse_hair_catalog(cutout_js: Path) -> dict[str, dict[str, str]]:
    text = cutout_js.read_text(encoding="utf-8")
    m = re.search(r"export const PH_HAIR_CATALOG\s*=\s*\{(.*?)\n\};", text, re.S)
    if not m:
        return {}
    block = m.group(1)
    catalog: dict[str, dict[str, str]] = {}
    for hm in re.finditer(r"([a-z0-9_]+)\s*:\s*\{\s*gender:\s*'([^']+)'\s*,\s*desc:\s*'([^']+)'", block):
        catalog[hm.group(1)] = {"gender": hm.group(2), "desc": hm.group(3)}
    return dict(sorted(catalog.items()))


def _parse_sky_presets(env_js: Path) -> list[str]:
    text = env_js.read_text(encoding="utf-8")
    m = re.search(r"export const SKY_PRESETS\s*=\s*\{(.*?)\n\};", text, re.S)
    if not m:
        return []
    return sorted(re.findall(r"^\s{2}([a-z0-9_]+)\s*:\s*\{", m.group(1), re.M))


def _parse_cutout_enums(cutout_js: Path) -> dict[str, list[str]]:
    text = cutout_js.read_text(encoding="utf-8")
    outfits = sorted(set(re.findall(r"outfit\s*===\s*'([a-z0-9_]+)'", text)))
    poses = sorted(set(["idle", "hold_face"] + re.findall(r"pName\s*===\s*'([a-z0-9_]+)'", text)))
    hands = sorted(set(["relaxed"] + re.findall(r"shape\s*===\s*'([a-z0-9_]+)'", text)))
    return {"outfits": outfits, "poses": poses, "hand_shapes": hands}


def build_catalog_data(root: Path = ROOT) -> dict:
    mode_dir = root / "modes" / "2.5d"
    themes_dir = mode_dir / "themes"
    core_dir = mode_dir / "engine" / "web" / "core"
    chars_json = mode_dir / "assets" / "characters" / "characters.json"
    recipes_json = mode_dir / "library" / "staging_recipes.json"
    cue_map_json = root / "assets" / "audio" / "cue_map.json"

    # 1. Themes
    themes: dict[str, dict] = {}
    if themes_dir.exists():
        for tdir in sorted(d for d in themes_dir.iterdir() if d.is_dir() and not d.name.startswith("_") and not d.name.startswith(".")):
            manifest = json.loads((tdir / "theme.json").read_text(encoding="utf-8")) if (tdir / "theme.json").exists() else {}
            amap = json.loads((tdir / "audio_map.json").read_text(encoding="utf-8")) if (tdir / "audio_map.json").exists() else {}
            themes[tdir.name] = {
                "id": tdir.name,
                "label": manifest.get("label", tdir.name),
                "style_environment": manifest.get("style_environment", ""),
                "lighting_default": manifest.get("lighting_default", ""),
                "supported_lighting_presets": manifest.get("supported_lighting_presets", []),
                "tags": manifest.get("tags", []),
                "usage_md": f"modes/2.5d/themes/{tdir.name}/USAGE.md",
                "exports": {
                    "textures": [e["name"] for e in _extract_js_exports(tdir / "textures.js")],
                    "architecture": [e["name"] for e in _extract_js_exports(tdir / "architecture.js")],
                    "props": [e["name"] for e in _extract_js_exports(tdir / "props.js")],
                },
                "audio_cues": {
                    sec: sorted(amap.get(sec, {}).keys())
                    for sec in ("music", "ambience", "sfx")
                },
            }

    # 2. Core modules & cross-theme props
    core_files = [
        "props_25d_kit.js",
        "env_25d_helpers.js",
        "spatial_guard_25d.js",
        "camera_25d.js",
        "cutout_people_locked.js",
        "cutout_people_v2_ph.js",
        "lighting_engine_25d.js",
        "illustration_renderer_25d.js",
        "scene_state_ledger_25d.js",
        "captions_25d.js",
        "runtime_25d.js",
    ]
    core_modules: dict[str, dict] = {}
    for fname in core_files:
        fpath = core_dir / fname
        core_modules[fname] = {
            "path": f"modes/2.5d/engine/web/core/{fname}",
            "exports": _extract_js_exports(fpath),
        }

    # 3. Cutout people enums + Character Presets
    cutout_js = core_dir / "cutout_people_v2_ph.js"
    hair_catalog = _parse_hair_catalog(cutout_js)
    enums = _parse_cutout_enums(cutout_js)
    sky_presets = _parse_sky_presets(core_dir / "env_25d_helpers.js")

    char_data = json.loads(chars_json.read_text(encoding="utf-8")) if chars_json.exists() else {"presets": {}}
    presets_summary: dict[str, dict] = {}
    for pid in sorted(char_data.get("presets", {}).keys()):
        p = char_data["presets"][pid]
        cfg = p.get("config", {})
        presets_summary[pid] = {
            "id": pid,
            "label": p.get("label", pid),
            "tags": p.get("tags", []),
            "gender": cfg.get("gender", ""),
            "ageGroup": cfg.get("ageGroup", ""),
            "hairStyle": cfg.get("hairStyle", ""),
            "outfit": cfg.get("outfit", ""),
            "height": cfg.get("height", 2.8),
        }

    # 4. Staging Recipes
    recipe_data = json.loads(recipes_json.read_text(encoding="utf-8")) if recipes_json.exists() else {"recipes": {}}
    recipes_summary: dict[str, dict] = {}
    for rid in sorted(recipe_data.get("recipes", {}).keys()):
        r = recipe_data["recipes"][rid]
        recipes_summary[rid] = {
            "id": rid,
            "label": r.get("label", rid),
            "proven_in": r.get("proven_in", ""),
            "theme": r.get("theme", ""),
            "lighting": r.get("lighting", ""),
            "tags": r.get("tags", []),
        }

    # 5. Verified CC0 Audio Cue Map
    cue_map = json.loads(cue_map_json.read_text(encoding="utf-8")) if cue_map_json.exists() else {}
    audio_summary = {
        sec: sorted(cue_map.get(sec, {}).keys())
        for sec in ("music", "ambience", "sfx")
    }

    return {
        "schema_version": "4.0.0",
        "mode": "2.5d",
        "style_locks": {
            "people": "H1_p1p4_bold",
            "environment": "E3_cinematic_mood_25d",
            "subtitles": "earl_bold_gold_pop",
        },
        "counts": {
            "themes": len(themes),
            "cross_theme_props": len(core_modules["props_25d_kit.js"]["exports"]),
            "character_presets": len(presets_summary),
            "hairstyles": len(hair_catalog),
            "outfits": len(enums["outfits"]),
            "poses": len(enums["poses"]),
            "hand_shapes": len(enums["hand_shapes"]),
            "lighting_presets": len(sky_presets),
            "staging_recipes": len(recipes_summary),
            "audio_music": len(audio_summary["music"]),
            "audio_ambience": len(audio_summary["ambience"]),
            "audio_sfx": len(audio_summary["sfx"]),
        },
        "themes": themes,
        "core_modules": core_modules,
        "lighting_presets": sky_presets,
        "characters": {
            "usage_md": "modes/2.5d/assets/characters/USAGE.md",
            "presets": presets_summary,
            "hair_catalog": hair_catalog,
            "outfits": enums["outfits"],
            "poses": enums["poses"],
            "hand_shapes": enums["hand_shapes"],
        },
        "staging_recipes": {
            "usage_md": "modes/2.5d/library/USAGE.md",
            "recipes": recipes_summary,
        },
        "audio_cc0": audio_summary,
    }


def render_resource_catalog_md(cat: dict) -> str:
    c = cat["counts"]
    lines: list[str] = [
        "# Earl Studio 2.5D — Master Resource Catalog (Auto-Generated)",
        "",
        "> **DO NOT EDIT BY HAND.** Regenerate after adding/promoting any asset via `python engine/generate_catalog.py`.",
        "> **Context-Window Safe Tiered Index:** Scan this compact map first, then open only the `USAGE.md` you need — or query via `python engine/query_catalog.py --kind <prop|theme|character|recipe|pose|audio> --search <term>`.",
        f"> **Style Locks:** People `{cat['style_locks']['people']}` × Environment `{cat['style_locks']['environment']}` × Subtitles `{cat['style_locks']['subtitles']}`.",
        "",
        f"**Inventory:** `{c['themes']}` Themes · `{c['cross_theme_props']}` Cross-Theme Props · `{c['character_presets']}` Character Presets · `{c['hairstyles']}` Hairstyles · `{c['outfits']}` Outfits · `{c['poses']}` Poses · `{c['hand_shapes']}` Hand Shapes · `{c['lighting_presets']}` Lighting Presets · `{c['staging_recipes']}` Staging Recipes · `{c['audio_music']}/{c['audio_ambience']}/{c['audio_sfx']}` CC0 Music/Amb/SFX.",
        "",
        "## 1. Reusable Theme Packs (`modes/2.5d/themes/`)",
        "Load via `import { loadThemePack } from '../../../themes/_schema/theme_loader.js';` | Scaffold new: `python engine/scaffold_asset.py theme --id <id> --label \"<Label>\"`",
        "",
        "| Theme ID | Label | Default Lighting | Architecture & Props Exports | Usage Guide |",
        "| :--- | :--- | :--- | :--- | :--- |",
    ]
    for tid, t in cat["themes"].items():
        ex = ", ".join(t["exports"]["architecture"] + t["exports"]["props"][:3])
        lines.append(f"| `{tid}` | {t['label']} | `{t['lighting_default']}` | `{ex}` | [`USAGE.md`](./themes/{tid}/USAGE.md) |")

    lines += [
        "",
        "## 2. Cross-Theme Props Kit (`modes/2.5d/engine/web/core/props_25d_kit.js`)",
        "Full parameters & copy-paste snippets: [`PROPS_USAGE.md`](./engine/web/core/PROPS_USAGE.md)",
        "",
        ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["props_25d_kit.js"]["exports"]),
        "",
        "## 3. Character Presets & Cutout Rig (`modes/2.5d/assets/characters/`)",
        "Load via `buildCharacterPreset(id, overrides)` | Full table & copy-paste: [`characters/USAGE.md`](./assets/characters/USAGE.md) | Scaffold new: `python engine/scaffold_asset.py character ...`",
        "",
        "| Preset ID | Gender / Age | Hair | Outfit | Label |",
        "| :--- | :--- | :--- | :--- | :--- |",
    ]
    for pid, p in cat["characters"]["presets"].items():
        lines.append(f"| `{pid}` | {p['gender']} / {p['ageGroup']} | `{p['hairStyle']}` | `{p['outfit']}` | {p['label']} |")

    female_h = [k for k, v in cat["characters"]["hair_catalog"].items() if v["gender"] == "female"]
    male_h = [k for k, v in cat["characters"]["hair_catalog"].items() if v["gender"] == "male"]
    unisex_h = [k for k, v in cat["characters"]["hair_catalog"].items() if v["gender"] == "unisex"]
    lines += [
        "",
        f"- **Hairstyles (`{c['hairstyles']}`):** Female: {', '.join(f'`{x}`' for x in female_h)} | Male: {', '.join(f'`{x}`' for x in male_h)} | Unisex: {', '.join(f'`{x}`' for x in unisex_h)}",
        f"- **Outfits (`{c['outfits']}`):** {', '.join(f'`{x}`' for x in cat['characters']['outfits'])}",
        f"- **Poses (`{c['poses']}`):** {', '.join(f'`{x}`' for x in cat['characters']['poses'])}",
        f"- **Hand Shapes (`{c['hand_shapes']}`):** {', '.join(f'`{x}`' for x in cat['characters']['hand_shapes'])}",
        "",
        "## 4. Proven Staging & Cinematography Recipes (`modes/2.5d/library/staging_recipes.json`)",
        "Full camera coords & actor lanes: [`library/USAGE.md`](./library/USAGE.md)",
        "",
        "| Recipe ID | Theme / Lighting | Proven In | Summary |",
        "| :--- | :--- | :--- | :--- |",
    ]
    for rid, r in cat["staging_recipes"]["recipes"].items():
        lines.append(f"| `{rid}` | `{r['theme']}` / `{r['lighting']}` | `{r['proven_in']}` | {r['label']} |")

    env_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["env_25d_helpers.js"]["exports"])
    cam_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["camera_25d.js"]["exports"])
    lit_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["lighting_engine_25d.js"]["exports"])
    ill_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["illustration_renderer_25d.js"]["exports"])
    led_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["scene_state_ledger_25d.js"]["exports"])
    cap_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["captions_25d.js"]["exports"])
    run_ex = ", ".join(f"`{e['name']}`" for e in cat["core_modules"]["runtime_25d.js"]["exports"])
    lines += [
        "",
        "## 5. Core Engine APIs & Lighting (`modes/2.5d/engine/web/core/`)",
        f"- **Shared Stage & Runtime (`stage_25d.html?scene=<mod>`):** `runtime_25d.js` → {run_ex}",
        f"- **Lighting Presets (`SKY_PRESETS`):** {', '.join(f'`{x}`' for x in cat['lighting_presets'])}",
        f"- **`env_25d_helpers.js`:** {env_ex}",
        f"- **`lighting_engine_25d.js` (v5):** {lit_ex}",
        f"- **`illustration_renderer_25d.js` (v5):** {ill_ex}",
        f"- **`scene_state_ledger_25d.js` (v5):** {led_ex}",
        f"- **`captions_25d.js` (v5):** {cap_ex}",
        f"- **`spatial_guard_25d.js`:** `createSpatialGuard25D()` → `registerSolid`, `registerWalkableSurface`, `registerDoor`, `snapActorToSupport`, `snapPropToSupport`, `applyDoorwayExit`, `attachToActorHand`, `attachToActorTwoHands`, `placeOnTop`, `resolveActorCollisions`, `auditScene`",
        f"- **`camera_25d.js`:** {cam_ex}",
        "",
        "## 6. Verified CC0 Audio Library (`assets/audio/cue_map.json`)",
        "- **Beat-Indexed Library (`1,397` Kaino CC0 + OGA + Freesound):** [`SFX_BEATS_INDEX.md`](../../assets/audio/SFX_BEATS_INDEX.md) · [`SFX_RESEARCH_INDEX.md`](../../assets/audio/SFX_RESEARCH_INDEX.md) · CLI: `python engine/query_catalog.py --kind audio --search <beat>`",
        f"- **Music (`{c['audio_music']}`):** {', '.join(f'`{x}`' for x in cat['audio_cc0']['music'])}",
        f"- **Ambience (`{c['audio_ambience']}`):** {', '.join(f'`{x}`' for x in cat['audio_cc0']['ambience'])}",
        f"- **SFX (`{c['audio_sfx']}`):** {', '.join(f'`{x}`' for x in cat['audio_cc0']['sfx'])}",
        "",
        "## 7. Asset Reuse, Promotion & Validation Commands",
        "```bash",
        "python engine/query_catalog.py --kind prop --search window",
        "python engine/scaffold_asset.py theme --id school_corridor --label \"PH Campus Corridor\"",
        "python engine/generate_catalog.py && python engine/validate_library.py",
        "python engine/validate_library.py --audit-episode modes/2.5d/stories/<ep_slug>",
        "```",
        "",
    ]
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Earl Studio 2.5D Resource Catalog")
    parser.add_argument("--check", action="store_true", help="Check freshness without writing (exit 1 if stale)")
    args = parser.parse_args()

    cat = build_catalog_data(ROOT)
    new_json = json.dumps(cat, indent=2, ensure_ascii=False) + "\n"
    new_md = render_resource_catalog_md(cat)

    if args.check:
        stale = []
        cur_json = OUT_CATALOG_JSON.read_text(encoding="utf-8").replace("\r\n", "\n") if OUT_CATALOG_JSON.exists() else ""
        cur_md = OUT_RESOURCE_MD.read_text(encoding="utf-8").replace("\r\n", "\n") if OUT_RESOURCE_MD.exists() else ""
        if cur_json != new_json:
            stale.append(str(OUT_CATALOG_JSON.relative_to(ROOT)))
        if cur_md != new_md:
            stale.append(str(OUT_RESOURCE_MD.relative_to(ROOT)))
        if stale:
            print(f"FAIL: CATALOG_STALE — regenerate with `python engine/generate_catalog.py`: {', '.join(stale)}")
            return 1
        print("PASS: catalog.json and RESOURCE_CATALOG.md are fresh and in sync.")
        return 0

    OUT_CATALOG_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_CATALOG_JSON.write_text(new_json, encoding="utf-8", newline="\n")
    OUT_RESOURCE_MD.write_text(new_md, encoding="utf-8", newline="\n")
    line_count = len(new_md.splitlines())
    print(f"Generated {OUT_CATALOG_JSON.relative_to(ROOT)} and {OUT_RESOURCE_MD.relative_to(ROOT)} ({line_count} lines).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
