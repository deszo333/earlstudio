"""Engine v6 (M2) — Unique-ID Color-Mask Occlusion, FX-Bleed & Per-Frame Motion QA.

Replaces naive Box3 trust with true pixel-level verification:
  1. Unique-ID Mask Occlusion (`evaluate_mask_occlusion`):
     - `A` = actor solo (`#FF00FF`, `alphaTest: 0.45`)
     - `B` = actor visible pixels in full scene where every solid/prop has a unique flat RGB ID
       rendered with `antialias: false`, `NoToneMapping`, and linear output.
     - `A - B` pixels directly name the EXACT occluding object!
     - Floor hiding > 1.5% of bottom 12% feet -> FAIL (`FEET_CLIPPED`).
     - Undeclared occluder hiding > 2.0% of feet, top 22% face, or whole actor -> FAIL (`UNDECLARED_OCCLUDER`).
     - Declared occluder exceeding its explicit fraction limit -> FAIL (`DECLARED_OCCLUDER_EXCEEDED`).
  2. FX-Bleed Check (`evaluate_fx_bleed`):
     - Compares `no_fx` vs `with_fx` strictly inside visible actor mask `M_vis`.
     - Pixel shifts if luma delta > 12/255. Fails above 5% of face or 20% of body/feet (`FX_WASHING_ACTOR`).
  3. Per-Frame Motion Telemetry (`evaluate_motion_telemetry`):
     - Checks EVERY frame for planted-foot sliding (`FOOT_SLIDING`) and sudden position jumps (`POSITION_POP`).
"""

from __future__ import annotations

import math
import re
from typing import Any

import numpy as np

_FLOOR_NAME_RE = re.compile(r"(floor|slab|apron|porch_deck|porch_floor|porch_step|ground|road|lawn|driveway|walkway|tile|asphalt)", re.I)


def _is_magenta(rgb: np.ndarray, tol: int = 8) -> np.ndarray:
    return (rgb[:, :, 0] >= 255 - tol) & (rgb[:, :, 1] <= tol) & (rgb[:, :, 2] >= 255 - tol)


