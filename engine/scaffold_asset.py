#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode) — Deterministic Asset Scaffolder CLI (Engine v4)

Eliminates manual boilerplate typos when promoting new Theme Packs or Character Presets!

Examples:
  python engine/scaffold_asset.py theme --id school_corridor --label "PH Campus Corridor"
  python engine/scaffold_asset.py character --id lola_market --label "Palengke Lola" \
      --role nanay --gender female --age elder --hair lola_wave --outfit apron_home --top "#b45309"
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))
import generate_catalog

THEMES_DIR = ROOT / "modes" / "2.5d" / "themes"
TEMPLATE_DIR = THEMES_DIR / "_template"
CHARS_JSON = ROOT / "modes" / "2.5d" / "assets" / "characters" / "characters.json"
CHARS_JS = ROOT / "modes" / "2.5d" / "assets" / "characters" / "character_presets.js"
CUTOUT_JS = ROOT / "modes" / "2.5d" / "engine" / "web" / "core" / "cutout_people_v2_ph.js"

ID_RE = re.compile(r"^[a-z][a-z0-9_]{2,40}$")


def scaffold_theme(theme_id: str, label: str, out_root: Path = THEMES_DIR) -> Path:
    if not ID_RE.match(theme_id):
        raise ValueError(f"Invalid theme id '{theme_id}': use lowercase snake_case (3-41 chars).")
    dest = out_root / theme_id
    if dest.exists():
        raise FileExistsError(f"Theme directory already exists: {dest}")
    if not TEMPLATE_DIR.exists():
        raise FileNotFoundError(f"Missing theme template directory: {TEMPLATE_DIR}")

    dest.mkdir(parents=True, exist_ok=False)
    for src in sorted(TEMPLATE_DIR.iterdir()):
        if not src.is_file():
            continue
        content = src.read_text(encoding="utf-8")
        content = content.replace("__THEME_ID__", theme_id).replace("__THEME_LABEL__", label)
        (dest / src.name).write_text(content, encoding="utf-8", newline="\n")

    print(f"Scaffolded theme pack at {dest}")
    print("Next steps:")
    print(f"  1. Register '{theme_id}' in modes/2.5d/themes/_schema/theme_loader.js")
    print("  2. Run: python engine/generate_catalog.py && python engine/validate_library.py")
    return dest


def scaffold_character(
    char_id: str,
    label: str,
    role: str,
    gender: str,
    age_group: str,
    hair_style: str,
    outfit: str,
    top_hex: str,
    pants_hex: str,
    height: float | None,
    tags: list[str],
    dry_run: bool = False,
) -> dict:
    if not ID_RE.match(char_id):
        raise ValueError(f"Invalid character id '{char_id}': use lowercase snake_case (3-41 chars).")

    hair_catalog = generate_catalog._parse_hair_catalog(CUTOUT_JS)
    enums = generate_catalog._parse_cutout_enums(CUTOUT_JS)

    if hair_style not in hair_catalog:
        raise ValueError(f"Unknown hairStyle '{hair_style}'. Valid: {', '.join(sorted(hair_catalog))}")
    expected_gender = hair_catalog[hair_style]["gender"]
    if expected_gender != "unisex" and expected_gender != gender:
        raise ValueError(
            f"HAIR_GENDER_MISMATCH (F-007): '{hair_style}' is '{expected_gender}', cannot assign to '{gender}'!"
        )
    if outfit not in enums["outfits"]:
        raise ValueError(f"Unknown outfit '{outfit}'. Valid: {', '.join(enums['outfits'])}")

    default_h = 1.98 if age_group == "child" else (2.74 if age_group == "elder" else 2.82)
    cfg = {
        "role": role,
        "skinHex": "#d3976c",
        "skinShade": "#ae724a",
        "hairHex": "#1b1413",
        "hairStyle": hair_style,
        "outfit": outfit,
        "topHex": top_hex,
        "pantsHex": pants_hex,
        "ageGroup": age_group,
        "gender": gender,
        "faceShape": "chubby" if age_group == "child" else ("square_jaw" if gender == "male" else "soft_oval"),
        "footwear": "tsinelas",
        "height": height if height is not None else default_h,
    }
    entry = {"label": label, "tags": tags or [age_group, gender], "config": cfg}
    if dry_run:
        return entry

    data = json.loads(CHARS_JSON.read_text(encoding="utf-8"))
    if char_id in data["presets"]:
        raise FileExistsError(f"Character preset '{char_id}' already exists in {CHARS_JSON}")
    data["presets"][char_id] = entry
    CHARS_JSON.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")

    # Also append cleanly to CHARACTER_PRESETS in character_presets.js before closing `};`
    js_text = CHARS_JS.read_text(encoding="utf-8")
    cfg_js = json.dumps(cfg, ensure_ascii=False)
    marker = "\n};\n\nexport function listCharacterPresets"
    if marker not in js_text:
        raise RuntimeError(f"Could not find CHARACTER_PRESETS insertion anchor in {CHARS_JS}")
    insertion = f"\n  {char_id}: {cfg_js},"
    CHARS_JS.write_text(js_text.replace(marker, insertion + marker, 1), encoding="utf-8", newline="\n")
    print(f"Added character preset '{char_id}' to characters.json & character_presets.js.")
    return entry


def main() -> int:
    parser = argparse.ArgumentParser(description="Scaffold Earl Studio 2.5D reusable assets")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_theme = sub.add_parser("theme", help="Scaffold a new Theme Pack from _template/")
    p_theme.add_argument("--id", required=True)
    p_theme.add_argument("--label", required=True)

    p_char = sub.add_parser("character", help="Add a gender-validated character preset")
    p_char.add_argument("--id", required=True)
    p_char.add_argument("--label", required=True)
    p_char.add_argument("--role", default="ate", choices=["ate", "kuya", "nanay", "tatay", "bata"])
    p_char.add_argument("--gender", required=True, choices=["male", "female"])
    p_char.add_argument("--age", default="adult", choices=["child", "adult", "elder"])
    p_char.add_argument("--hair", required=True)
    p_char.add_argument("--outfit", required=True)
    p_char.add_argument("--top", default="#3b6ea5")
    p_char.add_argument("--pants", default="#1e293b")
    p_char.add_argument("--height", type=float, default=None)
    p_char.add_argument("--tags", default="")
    p_char.add_argument("--dry-run", action="store_true")

    args = parser.parse_args()
    try:
        if args.cmd == "theme":
            scaffold_theme(args.id, args.label)
        elif args.cmd == "character":
            tags = [t.strip() for t in args.tags.split(",") if t.strip()]
            res = scaffold_character(
                args.id, args.label, args.role, args.gender, args.age,
                args.hair, args.outfit, args.top, args.pants, args.height, tags, dry_run=args.dry_run
            )
            if args.dry_run:
                print(json.dumps(res, indent=2))
    except Exception as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
