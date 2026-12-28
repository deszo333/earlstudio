"""Engine v6 (M2) — Fault-Injection / Mutation Test Suite.

Proves every M2 gate passes on clean inputs AND fails for the exact right reason on mutants:
  - Sink-feet ladder (0.005, 0.01, 0.02, 0.05) -> records smallest caught + asserts FEET_CLIPPED
  - Unique-ID undeclared occluder -> UNDECLARED_OCCLUDER naming exact mesh
  - Declared occluder cap -> PASS under cap, DECLARED_OCCLUDER_EXCEEDED over cap
  - Dust in front of legs -> FX_WASHING_ACTOR
  - Per-frame motion telemetry -> FOOT_SLIDING & POSITION_POP
  - Unapproved generated hero PNG -> UNAPPROVED_HERO_ASSET
  - Blind Vision-Critic -> CRITIC_DECOY_PASSED_VOID, VISION_CRITIC_SCRIPT_MISMATCH, VISION_CRITIC_CRAFT_FAIL
  - Approval Hash Lock -> APPROVAL_HASH_MISMATCH on 1-byte post-approval edit

Run:
    python tests/test_m2_gates.py
"""

from __future__ import annotations

import json
import shutil
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from approval_lock import verify_approval_lock, write_approval_lock  # noqa: E402
from prep_hero_asset import normalize_hero_png, validate_hero_asset_meta  # noqa: E402
from qa_mask_occlusion import (  # noqa: E402
    evaluate_fx_bleed,
    evaluate_mask_occlusion,
    evaluate_motion_telemetry,
)
from qa_vision_critic import evaluate_critic_batch  # noqa: E402


def _make_actor_mask(h: int = 200, w: int = 120, y0: int = 20, y1: int = 180, x0: int = 40, x1: int = 80) -> np.ndarray:
    img = np.zeros((h, w, 3), dtype=np.uint8)
    img[y0:y1, x0:x1] = [255, 0, 255]  # pure magenta actor
    return img


