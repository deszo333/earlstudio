#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode) — Unified Reusable Library, Theme Pack & Promotion Gate Validator (Engine v4)

Enforces studio-wide library integrity:
  1. Theme Packs (modes/2.5d/themes/<id>/):
     - Required files: theme.json, textures.js, architecture.js, props.js, audio_map.json, non-empty USAGE.md
     - Locked style_environment === 'E3_cinematic_mood_25d' & fenceMaxHeight <= 1.40m
     - Verified CC0 audio_map.json cues exist in assets/audio/cue_map.json AND on disk
     - JS syntax (`node --check`) AND relative ES `import` file + named-export resolution!
  2. Character Preset Library (modes/2.5d/assets/characters/):
     - Non-empty USAGE.md + JS syntax check
     - Every preset passes PH_HAIR_CATALOG gender validation (prevents F-007!)
     - characters.json preset keys stay 100% synced with character_presets.js CHARACTER_PRESETS
  3. Staging Recipes (modes/2.5d/library/staging_recipes.json):
     - Valid lighting presets & verified CC0 audio cues
  4. Core Reusable Modules (props_25d_kit.js + PROPS_USAGE.md, env_25d_helpers.js, spatial_guard_25d.js, camera_25d.js)
  5. Catalog Freshness Gate (CATALOG_STALE):
     - Fails if modes/2.5d/assets/catalog.json or modes/2.5d/RESOURCE_CATALOG.md is out of sync!
  6. Optional Episode Reuse & Trapped-Asset Audit (`--audit-episode <dir>`):
     - Flags episode-local `function build*/make*` helpers that may deserve promotion
     - Checks DIRECTOR_RATIONALE.md for `## Asset Reuse & Promotion Plan`

Usage:
  python engine/validate_library.py
  python engine/validate_library.py --audit-episode modes/2.5d/stories/ep02-mang-brian/pt2
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))
import generate_catalog

IMPORT_FROM_RE = re.compile(
    r"import\s+(?:(\*\s+as\s+\w+)|\{([^}]+)\}|(\w+))\s+from\s+['\"]([^'\"]+)['\"]",
    re.S,
)
LOCAL_BUILDER_RE = re.compile(r"^\s*function\s+((?:build|make)[A-Za-z0-9_]+)\s*\(", re.M)

REQUIRED_THEME_FILES = [
    "theme.json",
    "textures.js",
    "architecture.js",
    "props.js",
    "audio_map.json",
    "USAGE.md",
]
REQUIRED_MANIFEST_KEYS = [
    "id",
    "label",
    "style_environment",
    "lighting_default",
    "palette",
    "modules",
    "audio_map",
]


def node_check(js_path: Path) -> str | None:
    res = subprocess.run(["node", "--check", str(js_path)], capture_output=True, text=True)
    if res.returncode != 0:
        return (res.stderr or res.stdout).strip()
    return None


def _exported_names(js_path: Path) -> set[str]:
    return {e["name"] for e in generate_catalog._extract_js_exports(js_path)}


def check_es_imports(js_path: Path, root: Path = ROOT) -> list[str]:
    errs: list[str] = []
    raw_text = js_path.read_text(encoding="utf-8")
    # Strip block comments & line comments so JSDoc usage examples aren't treated as live imports
    text = re.sub(r"/\*.*?\*/", "", raw_text, flags=re.S)
    text = re.sub(r"^\s*//.*$", "", text, flags=re.M)
    rel_src = js_path.relative_to(root) if js_path.is_relative_to(root) else js_path
    for m in IMPORT_FROM_RE.finditer(text):
        named_block = m.group(2)
        spec = m.group(4)
        if not spec.startswith("."):
            continue
        target = (js_path.parent / spec).resolve()
        if not target.exists():
            errs.append(f"[ES_IMPORT_BROKEN] {rel_src}: cannot resolve '{spec}' -> {target}")
            continue
        if named_block and target.name != "three.module.js":
            avail = _exported_names(target)
            for item in named_block.split(","):
                tok = item.strip().split(" as ")[0].strip()
                if tok and avail and tok not in avail:
                    errs.append(f"[ES_EXPORT_MISSING] {rel_src}: '{tok}' not exported by '{spec}'")
    return errs


