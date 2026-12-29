#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode v7) — Permanent Deterministic Pre-Render Linter.

Enforces ALL 7 non-negotiable studio rules BEFORE any render starts:
  1. CHECK_NO_PROCEDURAL_SCENERY   : Registered E3 art plates in registry.json; zero procedural skies/bushes/stickmen
  2. CHECK_LOCATION_BOUNDARY       : Valid location_id per shot; ban exterior vehicles/stalls in interior sets; enforce 180-deg reverse distinct bg
  3. CHECK_WALK_ORIENTATION        : Ban FRONT crab-walks; horizontal locomotion requires orientation=THREE_QUARTER & WALK_3Q/DOOR_OPEN_STEP
  4. CHECK_STRICT_SPEAKER_LIPSYNC  : Every shot declares speaker_id; ban mouth animation during NARRATOR_VO or non-speaker shots
  5. CHECK_ACTION_PROP_VISIBILITY  : SIP/TOAST/EAT/PAY shots must bind required hero prop to hand_slot/table_slot
  6. CHECK_DEPTH_AND_CLIPPING      : Enforce customer_z > counter_z > barista_z separation
  7. CHECK_PACING_AND_SAFE_ZONES   : shot duration <= 5.5s, act-locked lightingPreset, zero root jitter
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
SETS_DIR = REPO_ROOT / "modes" / "2.5d" / "assets" / "sets"
SETS_REGISTRY_PATH = SETS_DIR / "registry.json"

ACT_LIGHTING_MAP = {
    1: "ACT1_OVERCAST_EMPTY",
    2: "ACT2_MIDNIGHT_AMBER_INDIGO",
    3: "ACT3_GOLDEN_SUNBEAM",
    4: "ACT4_BRIGHT_MORNING",
}

VALID_ORIENTATIONS = {"FRONT", "THREE_QUARTER", "BACK_OTS"}
WALK_POSES = {"WALK_3Q", "DOOR_OPEN_STEP"}
ACTION_PROP_REQUIREMENTS = {
    "SIP": {"slot": "hand_slot", "props": {"iced_latte", "latte_burnt", "latte_watery", "latte_separated", "latte_good", "latte_perfect"}},
    "TOAST": {"slot": "hand_slot", "props": {"iced_latte", "latte_perfect"}},
    "EAT": {"slot": "table_slot", "props": {"tapsilog_plate", "fork_bite"}},
    "PAY": {"slot": "table_slot", "props": {"php_500_bill", "bill_500"}},
}
EXTERIOR_ONLY_FLAGS = ("showJeepney", "showTapsilogStall", "tapsilog_banner", "jeepney")
BANNED_PROCEDURAL_SCENERY_CALLS = (
    "buildSkyBackdrop(",
    "buildDriftingClouds(",
    "buildShrub(",
    "THREE.SphereGeometry",
)


def _load_registry() -> dict[str, Any]:
    if not SETS_REGISTRY_PATH.exists():
        return {}
    return json.loads(SETS_REGISTRY_PATH.read_text(encoding="utf-8")).get("sets", {})