def evaluate_mask_occlusion(
    actor_solo_rgb: np.ndarray,
    scene_id_rgb: np.ndarray,
    id_to_name: dict[str, str],
    allowed_occluders: dict[str, float] | None = None,
    floor_feet_limit: float = 0.015,
    undeclared_limit: float = 0.020,
) -> dict[str, Any]:
    """Evaluate exact pixel-mask occlusion by anatomical band (feet=bottom 12%, face=top 22%, whole body)."""
    solo = np.asarray(actor_solo_rgb, dtype=np.uint8)
    scn = np.asarray(scene_id_rgb, dtype=np.uint8)
    allowed = {k.lower(): float(v) for k, v in (allowed_occluders or {}).items()}

    m_actor = _is_magenta(solo)
    actor_px = int(m_actor.sum())
    if actor_px == 0:
        return {
            "pass": False,
            "actor_pixels": 0,
            "violations": [{"code": "ACTOR_NOT_VISIBLE", "detail": "0 actor pixels in solo mask"}],
            "occluders": {},
        }

    ys = np.where(m_actor.any(axis=1))[0]
    y_top = int(ys[0])
    y_bot = int(ys[-1])
    span_h = max(1, y_bot - y_top + 1)

    feet_y0 = max(y_top, y_bot - max(1, int(round(span_h * 0.12))) + 1)
    face_y1 = min(y_bot, y_top + max(1, int(round(span_h * 0.22))) - 1)

    m_feet = np.zeros_like(m_actor)
    m_feet[feet_y0 : y_bot + 1, :] = m_actor[feet_y0 : y_bot + 1, :]
    m_face = np.zeros_like(m_actor)
    m_face[y_top : face_y1 + 1, :] = m_actor[y_top : face_y1 + 1, :]

    m_vis = _is_magenta(scn) & m_actor
    m_occ = m_actor & (~m_vis)

    feet_total = max(1, int(m_feet.sum()))
    face_total = max(1, int(m_face.sum()))

    # Identify exact occluding objects from unique RGB IDs at occluded pixels
    occ_by_name: dict[str, dict[str, float]] = {}
    if int(m_occ.sum()) > 0:
        occ_colors = scn[m_occ]
        uniq_cols, _ = np.unique(occ_colors, axis=0, return_counts=True)
        for col in uniq_cols:
            r, g, b = int(col[0]), int(col[1]), int(col[2])
            if r == 0 and g == 0 and b == 0:
                continue
            key = f"{r},{g},{b}"
            name = id_to_name.get(key, f"unknown_rgb_{key}")
            col_mask = (scn[:, :, 0] == r) & (scn[:, :, 1] == g) & (scn[:, :, 2] == b) & m_occ
            cnt_all = int(col_mask.sum())
            cnt_feet = int((col_mask & m_feet).sum())
            cnt_face = int((col_mask & m_face).sum())
            prev = occ_by_name.get(name, {"all": 0.0, "feet": 0.0, "face": 0.0})
            prev["all"] += cnt_all / actor_px
            prev["feet"] += cnt_feet / feet_total
            prev["face"] += cnt_face / face_total
            occ_by_name[name] = prev

    violations: list[dict[str, Any]] = []
    floor_feet_frac = 0.0
    for name, fracs in occ_by_name.items():
        low = name.lower()
        is_floor = bool(_FLOOR_NAME_RE.search(low))
        if is_floor:
            floor_feet_frac += fracs["feet"]
            continue

        # Check declared vs undeclared occluders
        matched_cap = None
        for decl_k, cap in allowed.items():
            if decl_k in low:
                matched_cap = cap
                break

        if matched_cap is not None:
            if fracs["all"] > matched_cap:
                violations.append({
                    "code": "DECLARED_OCCLUDER_EXCEEDED",
                    "occluder": name,
                    "detail": f"'{name}' hides {fracs['all']*100:.1f}% of actor (limit {matched_cap*100:.1f}%)",
                })
        else:
            if fracs["feet"] > undeclared_limit or fracs["face"] > undeclared_limit or fracs["all"] > undeclared_limit:
                violations.append({
                    "code": "UNDECLARED_OCCLUDER",
                    "occluder": name,
                    "detail": f"undeclared '{name}' hides feet={fracs['feet']*100:.1f}%, face={fracs['face']*100:.1f}%, whole={fracs['all']*100:.1f}% (limit {undeclared_limit*100:.1f}%)",
                })

    if floor_feet_frac > floor_feet_limit:
        violations.append({
            "code": "FEET_CLIPPED",
            "occluder": "floor",
            "detail": f"floor hides {floor_feet_frac*100:.2f}% of bottom-12% feet (limit {floor_feet_limit*100:.2f}%)",
        })

    return {
        "pass": len(violations) == 0,
        "actor_pixels": actor_px,
        "feet_pixels": int(m_feet.sum()),
        "face_pixels": int(m_face.sum()),
        "floor_feet_occluded_frac": round(floor_feet_frac, 4),
        "occluders": {k: {bk: round(bv, 4) for bk, bv in v.items()} for k, v in occ_by_name.items()},
        "violations": violations,
    }


