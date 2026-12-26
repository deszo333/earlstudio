#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode) — Automated Theme Pack Validator (v3)

Validates every Theme Pack under modes/2.5d/themes/<id>/:
  1. Required files exist (theme.json, textures.js, architecture.js, props.js, audio_map.json)
  2. theme.json schema compliance & locked style_environment === 'E3_cinematic_mood_25d'
  3. audio_map.json references ONLY verified CC0 cues in assets/audio/cue_map.json AND every audio file exists on disk
  4. All theme JS modules + _schema/*.js pass `node --check`

Usage:
  python engine/validate_themes.py
  python engine/validate_themes.py --themes-dir <custom_dir>
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_THEMES_DIR = ROOT / "modes" / "2.5d" / "themes"
CUE_MAP_PATH = ROOT / "assets" / "audio" / "cue_map.json"

REQUIRED_MANIFEST_KEYS = [
    "id",
    "label",
    "style_environment",
    "lighting_default",
    "palette",
    "modules",
    "audio_map",
]
REQUIRED_FILES = [
    "theme.json",
    "textures.js",
    "architecture.js",
    "props.js",
    "audio_map.json",
    "USAGE.md",
]


def node_check(js_path: Path) -> str | None:
    res = subprocess.run(
        ["node", "--check", str(js_path)],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        return (res.stderr or res.stdout).strip()
    return None


def validate_themes(themes_dir: Path, cue_map_path: Path = CUE_MAP_PATH) -> tuple[bool, list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    if not themes_dir.exists():
        return False, [f"Themes directory not found: {themes_dir}"], warnings

    if not cue_map_path.exists():
        return False, [f"Canonical cue_map.json not found: {cue_map_path}"], warnings

    cue_map = json.loads(cue_map_path.read_text(encoding="utf-8"))

    # Check shared schema JS modules if present
    schema_dir = themes_dir / "_schema"
    if schema_dir.exists():
        for js_file in sorted(schema_dir.glob("*.js")):
            err = node_check(js_file)
            if err:
                errors.append(f"[JS_SYNTAX] {js_file.relative_to(ROOT)}: {err}")

    theme_dirs = sorted(
        d for d in themes_dir.iterdir()
        if d.is_dir() and not d.name.startswith("_") and not d.name.startswith(".")
    )
    if not theme_dirs:
        errors.append(f"No theme packs found in {themes_dir}")
        return False, errors, warnings

    for tdir in theme_dirs:
        tid = tdir.name
        # 1. Required files
        for fname in REQUIRED_FILES:
            fpath = tdir / fname
            if not fpath.exists():
                errors.append(f"[{tid}] Missing required file: {fname}")
            elif fname == "USAGE.md" and len(fpath.read_text(encoding="utf-8").strip()) < 40:
                errors.append(f"[{tid}] USAGE.md is empty or too short")

        manifest_path = tdir / "theme.json"
        if manifest_path.exists():
            try:
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"[{tid}] Invalid JSON in theme.json: {exc}")
                continue

            for key in REQUIRED_MANIFEST_KEYS:
                if key not in manifest:
                    errors.append(f"[{tid}] theme.json missing required key: '{key}'")

            if manifest.get("id") != tid:
                errors.append(f"[{tid}] theme.json id='{manifest.get('id')}' does not match directory name '{tid}'")

            if manifest.get("style_environment") != "E3_cinematic_mood_25d":
                errors.append(
                    f"[{tid}] style_environment must be 'E3_cinematic_mood_25d', got '{manifest.get('style_environment')}'"
                )

            scale = manifest.get("scale", {})
            if isinstance(scale, dict) and scale.get("fenceMaxHeight", 1.0) > 1.40:
                errors.append(f"[{tid}] fenceMaxHeight={scale.get('fenceMaxHeight')} exceeds sightline lock 1.40m")

        # 2. JS module syntax checks
        for js_name in ("textures.js", "architecture.js", "props.js"):
            js_path = tdir / js_name
            if js_path.exists():
                err = node_check(js_path)
                if err:
                    errors.append(f"[{tid}] JS syntax error in {js_name}: {err}")

        # 3. Audio map CC0 verification (cue exists in cue_map.json AND file exists on disk!)
        audio_map_path = tdir / "audio_map.json"
        if audio_map_path.exists():
            try:
                amap = json.loads(audio_map_path.read_text(encoding="utf-8"))
            except Exception as exc:
                errors.append(f"[{tid}] Invalid JSON in audio_map.json: {exc}")
                continue

            for section in ("music", "ambience", "sfx"):
                entries = amap.get(section, {})
                if not isinstance(entries, dict) or not entries:
                    warnings.append(f"[{tid}] audio_map.json has empty '{section}' section")
                    continue
                canonical_sec = cue_map.get(section, {})
                for alias, spec in entries.items():
                    cue_name = spec.get("cue")
                    file_rel = spec.get("file")
                    if not cue_name or cue_name not in canonical_sec:
                        errors.append(
                            f"[{tid}] audio_map.{section}.{alias}: cue '{cue_name}' is not in canonical assets/audio/cue_map.json['{section}']"
                        )
                    if not file_rel:
                        errors.append(f"[{tid}] audio_map.{section}.{alias}: missing 'file' path")
                    else:
                        disk_path = ROOT / file_rel
                        if not disk_path.exists():
                            errors.append(f"[{tid}] audio_map.{section}.{alias}: CC0 file not found on disk: {file_rel}")

    return len(errors) == 0, errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Earl Studio 2.5D Theme Packs")
    parser.add_argument("--themes-dir", type=Path, default=DEFAULT_THEMES_DIR)
    args = parser.parse_args()

    ok, errors, warnings = validate_themes(args.themes_dir)
    for w in warnings:
        print(f"WARN: {w}")
    for e in errors:
        print(f"FAIL: {e}")

    theme_count = len([
        d for d in args.themes_dir.iterdir()
        if d.is_dir() and not d.name.startswith("_") and not d.name.startswith(".")
    ]) if args.themes_dir.exists() else 0

    if ok:
        print(f"PASS: validate_themes — {theme_count} theme pack(s) verified (0 errors, {len(warnings)} warnings).")
        return 0
    print(f"FAIL: validate_themes — {len(errors)} error(s) across {theme_count} theme pack(s).")
    return 1


if __name__ == "__main__":
    sys.exit(main())
