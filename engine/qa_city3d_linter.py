#!/usr/bin/env python3
"""
Earl Studio (3D Vertical Slice) — Permanent `.meta.json` Physics & Collider Linter.

Verifies every hero 3D `.glb` asset in `modes/2.5d/assets/city3d/hero/`:
  1. File exists and Draco-compressed GLB size <= 2.0 MB (GTX 1050 2GB budget)
  2. Valid `.meta.json` with `human_ref_height_m == 1.70` and `floor_pivot == [0.5, 0.0, 0.5]`
  3. Solid impassable `collider_aabb_m` (`solid: true`, `passable: false`, `blocks_character_walk: true`)
  4. Named `sockets` present
  5. Hinged doors enforce `blocks_walk_when_deg_below == 45` and `hinge_axis`
"""
from __future__ import annotations

import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
HERO_DIR = REPO_ROOT / "modes" / "2.5d" / "assets" / "city3d" / "hero"
REQUIRED_HEROES = ("ph_jeepney", "ph_tapsilog_plate", "ph_tapsilogan_stall", "cafe_counter", "hinged_glass_door")


def lint_city3d_assets() -> dict:
    violations = []
    checked = []
    for aid in REQUIRED_HEROES:
        glb = HERO_DIR / f"{aid}.glb"
        meta_p = HERO_DIR / f"{aid}.meta.json"
        if not glb.exists():
            violations.append({"asset": aid, "code": "MISSING_GLB", "detail": str(glb)})
            continue
        size_mb = glb.stat().st_size / (1024 * 1024)
        if size_mb > 2.0:
            violations.append({"asset": aid, "code": "GLB_EXCEEDS_2MB", "detail": f"{size_mb:.2f} MB > 2.0 MB"})
        if not meta_p.exists():
            violations.append({"asset": aid, "code": "MISSING_META", "detail": str(meta_p)})
            continue
        meta = json.loads(meta_p.read_text(encoding="utf-8"))
        if meta.get("human_ref_height_m") != 1.70:
            violations.append({"asset": aid, "code": "BAD_HUMAN_REF", "detail": f"got {meta.get('human_ref_height_m')}"})
        if meta.get("floor_pivot") != [0.5, 0.0, 0.5]:
            violations.append({"asset": aid, "code": "BAD_FLOOR_PIVOT", "detail": f"got {meta.get('floor_pivot')}"})
        phys = meta.get("physics") or {}
        if not (phys.get("solid") and phys.get("passable") is False and phys.get("blocks_character_walk")):
            violations.append({"asset": aid, "code": "NON_SOLID_COLLIDER", "detail": str(phys)})
        if not (meta.get("sockets") and isinstance(meta["sockets"], dict)):
            violations.append({"asset": aid, "code": "MISSING_SOCKETS", "detail": "No named sockets"})
        if aid == "hinged_glass_door":
            mech = (meta.get("mechanisms") or {}).get("door_leaf") or {}
            if mech.get("blocks_walk_when_deg_below") != 45 or not mech.get("hinge_axis"):
                violations.append({"asset": aid, "code": "DOOR_PHYSICS_MISSING", "detail": str(mech)})
        checked.append({"asset": aid, "size_kb": round(glb.stat().st_size / 1024.0, 1), "size_m": meta.get("collider_aabb_m", {}).get("size_m")})

    return {
        "schema": "earl_city3d_linter_v1",
        "pass": len(violations) == 0,
        "checked_count": len(checked),
        "checked": checked,
        "violation_count": len(violations),
        "violations": violations,
    }


if __name__ == "__main__":
    rep = lint_city3d_assets()
    print(json.dumps(rep, indent=2))
    raise SystemExit(0 if rep["pass"] else 1)
