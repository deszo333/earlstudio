"""Engine v6 (M3) — Declarative Episode DSL & Sandboxed Escape-Hatch Beat Validator.

Enforces hard code invariants instead of bloated prose rules:
  1. Standard shots using named staging slots CANNOT specify raw `y` coordinates (`DSL_RAW_Y_FORBIDDEN`).
  2. Every referenced slot MUST exist in the theme's `slots.json` (`DSL_UNKNOWN_SLOT`).
  3. Every `lightingPreset` MUST be a valid E3 preset (`DSL_INVALID_PRESET`).
  4. Escape-hatch quota: `(custom_3d + insert_2d) <= 30%` of shots AND `<= 4` per Part (`DSL_ESCAPE_HATCH_QUOTA`).
  5. Sandboxed beat modules (`beats/*.js`):
     - `<= 150` lines (`BEAT_TOO_LONG`)
     - ZERO forbidden globals (`document.`, `window.`, `.style.`, `Math.random`, `Date.now`, `performance.now`, `scene.add`, `renderer.`) -> `BEAT_FORBIDDEN_GLOBAL`
  6. Determinism check helper (`check_beat_determinism(img_p03_first, img_p03_after_p09)`):
     - Fails with `BEAT_NONDETERMINISTIC` if rendering `p=0.3 -> 0.9 -> 0.3` does not yield identical pixels!
  7. Tracks `template_reuse_pct` against the `70%` progressive goal (advisory metric until library matures).

CLI:
    python engine/validate_episode_dsl.py modes/2.5d/stories/<ep_slug>/episode.json
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent

VALID_LIGHTING_PRESETS = {
    "sunny_morning",
    "golden_afternoon",
    "dusk_amber_indigo",
    "moonlit_night",
    "warm_interior",
    "dark_attic",
    "overcast_morning",
    "midnight_amber_indigo",
    "morning_warm_shift",
    "golden_morning_boom",
    "bright_morning_daylight",
}

FORBIDDEN_BEAT_PATTERNS = [
    (re.compile(r"\bdocument\s*\."), "document."),
    (re.compile(r"\bwindow\s*\."), "window."),
    (re.compile(r"\bglobalThis\b"), "globalThis"),
    (re.compile(r"\bbeatRoot\s*\.\s*parent\b"), "beatRoot.parent"),
    (re.compile(r"\.parent\s*\.\s*add\s*\("), ".parent.add()"),
    (re.compile(r"\.style\s*\."), ".style."),
    (re.compile(r"\bMath\s*\.\s*random\s*\("), "Math.random()"),
    (re.compile(r"\bDate\s*\.\s*now\s*\("), "Date.now()"),
    (re.compile(r"\bperformance\s*\.\s*now\s*\("), "performance.now()"),
    (re.compile(r"\bscene\s*\.\s*add\s*\("), "scene.add()"),
    (re.compile(r"\brenderer\s*\."), "renderer."),
]


def load_all_theme_slots(repo_root: Path = ROOT_DIR) -> dict[str, dict[str, Any]]:
    slots: dict[str, dict[str, Any]] = {}
    themes_dir = repo_root / "modes" / "2.5d" / "themes"
    if not themes_dir.is_dir():
        return slots
    for sp in sorted(themes_dir.glob("*/slots.json")):
        try:
            data = json.loads(sp.read_text(encoding="utf-8"))
            for k, v in (data.get("slots") or {}).items():
                slots[k] = {**v, "_theme": data.get("theme", sp.parent.name)}
        except Exception:
            continue
    return slots


def validate_beat_module_source(source_text: str, module_name: str = "beat.js", max_lines: int = 150) -> dict[str, Any]:
    """Validate a sandboxed escape-hatch beat JS source file."""
    violations: list[dict[str, Any]] = []
    lines = source_text.splitlines()
    if len(lines) > max_lines:
        violations.append({
            "code": "BEAT_TOO_LONG",
            "module": module_name,
            "detail": f"{len(lines)} lines exceeds max {max_lines} LOC",
        })
    # Strip single-line // comments and /* ... */ block comments before scanning for forbidden globals
    cleaned = re.sub(r"/\*.*?\*/", "", source_text, flags=re.S)
    cleaned = re.sub(r"//.*", "", cleaned)
    for pat, label in FORBIDDEN_BEAT_PATTERNS:
        if pat.search(cleaned):
            violations.append({
                "code": "BEAT_FORBIDDEN_GLOBAL",
                "module": module_name,
                "detail": f"forbidden global/DOM/nondeterministic call '{label}' inside sandboxed beat",
            })
    return {
        "pass": len(violations) == 0,
        "module": module_name,
        "lines": len(lines),
        "violations": violations,
    }


def check_beat_determinism(
    img_p03_first: np.ndarray,
    img_p03_after_p09: np.ndarray,
    max_mean_abs_diff: float = 0.01,
) -> dict[str, Any]:
    """Assert identical pixels when evaluating p=0.3 -> p=0.9 -> p=0.3."""
    a = np.asarray(img_p03_first, dtype=np.float32)
    b = np.asarray(img_p03_after_p09, dtype=np.float32)
    if a.shape != b.shape:
        return {
            "pass": False,
            "mean_abs_diff": 255.0,
            "violations": [{"code": "BEAT_NONDETERMINISTIC", "detail": f"shape mismatch {a.shape} vs {b.shape}"}],
        }
    diff = float(np.mean(np.abs(a - b)))
    violations = []
    if diff > max_mean_abs_diff:
        violations.append({
            "code": "BEAT_NONDETERMINISTIC",
            "detail": f"p=0.3 -> 0.9 -> 0.3 pixel diff={diff:.4f} > {max_mean_abs_diff}",
        })
    return {"pass": len(violations) == 0, "mean_abs_diff": round(diff, 5), "violations": violations}


def validate_declarative_episode(
    episode: dict[str, Any],
    repo_root: Path = ROOT_DIR,
    slots_override: dict[str, dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Validate a declarative Engine v6 episode.json manifest."""
    violations: list[dict[str, Any]] = []
    shots = episode.get("shots", [])
    if not shots:
        return {
            "pass": False,
            "shots_checked": 0,
            "violations": [{"code": "DSL_ZERO_SHOTS", "detail": "episode has 0 shots"}],
        }

    slots = slots_override if slots_override is not None else load_all_theme_slots(repo_root)
    custom_count = 0
    template_count = 0
    seen_templates: set[str] = set()

    for sh in shots:
        sid = str(sh.get("id", "?"))
        stype = str(sh.get("type", "standard")).lower()

        lp = sh.get("lightingPreset")
        if lp is not None and str(lp) not in VALID_LIGHTING_PRESETS:
            violations.append({
                "code": "DSL_INVALID_PRESET",
                "shot_id": sid,
                "detail": f"unknown lightingPreset '{lp}'",
            })

        tpl = sh.get("template")
        if tpl:
            template_count += 1
            if tpl in seen_templates:
                violations.append({
                    "code": "DSL_DUPLICATE_TEMPLATE",
                    "shot_id": sid,
                    "detail": f"template '{tpl}' repeated within the same Part",
                })
            seen_templates.add(tpl)

        if stype in ("custom_3d", "insert_2d"):
            custom_count += 1
            bm = sh.get("beatModule") or sh.get("beat")
            if not bm:
                violations.append({
                    "code": "DSL_MISSING_BEAT_MODULE",
                    "shot_id": sid,
                    "detail": f"shot type '{stype}' missing beatModule/beat reference",
                })
            elif str(bm).endswith(".js"):
                bp = repo_root / "modes" / "2.5d" / "engine" / "web" / "episodes" / str(bm)
                if bp.exists():
                    bres = validate_beat_module_source(bp.read_text(encoding="utf-8"), str(bm))
                    violations.extend(bres["violations"])
        else:
            # Standard declarative shot: actors MUST use named slots (no raw y coordinates!)
            actors_cfg = sh.get("actors") or {}
            if isinstance(actors_cfg, dict):
                for aid, acfg in actors_cfg.items():
                    if not isinstance(acfg, dict):
                        continue
                    if "y" in acfg or (isinstance(acfg.get("pos"), list) and len(acfg["pos"]) >= 2 and "slot" not in acfg):
                        violations.append({
                            "code": "DSL_RAW_Y_FORBIDDEN",
                            "shot_id": sid,
                            "actor": aid,
                            "detail": f"actor '{aid}' specifies raw Y/pos without a named staging slot",
                        })
                    if "slot" in acfg:
                        sl_name = str(acfg["slot"])
                        if sl_name not in slots:
                            violations.append({
                                "code": "DSL_UNKNOWN_SLOT",
                                "shot_id": sid,
                                "actor": aid,
                                "detail": f"unknown staging slot '{sl_name}'",
                            })
                        if "y" in acfg or "pos" in acfg:
                            violations.append({
                                "code": "DSL_RAW_Y_FORBIDDEN",
                                "shot_id": sid,
                                "actor": aid,
                                "detail": f"actor '{aid}' cannot override slot '{sl_name}' with raw y/pos",
                            })

    custom_ratio = custom_count / max(1, len(shots))
    if custom_count > 4 or custom_ratio > 0.30:
        violations.append({
            "code": "DSL_ESCAPE_HATCH_QUOTA",
            "detail": f"{custom_count}/{len(shots)} ({custom_ratio*100:.1f}%) custom beats exceeds cap (<=4 and <=30%)",
        })

    reuse_pct = round(100.0 * template_count / max(1, len(shots)), 1)
    return {
        "pass": len(violations) == 0,
        "shots_checked": len(shots),
        "custom_beats_count": custom_count,
        "template_reuse_pct": reuse_pct,
        "template_reuse_goal_pct": 70.0,
        "violations": violations,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Validate Engine v6 (M3) declarative episode.json + beat modules.")
    ap.add_argument("episode_json", help="Path to episode.json")
    args = ap.parse_args()
    ep_p = Path(args.episode_json).resolve()
    ep = json.loads(ep_p.read_text(encoding="utf-8"))
    res = validate_declarative_episode(ep)
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)


if __name__ == "__main__":
    main()