def validate_library(
    root: Path = ROOT,
    themes_dir: Path | None = None,
    chars_json: Path | None = None,
    chars_js: Path | None = None,
    check_catalog_fresh: bool = True,
) -> tuple[bool, list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    mode_dir = root / "modes" / "2.5d"
    t_dir = themes_dir or (mode_dir / "themes")
    c_json = chars_json or (mode_dir / "assets" / "characters" / "characters.json")
    c_js = chars_js or (mode_dir / "assets" / "characters" / "character_presets.js")
    cue_map_path = root / "assets" / "audio" / "cue_map.json"
    cutout_js = mode_dir / "engine" / "web" / "core" / "cutout_people_v2_ph.js"
    env_js = mode_dir / "engine" / "web" / "core" / "env_25d_helpers.js"

    if not cue_map_path.exists():
        return False, [f"Missing canonical cue_map.json: {cue_map_path}"], warnings
    cue_map = json.loads(cue_map_path.read_text(encoding="utf-8"))

    # 1. Core reusable modules & PROPS_USAGE.md
    core_dir = mode_dir / "engine" / "web" / "core"
    props_usage = core_dir / "PROPS_USAGE.md"
    if not props_usage.exists() or len(props_usage.read_text(encoding="utf-8").strip()) < 40:
        errors.append("[MISSING_USAGE_MD] modes/2.5d/engine/web/core/PROPS_USAGE.md is missing or empty")
    for fname in ("props_25d_kit.js", "env_25d_helpers.js", "spatial_guard_25d.js", "camera_25d.js", "cutout_people_locked.js"):
        fp = core_dir / fname
        if fp.exists():
            err = node_check(fp)
            if err:
                errors.append(f"[JS_SYNTAX] {fname}: {err}")
            errors.extend(check_es_imports(fp, root))

    # 2. Shared Theme Schema JS
    schema_dir = t_dir / "_schema"
    if schema_dir.exists():
        for jf in sorted(schema_dir.glob("*.js")):
            err = node_check(jf)
            if err:
                errors.append(f"[JS_SYNTAX] {jf.name}: {err}")
            errors.extend(check_es_imports(jf, root))

    # 3. Theme Packs
    if not t_dir.exists():
        errors.append(f"Themes dir not found: {t_dir}")
    else:
        theme_dirs = sorted(d for d in t_dir.iterdir() if d.is_dir() and not d.name.startswith("_") and not d.name.startswith("."))
        if not theme_dirs:
            errors.append(f"No theme packs found in {t_dir}")
        for td in theme_dirs:
            tid = td.name
            for req in REQUIRED_THEME_FILES:
                rp = td / req
                if not rp.exists():
                    tag = "MISSING_USAGE_MD" if req == "USAGE.md" else "MISSING_FILE"
                    errors.append(f"[{tag}] [{tid}] Missing required file: {req}")
                elif req == "USAGE.md" and len(rp.read_text(encoding="utf-8").strip()) < 40:
                    errors.append(f"[MISSING_USAGE_MD] [{tid}] USAGE.md is empty or too short")

            mp = td / "theme.json"
            if mp.exists():
                try:
                    m = json.loads(mp.read_text(encoding="utf-8"))
                    for k in REQUIRED_MANIFEST_KEYS:
                        if k not in m:
                            errors.append(f"[{tid}] theme.json missing required key: '{k}'")
                    if m.get("id") != tid:
                        errors.append(f"[{tid}] theme.json id='{m.get('id')}' != dir '{tid}'")
                    if m.get("style_environment") != "E3_cinematic_mood_25d":
                        errors.append(f"[{tid}] style_environment must be 'E3_cinematic_mood_25d', got '{m.get('style_environment')}'")
                    if isinstance(m.get("scale"), dict) and m["scale"].get("fenceMaxHeight", 1.0) > 1.40:
                        errors.append(f"[{tid}] fenceMaxHeight exceeds sightline lock 1.40m")
                except Exception as exc:
                    errors.append(f"[{tid}] Invalid theme.json: {exc}")

            for jn in ("textures.js", "architecture.js", "props.js"):
                jp = td / jn
                if jp.exists():
                    err = node_check(jp)
                    if err:
                        errors.append(f"[JS_SYNTAX] [{tid}] {jn}: {err}")
                    errors.extend(check_es_imports(jp, root))

            ap = td / "audio_map.json"
            if ap.exists():
                try:
                    amap = json.loads(ap.read_text(encoding="utf-8"))
                    for sec in ("music", "ambience", "sfx"):
                        entries = amap.get(sec, {})
                        if not isinstance(entries, dict) or not entries:
                            warnings.append(f"[{tid}] audio_map.json has empty '{sec}' section")
                            continue
                        canon = cue_map.get(sec, {})
                        for alias, spec in entries.items():
                            cue = spec.get("cue")
                            frel = spec.get("file")
                            if not cue or cue not in canon:
                                errors.append(f"[{tid}] audio_map.{sec}.{alias}: cue '{cue}' not in assets/audio/cue_map.json['{sec}']")
                            if not frel or not (root / frel).exists():
                                errors.append(f"[{tid}] audio_map.{sec}.{alias}: CC0 file not found on disk: {frel}")
                except Exception as exc:
                    errors.append(f"[{tid}] Invalid audio_map.json: {exc}")

    # 4. Character Preset Library (gender/hair sanity + JSON<->JS sync + USAGE.md)
    hair_catalog = generate_catalog._parse_hair_catalog(cutout_js)
    enums = generate_catalog._parse_cutout_enums(cutout_js)
    char_usage = c_json.parent / "USAGE.md"
    if not char_usage.exists() or len(char_usage.read_text(encoding="utf-8").strip()) < 40:
        errors.append(f"[MISSING_USAGE_MD] {char_usage} is missing or empty")

    json_ids: set[str] = set()
    if not c_json.exists():
        errors.append(f"Missing character presets JSON: {c_json}")
    else:
        try:
            cdata = json.loads(c_json.read_text(encoding="utf-8"))
            if cdata.get("style_people") != "H1_p1p4_bold":
                errors.append(f"[CHARACTER_STYLE_LOCK] style_people must be 'H1_p1p4_bold'")
            for pid, p in cdata.get("presets", {}).items():
                json_ids.add(pid)
                cfg = p.get("config", {})
                hs = cfg.get("hairStyle")
                gd = cfg.get("gender")
                of = cfg.get("outfit")
                if hs not in hair_catalog:
                    errors.append(f"[CHARACTER_HAIR_UNKNOWN] preset '{pid}' unknown hairStyle '{hs}'")
                else:
                    exp_g = hair_catalog[hs]["gender"]
                    if exp_g != "unisex" and gd and exp_g != gd:
                        errors.append(
                            f"[HAIR_GENDER_MISMATCH] preset '{pid}' uses '{hs}' (expected={exp_g}, actual={gd})"
                        )
                if of and of not in enums["outfits"]:
                    errors.append(f"[CHARACTER_OUTFIT_UNKNOWN] preset '{pid}' unknown outfit '{of}'")
        except Exception as exc:
            errors.append(f"Invalid characters.json: {exc}")

    if c_js.exists():
        err = node_check(c_js)
        if err:
            errors.append(f"[JS_SYNTAX] character_presets.js: {err}")
        errors.extend(check_es_imports(c_js, root))
        js_text = c_js.read_text(encoding="utf-8")
        m = re.search(r"export const CHARACTER_PRESETS\s*=\s*\{(.*?)\n\};", js_text, re.S)
        js_ids = set(re.findall(r"^\s{2}([a-z0-9_]+)\s*:\s*\{", m.group(1), re.M)) if m else set()
        if json_ids and js_ids != json_ids:
            errors.append(
                f"[CHARACTER_SYNC_DRIFT] characters.json ({sorted(json_ids - js_ids)}) != character_presets.js ({sorted(js_ids - json_ids)})"
            )
    else:
        errors.append(f"Missing character_presets.js: {c_js}")

    # 5. Staging Recipes
    recipes_path = mode_dir / "library" / "staging_recipes.json"
    recipes_usage = mode_dir / "library" / "USAGE.md"
    if not recipes_usage.exists() or len(recipes_usage.read_text(encoding="utf-8").strip()) < 40:
        errors.append("[MISSING_USAGE_MD] modes/2.5d/library/USAGE.md is missing or empty")
    if recipes_path.exists():
        sky_presets = set(generate_catalog._parse_sky_presets(env_js))
        rdata = json.loads(recipes_path.read_text(encoding="utf-8"))
        for rid, r in rdata.get("recipes", {}).items():
            lp = r.get("lighting")
            if lp and lp not in sky_presets:
                errors.append(f"[RECIPE_LIGHTING_UNKNOWN] recipe '{rid}' unknown lighting '{lp}'")
            ac = r.get("audio_cues", {})
            for sec in ("music", "ambience"):
                cval = ac.get(sec)
                if cval and cval not in cue_map.get(sec, {}):
                    errors.append(f"[RECIPE_AUDIO_UNKNOWN] recipe '{rid}' {sec} '{cval}' not in cue_map.json")
            for sfx in ac.get("sfx", []):
                if sfx not in cue_map.get("sfx", {}):
                    errors.append(f"[RECIPE_AUDIO_UNKNOWN] recipe '{rid}' sfx '{sfx}' not in cue_map.json")

    # 6. Catalog Freshness Gate
    if check_catalog_fresh:
        cat = generate_catalog.build_catalog_data(root)
        exp_json = json.dumps(cat, indent=2, ensure_ascii=False) + "\n"
        exp_md = generate_catalog.render_resource_catalog_md(cat)
        out_json = mode_dir / "assets" / "catalog.json"
        out_md = mode_dir / "RESOURCE_CATALOG.md"
        cur_json = out_json.read_text(encoding="utf-8").replace("\r\n", "\n") if out_json.exists() else ""
        cur_md = out_md.read_text(encoding="utf-8").replace("\r\n", "\n") if out_md.exists() else ""
        if cur_json != exp_json or cur_md != exp_md:
            errors.append(
                "[CATALOG_STALE] modes/2.5d/assets/catalog.json or RESOURCE_CATALOG.md is out of sync — run `python engine/generate_catalog.py`"
            )

    # 7. Permanent Engine v5 Negative QA Gate Suite (tests/test_engine_v5_qa_gates.py)
    qa_tests_p = root / "tests" / "test_engine_v5_qa_gates.py"
    if qa_tests_p.exists():
        res_t = subprocess.run([sys.executable, str(qa_tests_p)], cwd=root, capture_output=True, text=True)
        if res_t.returncode != 0:
            errors.append(f"[QA_GATE_TESTS_FAIL] tests/test_engine_v5_qa_gates.py failed: {(res_t.stdout + res_t.stderr).strip()[:300]}")
    else:
        errors.append("[QA_GATE_TESTS_MISSING] Missing permanent negative gate suite: tests/test_engine_v5_qa_gates.py")

    return len(errors) == 0, errors, warnings


def audit_episode_reuse(ep_dir: Path, root: Path = ROOT) -> list[str]:
    notes: list[str] = []
    rationale = ep_dir / "DIRECTOR_RATIONALE.md"
    if rationale.exists():
        txt = rationale.read_text(encoding="utf-8")
        if "Asset Reuse" not in txt:
            notes.append(f"[REUSE_PLAN_MISSING] {rationale.relative_to(root)} lacks `## Asset Reuse & Promotion Plan` section")
    else:
        notes.append(f"[REUSE_PLAN_MISSING] Missing DIRECTOR_RATIONALE.md in {ep_dir}")

    ep_json_p = ep_dir / "episode.json"
    if ep_json_p.exists():
        ep = json.loads(ep_json_p.read_text(encoding="utf-8"))
        stage_html = ep.get("stage_html", "")
        stem = ""
        if "scene=" in stage_html:
            q_scene = stage_html.split("scene=", 1)[1].split("&", 1)[0].strip()
            stem = Path(q_scene).stem
            if stem.endswith("_scene"):
                stem = stem[:-6]
        elif stage_html:
            stem = Path(stage_html.split("?", 1)[0]).stem
        sets_js = root / "modes" / "2.5d" / "engine" / "web" / "episodes" / f"{stem}_sets.js"
        if sets_js.exists():
            local_fns = LOCAL_BUILDER_RE.findall(sets_js.read_text(encoding="utf-8"))
            if local_fns:
                notes.append(
                    f"[TRAPPED_LOCAL_BUILDERS] {sets_js.relative_to(root)} defines local builder(s) {local_fns} — evaluate for promotion into props_25d_kit.js or Theme Pack!"
                )
    return notes


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Earl Studio 2.5D Reusable Library & Theme Packs")
    parser.add_argument("--themes-dir", type=Path, default=None)
    parser.add_argument("--skip-catalog-fresh", action="store_true")
    parser.add_argument("--audit-episode", type=Path, default=None, help="Audit an episode for trapped local builders & reuse plan")
    args = parser.parse_args()

    ok, errors, warnings = validate_library(
        ROOT,
        themes_dir=args.themes_dir,
        check_catalog_fresh=not args.skip_catalog_fresh,
    )
    for w in warnings:
        print(f"WARN: {w}")
    for e in errors:
        print(f"FAIL: {e}")

    if args.audit_episode:
        ep_notes = audit_episode_reuse(args.audit_episode.resolve() if args.audit_episode.is_absolute() else (ROOT / args.audit_episode), ROOT)
        for n in ep_notes:
            print(f"REUSE_AUDIT: {n}")

    if ok:
        print(f"PASS: validate_library — themes, characters, recipes, ES imports & catalog verified (0 errors, {len(warnings)} warnings).")
        return 0
    print(f"FAIL: validate_library — {len(errors)} error(s) found.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
