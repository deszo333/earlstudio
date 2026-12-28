"""Engine v6 (M1) — Fault-Injection / Mutation Test Suite for Canary & Audio Gates.

Every M1 gate MUST prove:
  1. Clean case PASSES.
  2. Each injected mutant FAILS with the exact expected violation code.
  3. Zero shots / skipped checks ALWAYS FAIL (zero-trust reporting).

Run:
    python tests/test_m1_gates.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from canary_gate import evaluate_canary_frame, evaluate_canary_suite  # noqa: E402
from qa_audio_audit import check_m1_audio_rules  # noqa: E402


def _make_textured_frame(mean_val: float, spread: float = 28.0, h: int = 192, w: int = 108) -> np.ndarray:
    rng = np.random.default_rng(42)
    base = np.full((h, w, 3), mean_val, dtype=np.float32)
    noise = rng.normal(0.0, spread, size=(h, w, 3)).astype(np.float32)
    return np.clip(base + noise, 0.0, 255.0)


def _clean_audio_fixture() -> tuple[dict, dict, dict, float]:
    episode = {
        "id": "ep_test_m1",
        "genre": "psychological_horror",
        "shots": [
            {"id": "S01", "start": 0.0, "end": 15.0, "music_mood": "dark_ambient_03", "lightingPreset": "dusk_amber_indigo"},
            {"id": "S02", "start": 15.0, "end": 30.0, "music_mood": "dark_ambient_03", "lightingPreset": "dark_attic", "darkRoom": True},
        ],
        "sfx_cues": [
            # Breath gap is between 4.00s and 4.60s -> 4.30s is cleanly inside the gap!
            {"type": "sfx_crack", "time": 4.30, "tier": "motif"},
        ],
    }
    timings = {
        "duration": 30.0,
        "words": [
            {"word": "Bumagsak", "start": 3.40, "end": 4.00},
            {"word": "ito", "start": 4.60, "end": 5.00},
        ],
    }
    cue_report = {"normalization_type": "linear"}
    return episode, timings, cue_report, 30.01


def run_all() -> None:
    passed = 0

    def _assert(cond: bool, name: str, detail: str = "") -> None:
        nonlocal passed
        if not cond:
            raise AssertionError(f"MUTATION TEST FAILED [{name}]: {detail}")
        passed += 1
        print(f"  [PASS] {name}")

    print("=== M1 Canary Gate Clean + Mutation Tests ===")
    # Clean daylight, dusk, dark_horror
    day_img = _make_textured_frame(135.0, 26.0)
    dusk_img = _make_textured_frame(58.0, 18.0)
    dark_img = _make_textured_frame(25.0, 12.0)

    r_day = evaluate_canary_frame(day_img, {"id": "S01", "lightingPreset": "golden_afternoon"}, ref_img=day_img)
    r_dusk = evaluate_canary_frame(dusk_img, {"id": "S02", "lightingPreset": "dusk_amber_indigo"}, ref_img=dusk_img)
    r_dark = evaluate_canary_frame(dark_img, {"id": "S03", "lightingPreset": "dark_attic", "darkRoom": True}, ref_img=dark_img)
    suite_ok = evaluate_canary_suite([r_day, r_dusk, r_dark], expected_shot_count=3)
    _assert(suite_ok["pass"], "clean_canary_suite_passes", str(suite_ok["violations"]))

    # Mutant 1: Whiteout blowout (>25% luma > 250)
    white_img = _make_textured_frame(120.0, 20.0)
    white_img[20:170, 10:98, :] = 255.0
    r_white = evaluate_canary_frame(white_img, {"id": "S06", "lightingPreset": "dusk_amber_indigo"})
    codes_w = {v["code"] for v in r_white["violations"]}
    _assert(not r_white["pass"] and "CANARY_WHITEOUT" in codes_w, "mutant_whiteout_caught", str(codes_w))

    # Mutant 2: Blackout on daylight preset (mean < 15) vs intentional dark horror (mean=25 PASSES)
    black_img = _make_textured_frame(6.0, 4.0)
    r_black = evaluate_canary_frame(black_img, {"id": "S02b", "lightingPreset": "golden_afternoon"})
    codes_b = {v["code"] for v in r_black["violations"]}
    _assert(not r_black["pass"] and "CANARY_BLACKOUT" in codes_b, "mutant_daylight_blackout_caught", str(codes_b))
    _assert(r_dark["pass"], "intentional_dark_horror_still_passes", str(r_dark["violations"]))

    # Mutant 3: Flat blank / NaN / context-lost frame (std < 2.5)
    flat_img = np.full((192, 108, 3), 80.0, dtype=np.float32)
    r_flat = evaluate_canary_frame(flat_img, {"id": "S07", "lightingPreset": "dusk_amber_indigo"})
    codes_f = {v["code"] for v in r_flat["violations"]}
    _assert(not r_flat["pass"] and "CANARY_FLAT_FRAME" in codes_f, "mutant_flat_frame_caught", str(codes_f))

    # Mutant 4: Parity divergence vs reference
    shifted_img = _make_textured_frame(195.0, 20.0)
    r_par = evaluate_canary_frame(shifted_img, {"id": "S01", "lightingPreset": "golden_afternoon"}, ref_img=day_img)
    codes_p = {v["code"] for v in r_par["violations"]}
    _assert(not r_par["pass"] and "CANARY_PARITY_DIVERGENCE" in codes_p, "mutant_parity_divergence_caught", str(codes_p))

    # Mutant 5: Zero shots & incomplete suite
    s_zero = evaluate_canary_suite([], expected_shot_count=3)
    _assert(not s_zero["pass"] and any(v["code"] == "CANARY_ZERO_SHOTS" for v in s_zero["violations"]), "mutant_canary_zero_shots_fails")
    s_inc = evaluate_canary_suite([r_day], expected_shot_count=3)
    _assert(not s_inc["pass"] and any(v["code"] == "CANARY_INCOMPLETE" for v in s_inc["violations"]), "mutant_canary_incomplete_fails")

    print("\n=== M1 Audio Gate Clean + Mutation Tests ===")
    ep, tm, cr, dur = _clean_audio_fixture()
    res_clean = check_m1_audio_rules(ep, tm, cr, dur)
    _assert(res_clean["pass"], "clean_m1_audio_passes", str(res_clean["violations"]))

    # Mutant 6a: Unapproved track ('warm_hope' acoustic guitar) in psychological_horror
    ep_m6a, tm, cr, dur = _clean_audio_fixture()
    ep_m6a["shots"][0]["music_mood"] = "warm_hope"
    res_m6a = check_m1_audio_rules(ep_m6a, tm, cr, dur)
    _assert(
        not res_m6a["pass"] and any(v["code"] == "AUDIO_GENRE_VIOLATION" for v in res_m6a["violations"]),
        "mutant_unapproved_guitar_caught",
        str(res_m6a["violations"]),
    )

    # Mutant 6b: Approved track from wrong genre ('sad_piano_loop' is grounded_drama only)
    ep_m6b, tm, cr, dur = _clean_audio_fixture()
    ep_m6b["shots"][0]["music_mood"] = "sad_piano_loop"
    res_m6b = check_m1_audio_rules(ep_m6b, tm, cr, dur)
    _assert(
        not res_m6b["pass"] and any(v["code"] == "AUDIO_GENRE_VIOLATION" for v in res_m6b["violations"]),
        "mutant_wrong_genre_track_caught",
        str(res_m6b["violations"]),
    )

    # Mutant 7: > 2 distinct music beds in < 90s episode
    ep_m7, tm, cr, dur = _clean_audio_fixture()
    ep_m7["shots"].append({"id": "S03", "start": 20.0, "end": 30.0, "music_mood": "horror_drone_01"})
    ep_m7["shots"][1]["music_mood"] = "suspense_01"
    res_m7 = check_m1_audio_rules(ep_m7, tm, cr, dur)
    _assert(
        not res_m7["pass"] and any(v["code"] == "AUDIO_BED_COUNT_EXCEEDED" for v in res_m7["violations"]),
        "mutant_too_many_beds_caught",
        str(res_m7["violations"]),
    )

    # Mutant 8: Motif SFX hit placed squarely on top of a spoken word (3.70s inside 3.40..4.00s)
    ep_m8, tm, cr, dur = _clean_audio_fixture()
    ep_m8["sfx_cues"][0]["time"] = 3.70
    res_m8 = check_m1_audio_rules(ep_m8, tm, cr, dur)
    _assert(
        not res_m8["pass"] and any(v["code"] == "SFX_ON_SPEECH" for v in res_m8["violations"]),
        "mutant_motif_sfx_on_speech_caught",
        str(res_m8["violations"]),
    )

    # Mutant 9: Non-linear loudnorm (dynamic mode pumping silences)
    ep_m9, tm, cr_dyn, dur = _clean_audio_fixture()
    cr_dyn["normalization_type"] = "dynamic"
    res_m9 = check_m1_audio_rules(ep_m9, tm, cr_dyn, dur)
    _assert(
        not res_m9["pass"] and any(v["code"] == "LOUDNORM_NOT_LINEAR" for v in res_m9["violations"]),
        "mutant_dynamic_loudnorm_caught",
        str(res_m9["violations"]),
    )

    # Mutant 10: Mixed audio duration off by 0.25s (> 0.05s tolerance)
    ep_m10, tm, cr, _ = _clean_audio_fixture()
    res_m10 = check_m1_audio_rules(ep_m10, tm, cr, 30.25)
    _assert(
        not res_m10["pass"] and any(v["code"] == "AUDIO_DURATION_MISMATCH" for v in res_m10["violations"]),
        "mutant_audio_duration_mismatch_caught",
        str(res_m10["violations"]),
    )

    # Mutant 11: Zero shots in episode
    ep_m11, tm, cr, dur = _clean_audio_fixture()
    ep_m11["shots"] = []
    res_m11 = check_m1_audio_rules(ep_m11, tm, cr, dur)
    _assert(
        not res_m11["pass"] and any(v["code"] == "AUDIO_ZERO_SHOTS" for v in res_m11["violations"]),
        "mutant_audio_zero_shots_fails",
        str(res_m11["violations"]),
    )

    print(f"\n[M1 MUTATION SUITE] ALL {passed}/{passed} CHECKS PASSED!")


if __name__ == "__main__":
    run_all()