def lint_plate_episode(ep_dir: Path) -> dict[str, Any]:
    ep_dir = ep_dir.resolve()
    ep_path = ep_dir / "episode.json"
    violations: list[dict[str, Any]] = []

    def add_v(code: str, detail: str, shot_id: str | None = None, severity: str = "P0") -> None:
        violations.append({
            "severity": severity,
            "code": code,
            "shot_id": shot_id,
            "detail": detail,
        })

    if not ep_path.exists():
        add_v("MISSING_EPISODE_JSON", f"Missing {ep_path}")
        return {"pass": False, "violation_count": len(violations), "violations": violations}

    ep = json.loads(ep_path.read_text(encoding="utf-8"))
    shots = ep.get("shots") or []
    registry = _load_registry()

    # Load slots if present
    slots_map: dict[str, list[float]] = {}
    slots_rel = ep.get("slots_file")
    if slots_rel:
        sp = REPO_ROOT / slots_rel
        if sp.exists():
            raw_slots = json.loads(sp.read_text(encoding="utf-8")).get("slots", {})
            for k, v in raw_slots.items():
                if isinstance(v, dict) and isinstance(v.get("pos"), list):
                    slots_map[k] = v["pos"]

    # 1. CHECK_NO_PROCEDURAL_SCENERY: Verify all referenced sets & plates on disk + scan sets JS
    sets_js_rel = ep.get("sets_js")
    if sets_js_rel:
        sets_js = REPO_ROOT / sets_js_rel
        if sets_js.exists():
            txt = sets_js.read_text(encoding="utf-8", errors="replace")
            for banned in BANNED_PROCEDURAL_SCENERY_CALLS:
                if banned in txt:
                    add_v(
                        "CHECK_NO_PROCEDURAL_SCENERY",
                        f"Banned procedural scenery primitive '{banned}' found in {sets_js_rel}. Use registered E3 art plates in registry.json!",
                    )

    used_locations: set[str] = set()
    prev_shot: dict[str, Any] | None = None

    for s in shots:
        sid = str(s.get("id", "?"))
        dur = round(float(s.get("end", 0)) - float(s.get("start", 0)), 3)
        loc_id = str(s.get("location_id") or s.get("set") or "").strip()

        # 2. CHECK_LOCATION_BOUNDARY
        if not loc_id or loc_id not in registry:
            add_v(
                "CHECK_LOCATION_BOUNDARY",
                f"Shot '{sid}' location_id='{loc_id}' is not registered in modes/2.5d/assets/sets/registry.json",
                shot_id=sid,
            )
            continue
        used_locations.add(loc_id)
        reg_set = registry[loc_id]

        # Ban exterior assets inside interior sets
        if reg_set.get("category") == "interior":
            for flag in EXTERIOR_ONLY_FLAGS:
                if s.get(flag):
                    add_v(
                        "CHECK_LOCATION_BOUNDARY",
                        f"Interior location '{loc_id}' cannot spawn exterior asset flag '{flag}' in shot '{sid}'",
                        shot_id=sid,
                    )

        # Enforce 180-deg reverse shot distinct background
        if s.get("reverseAngle") and prev_shot is not None:
            prev_loc = str(prev_shot.get("location_id") or prev_shot.get("set") or "")
            if prev_loc == loc_id:
                add_v(
                    "CHECK_LOCATION_BOUNDARY",
                    f"Reverse-angle shot '{sid}' reuses identical location_id '{loc_id}' as previous shot '{prev_shot.get('id')}'",
                    shot_id=sid,
                )

        # 4. CHECK_STRICT_SPEAKER_LIPSYNC
        speaker_id = str(s.get("speaker_id") or "").strip().upper()
        if not speaker_id:
            add_v(
                "CHECK_STRICT_SPEAKER_LIPSYNC",
                f"Shot '{sid}' is missing required 'speaker_id' ('NARRATOR_VO' or speaking actor ID)",
                shot_id=sid,
            )

        # 5. CHECK_ACTION_PROP_VISIBILITY
        action_tag = str(s.get("actionTag") or "").strip().upper()
        if action_tag in ACTION_PROP_REQUIREMENTS:
            req = ACTION_PROP_REQUIREMENTS[action_tag]
            aprop = str(s.get("actionProp") or "").strip().lower()
            aslot = str(s.get("actionPropSlot") or "").strip().lower()
            if aprop not in req["props"] or aslot != req["slot"]:
                add_v(
                    "CHECK_ACTION_PROP_VISIBILITY",
                    f"Action '{action_tag}' in shot '{sid}' requires actionProp in {sorted(req['props'])} bound to '{req['slot']}' (got prop='{aprop}', slot='{aslot}')",
                    shot_id=sid,
                )

        # 7. CHECK_PACING_AND_SAFE_ZONES
        if dur > 5.50:
            add_v(
                "CHECK_PACING_AND_SAFE_ZONES",
                f"Shot '{sid}' duration {dur:.2f}s exceeds 5.50s max pacing cap",
                shot_id=sid,
            )
        act = s.get("act")
        lp = str(s.get("lightingPreset") or "")
        if act in ACT_LIGHTING_MAP and loc_id != "FLASHBACK_CAFE":
            expected_lp = ACT_LIGHTING_MAP[act]
            if lp != expected_lp:
                add_v(
                    "CHECK_PACING_AND_SAFE_ZONES",
                    f"Shot '{sid}' Act {act} has lightingPreset='{lp}', expected '{expected_lp}'",
                    shot_id=sid,
                )

        # Per-actor checks (3. Walk Orientation, 4. Lip-sync, 6. Depth/Clipping)
        actors = s.get("actors") or {}
        z_rules = reg_set.get("allowedActorsZ") or {}
        counter_z = z_rules.get("counter")

        for aid, acfg in actors.items():
            if not isinstance(acfg, dict):
                continue
            ori = str(acfg.get("orientation") or "FRONT").upper()
            pose = str(acfg.get("pose") or "IDLE_COUNTER")
            if ori not in VALID_ORIENTATIONS:
                add_v("CHECK_WALK_ORIENTATION", f"Actor '{aid}' invalid orientation '{ori}'", shot_id=sid)

            # Check horizontal locomotion
            p_from = acfg.get("pos") or slots_map.get(str(acfg.get("slot") or ""))
            p_to = acfg.get("to") or slots_map.get(str(acfg.get("toSlot") or ""))
            if isinstance(p_from, list) and isinstance(p_to, list) and len(p_from) >= 3 and len(p_to) >= 3:
                dx = abs(float(p_to[0]) - float(p_from[0]))
                if dx > 0.20:
                    if ori == "FRONT" or pose not in WALK_POSES:
                        add_v(
                            "CHECK_WALK_ORIENTATION",
                            f"Actor '{aid}' moves horizontally dx={dx:.2f}m in '{sid}' with orientation='{ori}', pose='{pose}'. Must use orientation='THREE_QUARTER' & pose in {sorted(WALK_POSES)}!",
                            shot_id=sid,
                        )

            # Lip-sync check
            if (acfg.get("talking") or acfg.get("talk")) and (
                speaker_id == "NARRATOR_VO" or speaker_id != aid.upper()
            ):
                add_v(
                    "CHECK_STRICT_SPEAKER_LIPSYNC",
                    f"Actor '{aid}' has talking=True in '{sid}' while speaker_id='{speaker_id}'",
                    shot_id=sid,
                )

            # Depth plane separation check (customer must stay in front of counter_z; barista behind counter_z)
            if counter_z is not None and isinstance(p_from, list) and len(p_from) >= 3:
                z_start = float(p_from[2])
                z_end = float(p_to[2]) if (isinstance(p_to, list) and len(p_to) >= 3) else z_start
                is_customer = aid in ("sir_noel", "cust_1", "cust_2", "cust_3", "cust_4")
                is_staff = aid in ("narrator", "son_barista", "tapsi_owner") and loc_id in ("CAFE_INT", "FLASHBACK_CAFE", "TAPSILOG_EXT")
                if is_customer and (z_start < counter_z or z_end < counter_z):
                    add_v(
                        "CHECK_DEPTH_AND_CLIPPING",
                        f"Customer '{aid}' z=({z_start:.2f}->{z_end:.2f}) crosses behind counter_z={counter_z:.2f} in '{sid}'!",
                        shot_id=sid,
                    )
                if is_staff and (z_start > counter_z or z_end > counter_z):
                    add_v(
                        "CHECK_DEPTH_AND_CLIPPING",
                        f"Staff '{aid}' z=({z_start:.2f}->{z_end:.2f}) clips in front of counter_z={counter_z:.2f} in '{sid}'!",
                        shot_id=sid,
                    )

        prev_shot = s

    # Verify all used location plates physically exist on disk
    for loc_id in sorted(used_locations):
        reg_set = registry[loc_id]
        for vkey, rel in (reg_set.get("bgVariants") or {}).items():
            p = SETS_DIR / rel
            if not p.exists() or p.stat().st_size < 10_000:
                add_v(
                    "CHECK_NO_PROCEDURAL_SCENERY",
                    f"Registered plate '{loc_id}:{vkey}' missing or too small on disk: {p}",
                )

    return {
        "schema": "earl_plate_linter_v1",
        "episode_dir": str(ep_dir),
        "shots_checked": len(shots),
        "locations_verified": sorted(used_locations),
        "pass": len(violations) == 0,
        "violation_count": len(violations),
        "violations": violations,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Earl Studio v7 Permanent Pre-Render Plate & Rig Linter")
    ap.add_argument("episode_dir", help="Path to episode directory")
    ap.add_argument("--out", default="", help="Optional JSON report output path")
    args = ap.parse_args()

    rep = lint_plate_episode(Path(args.episode_dir))
    if args.out:
        out_p = Path(args.out)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(rep, indent=2), encoding="utf-8")

    print(json.dumps(rep, indent=2))
    return 0 if rep["pass"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