def run_all() -> None:
    passed = 0

    def _assert(cond: bool, name: str, detail: str = "") -> None:
        nonlocal passed
        if not cond:
            raise AssertionError(f"M2 MUTATION TEST FAILED [{name}]: {detail}")
        passed += 1
        print(f"  [PASS] {name}")

    print("=== M2 Unique-ID Mask Occlusion & Sink-Feet Ladder ===")
    solo = _make_actor_mask()  # actor height = 160px (y=20..179), bottom 12% feet = 19px (y=161..179)
    floor_rgb = [40, 90, 140]
    box_rgb = [180, 60, 45]
    rail_rgb = [70, 175, 95]
    id_map = {
        f"{floor_rgb[0]},{floor_rgb[1]},{floor_rgb[2]}": "garage_interior_slab",
        f"{box_rgb[0]},{box_rgb[1]},{box_rgb[2]}": "cardboard_rts_box",
        f"{rail_rgb[0]},{rail_rgb[1]},{rail_rgb[2]}": "porch_rail_front",
    }

    # Clean scene: floor sits strictly below actor (y >= 180)
    scn_clean = solo.copy()
    scn_clean[180:, :] = floor_rgb
    res_clean = evaluate_mask_occlusion(solo, scn_clean, id_map)
    _assert(res_clean["pass"], "clean_grounding_passes", str(res_clean["violations"]))

    # Sink-feet ladder: 0.005, 0.01, 0.02, 0.05 of actor height (160px -> 1, 2, 3, 8 px)
    caught_sinks = []
    for sink_frac in (0.005, 0.01, 0.02, 0.05):
        sink_px = max(1, int(round(160 * sink_frac)))
        scn_sunk = solo.copy()
        scn_sunk[180 - sink_px :, :] = floor_rgb
        r = evaluate_mask_occlusion(solo, scn_sunk, id_map)
        if not r["pass"] and any(v["code"] == "FEET_CLIPPED" for v in r["violations"]):
            caught_sinks.append(sink_frac)
    print(f"  [INFO] Sink-feet ladder caught at: {caught_sinks} (smallest={caught_sinks[0] if caught_sinks else None})")
    _assert(0.01 in caught_sinks and 0.02 in caught_sinks and 0.05 in caught_sinks, "mutant_sink_feet_ladder_caught", str(caught_sinks))

    # Undeclared occluder (cardboard box slicing lower torso/feet)
    scn_box = scn_clean.copy()
    scn_box[120:175, 45:75] = box_rgb
    r_box = evaluate_mask_occlusion(solo, scn_box, id_map)
    _assert(
        not r_box["pass"]
        and any(v["code"] == "UNDECLARED_OCCLUDER" and v.get("occluder") == "cardboard_rts_box" for v in r_box["violations"]),
        "mutant_undeclared_occluder_named",
        str(r_box["violations"]),
    )

    # Declared occluder (porch_rail: 0.45) -> PASS at 30%, FAIL at 55%
    scn_rail_ok = scn_clean.copy()
    scn_rail_ok[132:180, 40:80] = rail_rgb  # 48/160 = 30%
    r_rail_ok = evaluate_mask_occlusion(solo, scn_rail_ok, id_map, allowed_occluders={"porch_rail": 0.45})
    _assert(r_rail_ok["pass"], "declared_occluder_within_limit_passes", str(r_rail_ok["violations"]))

    scn_rail_bad = scn_clean.copy()
    scn_rail_bad[92:180, 40:80] = rail_rgb  # 88/160 = 55% > 45%
    r_rail_bad = evaluate_mask_occlusion(solo, scn_rail_bad, id_map, allowed_occluders={"porch_rail": 0.45})
    _assert(
        not r_rail_bad["pass"] and any(v["code"] == "DECLARED_OCCLUDER_EXCEEDED" for v in r_rail_bad["violations"]),
        "mutant_declared_occluder_exceeded_caught",
        str(r_rail_bad["violations"]),
    )

    print("\n=== M2 FX-Bleed & Per-Frame Motion Telemetry ===")
    no_fx = np.full((200, 120, 3), 70, dtype=np.uint8)
    with_fx_clean = no_fx.copy()
    with_fx_clean[:, :30] = 160  # FX strictly outside actor mask!
    r_fx_ok = evaluate_fx_bleed(no_fx, with_fx_clean, solo)
    _assert(r_fx_ok["pass"], "clean_fx_outside_actor_passes", str(r_fx_ok["violations"]))

    with_fx_wash = no_fx.copy()
    with_fx_wash[100:180, 40:80] = 140  # Dust cloud washing 50% of actor's legs/torso!
    r_fx_bad = evaluate_fx_bleed(no_fx, with_fx_wash, solo)
    _assert(
        not r_fx_bad["pass"] and any(v["code"] == "FX_WASHING_ACTOR" for v in r_fx_bad["violations"]),
        "mutant_dust_in_front_of_legs_caught",
        str(r_fx_bad["violations"]),
    )

    # Motion telemetry: clean walk + shot cut PASS; teleport -> POSITION_POP; idle sliding -> FOOT_SLIDING
    clean_frames = [
        {"t": 0.00, "shotId": "S01", "actors": {"n": {"pos": [0.0, 0.0, 1.0], "pose": "walk"}}},
        {"t": 0.04, "shotId": "S01", "actors": {"n": {"pos": [0.04, 0.0, 1.0], "pose": "walk"}}},
        {"t": 0.08, "shotId": "S02", "actors": {"n": {"pos": [3.0, 0.0, -2.0], "pose": "idle"}}},
        {"t": 0.12, "shotId": "S02", "actors": {"n": {"pos": [3.0, 0.0, -2.0], "pose": "idle"}}},
    ]
    _assert(evaluate_motion_telemetry(clean_frames)["pass"], "clean_motion_telemetry_passes")

    pop_frames = [
        {"t": 0.00, "shotId": "S01", "actors": {"n": {"pos": [0.0, 0.0, 1.0], "pose": "walk"}}},
        {"t": 0.04, "shotId": "S01", "actors": {"n": {"pos": [0.95, 0.0, 1.0], "pose": "walk"}}},
    ]
    r_pop = evaluate_motion_telemetry(pop_frames)
    _assert(not r_pop["pass"] and any(v["code"] == "POSITION_POP" for v in r_pop["violations"]), "mutant_position_pop_caught")

    slide_frames = [
        {"t": 0.00, "shotId": "S01", "actors": {"n": {"pos": [0.0, 0.0, 1.0], "pose": "idle"}}},
        {"t": 0.04, "shotId": "S01", "actors": {"n": {"pos": [0.05, 0.0, 1.0], "pose": "idle"}}},
    ]
    r_slide = evaluate_motion_telemetry(slide_frames)
    _assert(not r_slide["pass"] and any(v["code"] == "FOOT_SLIDING" for v in r_slide["violations"]), "mutant_foot_sliding_caught")

    print("\n=== M2 Hero Asset Gate, Blind Vision-Critic & Approval Hash Lock ===")
    tmp_dir = Path(tempfile.mkdtemp(prefix="earl_m2_test_"))
    try:
        # Hero PNG normalization + human approval gate
        src_png = tmp_dir / "raw_hand.png"
        arr = np.zeros((320, 320, 4), dtype=np.uint8)
        arr[20:300, 20:300] = [140, 95, 70, 255]
        Image.fromarray(arr, mode="RGBA").save(src_png)
        meta = normalize_hero_png(src_png, tmp_dir / "out_assets", "horror_hand_v1")
        r_unapp = validate_hero_asset_meta(meta)
        _assert(
            not r_unapp["pass"] and any(v["code"] == "UNAPPROVED_HERO_ASSET" for v in r_unapp["violations"]),
            "mutant_unapproved_hero_asset_blocked",
        )
        meta["approvedByHuman"] = True
        _assert(validate_hero_asset_meta(meta)["pass"], "human_approved_hero_asset_passes")

        # Blind Vision-Critic: clean pass + decoy void + swapped script + gray-box craft fail
        clean_batch = evaluate_critic_batch(
            shot_judgments=[{
                "shot_id": "S04",
                "blind_description": "A heavy cardboard shipping box with a red RETURN TO SENDER stamp on a dim concrete porch",
                "must_see": ["box", "red", "stamp", "porch"],
                "craft_pass": True, "expression_pass": True, "composition_pass": True, "continuity_pass": True,
                "repair_attempt": 0,
            }],
            decoy_judgments=[{"id": "decoy_bad_prop", "craft_pass": False, "script_match_pass": False}],
        )
        _assert(clean_batch["pass"], "clean_vision_critic_batch_passes", str(clean_batch["violations"]))

        decoy_pass_batch = evaluate_critic_batch(
            shot_judgments=[{"shot_id": "S04", "craft_pass": True}],
            decoy_judgments=[{"id": "decoy_bad_prop", "craft_pass": True, "script_match_pass": True}],
        )
        _assert(
            not decoy_pass_batch["pass"] and any(v["code"] == "CRITIC_DECOY_PASSED_VOID" for v in decoy_pass_batch["violations"]),
            "mutant_critic_decoy_passed_voids_run",
        )

        swapped_script = evaluate_critic_batch(
            shot_judgments=[{
                "shot_id": "S04",
                "blind_description": "Two smiling people waving on a sunny street",
                "must_see": ["cardboard", "stamp", "dark", "porch"],
                "craft_pass": True,
            }],
            decoy_judgments=[{"id": "decoy", "craft_pass": False, "script_match_pass": False}],
        )
        _assert(
            not swapped_script["pass"] and any(v["code"] == "VISION_CRITIC_SCRIPT_MISMATCH" for v in swapped_script["violations"]),
            "mutant_swapped_must_see_caught",
        )

        gray_box = evaluate_critic_batch(
            shot_judgments=[{
                "shot_id": "S04",
                "craft_pass": False,
                "marked_region": [0.2, 0.4, 0.8, 0.8],
                "evidence": "hero box replaced with flat gray placeholder rectangle",
            }],
            decoy_judgments=[{"id": "decoy", "craft_pass": False, "script_match_pass": False}],
        )
        _assert(
            not gray_box["pass"] and any(v["code"] == "VISION_CRITIC_CRAFT_FAIL" for v in gray_box["violations"]),
            "mutant_gray_box_prop_caught",
        )

        # Approval Hash Lock: lock -> PASS; edit 1 byte -> APPROVAL_HASH_MISMATCH
        ep_tmp = tmp_dir / "ep_lock_test"
        (ep_tmp / "voice").mkdir(parents=True)
        (ep_tmp / "episode.json").write_text(json.dumps({"id": "ep_test", "shots": [{"id": "S01"}]}), encoding="utf-8")
        (ep_tmp / "voice" / "timings.json").write_text('{"duration": 10.0}', encoding="utf-8")
        write_approval_lock(ep_tmp, repo_root=tmp_dir)
        _assert(verify_approval_lock(ep_tmp, repo_root=tmp_dir)["pass"], "clean_approval_lock_passes")

        (ep_tmp / "episode.json").write_text(json.dumps({"id": "ep_test", "shots": [{"id": "S01", "tampered": True}]}), encoding="utf-8")
        r_tamper = verify_approval_lock(ep_tmp, repo_root=tmp_dir)
        _assert(
            not r_tamper["pass"] and any(v["code"] == "APPROVAL_HASH_MISMATCH" for v in r_tamper["violations"]),
            "mutant_post_approval_tamper_blocked",
            str(r_tamper["violations"]),
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

    print(f"\n[M2 MUTATION SUITE] ALL {passed}/{passed} CHECKS PASSED!")


if __name__ == "__main__":
    run_all()