def evaluate_fx_bleed(
    no_fx_rgb: np.ndarray,
    with_fx_rgb: np.ndarray,
    actor_solo_rgb: np.ndarray,
    luma_delta_thresh: float = 12.0,
    max_face_frac: float = 0.05,
    max_body_frac: float = 0.20,
) -> dict[str, Any]:
    """Compare rendered frame with FX off vs on strictly inside actor mask M_actor."""
    a = np.asarray(no_fx_rgb, dtype=np.float32)
    b = np.asarray(with_fx_rgb, dtype=np.float32)
    solo = np.asarray(actor_solo_rgb, dtype=np.uint8)
    m_actor = _is_magenta(solo)
    actor_px = int(m_actor.sum())
    if actor_px == 0:
        return {"pass": False, "violations": [{"code": "ACTOR_NOT_VISIBLE", "detail": "0 actor pixels"}]}

    ys = np.where(m_actor.any(axis=1))[0]
    y_top, y_bot = int(ys[0]), int(ys[-1])
    span_h = max(1, y_bot - y_top + 1)
    face_y1 = min(y_bot, y_top + max(1, int(round(span_h * 0.22))) - 1)
    m_face = np.zeros_like(m_actor)
    m_face[y_top : face_y1 + 1, :] = m_actor[y_top : face_y1 + 1, :]

    luma_a = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
    luma_b = 0.2126 * b[:, :, 0] + 0.7152 * b[:, :, 1] + 0.0722 * b[:, :, 2]
    shifted = np.abs(luma_b - luma_a) > luma_delta_thresh

    body_frac = float((shifted & m_actor).sum()) / max(1, actor_px)
    face_frac = float((shifted & m_face).sum()) / max(1, int(m_face.sum()))

    violations: list[dict[str, Any]] = []
    if face_frac > max_face_frac or body_frac > max_body_frac:
        violations.append({
            "code": "FX_WASHING_ACTOR",
            "detail": f"FX shifts face={face_frac*100:.1f}% (max {max_face_frac*100:.0f}%), body={body_frac*100:.1f}% (max {max_body_frac*100:.0f}%)",
        })
    return {
        "pass": len(violations) == 0,
        "face_shifted_frac": round(face_frac, 4),
        "body_shifted_frac": round(body_frac, 4),
        "violations": violations,
    }


def evaluate_motion_telemetry(
    sampled_frames: list[dict[str, Any]],
    max_step_m: float = 0.55,
    max_idle_slide_mps: float = 0.12,
) -> dict[str, Any]:
    """Check pose/position data on EVERY frame for planted-foot sliding and sudden position pops."""
    if not sampled_frames:
        return {"pass": False, "frames_checked": 0, "violations": [{"code": "MOTION_ZERO_FRAMES", "detail": "0 frames"}]}

    violations: list[dict[str, Any]] = []
    loco_poses = {"walk", "walk_3q", "door_open_step", "run", "walk_carry", "walk_sneak", "climb", "gasp_recoil"}

    for i in range(1, len(sampled_frames)):
        prev_f = sampled_frames[i - 1]
        cur_f = sampled_frames[i]
        # Only compare consecutive frames inside the SAME shot (cuts are allowed to jump!)
        if prev_f.get("shotId") != cur_f.get("shotId"):
            continue
        dt = max(1e-4, float(cur_f["t"]) - float(prev_f["t"]))
        for aid, cur_a in (cur_f.get("actors") or {}).items():
            prev_a = (prev_f.get("actors") or {}).get(aid)
            if not prev_a:
                continue
            p0 = prev_a["pos"]
            p1 = cur_a["pos"]
            dist = math.hypot(p1[0] - p0[0], p1[2] - p0[2])
            dy = abs(p1[1] - p0[1])
            step_3d = math.sqrt(dist * dist + dy * dy)
            if step_3d > max_step_m:
                violations.append({
                    "code": "POSITION_POP",
                    "shot_id": cur_f.get("shotId"),
                    "actor": aid,
                    "t": cur_f["t"],
                    "detail": f"sudden jump {step_3d:.3f}m in {dt:.3f}s (max {max_step_m}m)",
                })
            speed_xz = dist / dt
            pose = str(cur_a.get("pose", "idle")).lower()
            if pose not in loco_poses and speed_xz > max_idle_slide_mps:
                violations.append({
                    "code": "FOOT_SLIDING",
                    "shot_id": cur_f.get("shotId"),
                    "actor": aid,
                    "t": cur_f["t"],
                    "detail": f"planted pose '{pose}' sliding at {speed_xz:.2f} m/s (max {max_idle_slide_mps} m/s)",
                })

    return {
        "pass": len(violations) == 0,
        "frames_checked": len(sampled_frames),
        "violations": violations,
    }
