"""Engine v6 (M3) — Declarative DSL, Sandboxed Beat & Determinism Mutation Test Suite.

Proves every M3 gate passes on clean declarative episodes & sandboxed beats AND fails
with exact violation codes on injected mutants.

Run:
    python tests/test_m3_gates.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from validate_episode_dsl import (  # noqa: E402
    check_beat_determinism,
    load_all_theme_slots,
    validate_beat_module_source,
    validate_declarative_episode,
)


def _clean_declarative_episode() -> dict:
    return {
        "id": "ep_v6_clean",
        "genre": "psychological_horror",
        "shots": [
            {
                "id": "S01",
                "type": "standard",
                "template": "suburban_two_shot_gate",
                "lightingPreset": "golden_afternoon",
                "actors": {
                    "kuya_dan": {"slot": "gate_left", "pose": "wave"},
                    "narrator": {"slot": "gate_right", "pose": "idle"},
                },
            },
            {
                "id": "S02",
                "type": "standard",
                "template": "porch_reveal_push_in",
                "lightingPreset": "dusk_amber_indigo",
                "actors": {"narrator": {"slot": "porch_center", "pose": "idle"}},
            },
            {
                "id": "S03",
                "type": "standard",
                "template": "street_carry_track",
                "lightingPreset": "dusk_amber_indigo",
                "actors": {"narrator": {"slot": "street_crosswalk_start", "toSlot": "street_crosswalk_end", "pose": "walk_carry"}},
            },
            {
                "id": "S04",
                "type": "custom_3d",
                "lightingPreset": "dark_attic",
                "beatModule": "beats/_example_beat.js",
            },
        ],
    }


def run_all() -> None:
    passed = 0

    def _assert(cond: bool, name: str, detail: str = "") -> None:
        nonlocal passed
        if not cond:
            raise AssertionError(f"M3 MUTATION TEST FAILED [{name}]: {detail}")
        passed += 1
        print(f"  [PASS] {name}")

    print("=== M3 Declarative DSL & Staging Slot Tests ===")
    slots = load_all_theme_slots(ROOT_DIR)
    _assert(len(slots) >= 10, "theme_slots_loaded", f"got {len(slots)}")

    # Golden templates JSON integrity
    tpl_data = json.loads((ROOT_DIR / "modes/2.5d/templates/golden_templates.json").read_text(encoding="utf-8"))
    _assert(len(tpl_data.get("templates", [])) >= 5, "golden_templates_seeded")

    # Clean declarative episode passes
    r_clean = validate_declarative_episode(_clean_declarative_episode(), repo_root=ROOT_DIR)
    _assert(r_clean["pass"], "clean_declarative_episode_passes", str(r_clean["violations"]))

    # Mutant 1: Raw Y / pos without slot
    ep1 = _clean_declarative_episode()
    ep1["shots"][0]["actors"]["narrator"] = {"pos": [0.5, 0.22, -1.0], "pose": "idle"}
    r1 = validate_declarative_episode(ep1, repo_root=ROOT_DIR)
    _assert(not r1["pass"] and any(v["code"] == "DSL_RAW_Y_FORBIDDEN" for v in r1["violations"]), "mutant_raw_y_forbidden_caught")

    # Mutant 2: Unknown staging slot
    ep2 = _clean_declarative_episode()
    ep2["shots"][0]["actors"]["narrator"] = {"slot": "floating_roof_magic", "pose": "idle"}
    r2 = validate_declarative_episode(ep2, repo_root=ROOT_DIR)
    _assert(not r2["pass"] and any(v["code"] == "DSL_UNKNOWN_SLOT" for v in r2["violations"]), "mutant_unknown_slot_caught")

    # Mutant 3: Invalid lighting preset
    ep3 = _clean_declarative_episode()
    ep3["shots"][1]["lightingPreset"] = "neon_disco_rave"
    r3 = validate_declarative_episode(ep3, repo_root=ROOT_DIR)
    _assert(not r3["pass"] and any(v["code"] == "DSL_INVALID_PRESET" for v in r3["violations"]), "mutant_invalid_preset_caught")

    # Mutant 4: Duplicate template within same Part
    ep4 = _clean_declarative_episode()
    ep4["shots"][1]["template"] = "suburban_two_shot_gate"
    r4 = validate_declarative_episode(ep4, repo_root=ROOT_DIR)
    _assert(not r4["pass"] and any(v["code"] == "DSL_DUPLICATE_TEMPLATE" for v in r4["violations"]), "mutant_duplicate_template_caught")

    # Mutant 5: Escape-hatch quota exceeded (>30%)
    ep5 = _clean_declarative_episode()
    ep5["shots"][2] = {"id": "S03", "type": "insert_2d", "beatModule": "beats/_example_beat.js"}  # 2/4 = 50% > 30%
    r5 = validate_declarative_episode(ep5, repo_root=ROOT_DIR)
    _assert(not r5["pass"] and any(v["code"] == "DSL_ESCAPE_HATCH_QUOTA" for v in r5["violations"]), "mutant_escape_hatch_quota_caught")

    print("\n=== M3 Sandboxed Beat & Determinism Tests ===")
    ex_src = (ROOT_DIR / "modes/2.5d/engine/web/episodes/beats/_example_beat.js").read_text(encoding="utf-8")
    _assert(validate_beat_module_source(ex_src, "_example_beat.js")["pass"], "clean_example_beat_passes")

    # Mutant 6: Beat > 150 LOC
    long_src = "\n".join(["const x = 1;"] * 165)
    r6 = validate_beat_module_source(long_src, "bloated_beat.js")
    _assert(not r6["pass"] and any(v["code"] == "BEAT_TOO_LONG" for v in r6["violations"]), "mutant_beat_too_long_caught")

    # Mutant 7: Beat uses forbidden globals (document., Math.random(), scene.add)
    bad_src = "export default { evaluate() { document.getElementById('grade').style.opacity = Math.random(); scene.add(x); } };"
    r7 = validate_beat_module_source(bad_src, "rogue_beat.js")
    _assert(not r7["pass"] and any(v["code"] == "BEAT_FORBIDDEN_GLOBAL" for v in r7["violations"]), "mutant_beat_forbidden_global_caught")

    # Mutant 8: Beat determinism (p=0.3 -> 0.9 -> 0.3)
    img_a = np.full((64, 64, 3), 100, dtype=np.uint8)
    _assert(check_beat_determinism(img_a, img_a.copy())["pass"], "clean_beat_determinism_passes")
    img_drift = img_a.copy()
    img_drift[10:40, 10:40] = 140
    r8 = check_beat_determinism(img_a, img_drift)
    _assert(not r8["pass"] and any(v["code"] == "BEAT_NONDETERMINISTIC" for v in r8["violations"]), "mutant_beat_nondeterministic_caught")

    print(f"\n[M3 MUTATION SUITE] ALL {passed}/{passed} CHECKS PASSED!")


if __name__ == "__main__":
    run_all()
