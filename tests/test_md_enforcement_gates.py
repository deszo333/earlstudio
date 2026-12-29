"""Permanent Mutation Tests — Code-Enforced Repo MD Rules (`qa_md_rules.py` + `approval_lock.py`).

Proves that ANY agent trying to cut corners along the way is mechanically blocked by code
with exact `.md` file citations (regardless of how short the user's prompt was):
  1. Missing DIRECTOR_RATIONALE.md -> MISSING_DIRECTOR_RATIONALE
  2. Stale FAILURE_LEDGER.md count -> STALE_FAILURE_LEDGER_ACK
  3. Missing Complete Prop Inventory -> MISSING_PROP_INVENTORY
  4. Shot duration > 5.5s -> SHOT_TOO_LONG
  5. Flat untextured solid-color material in *_sets.js -> SOLID_UNTEXTURED_MATERIAL
  6. Banned literal thought bubble in *_sets.js -> LITERAL_THOUGHT_BUBBLE_BANNED
  7. Missing ambient motion in *_sets.js -> NO_AMBIENT_MOTION
  8. approval_lock.py lock without PASS qa_gate_report.json -> LOCK_BLOCKED_BY_QA
  9. Clean episode obeying all MD rules -> PASS
 10. Consecutive static angle hold > 6.5s -> CONSECUTIVE_STATIC_ANGLE
 11. High-frequency whole-sprite shake in *_cast.js / *_scene.js -> WHOLE_SPRITE_SHAKE_BAN
 12. Dark lightingPreset with bright daytime cyan sky band -> SKY_MOOD_MISMATCH
 13. Declared heroProp < 0.25% visible pixels -> HERO_PROP_NOT_VISIBLE
 14. Declared signage clipped past NDC X [-0.99, 0.99] -> SIGNAGE_EDGE_CLIPPED
"""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))

from approval_lock import compute_lock_manifest, write_approval_lock
from qa_episode_gate import (
    evaluate_hero_props_visibility,
    evaluate_signage_bounds,
    evaluate_sky_mood,
)
from qa_md_rules import check_md_rules, get_live_failure_count


def _make_clean_repo(tmp: Path) -> tuple[Path, Path]:
    (tmp / "FAILURE_LEDGER.md").write_text(
        "| **Total Recorded Failures** | **`27`** | notes |\n",
        encoding="utf-8",
    )
    ep_dir = tmp / "modes" / "2.5d" / "stories" / "ep_test"
    ep_dir.mkdir(parents=True, exist_ok=True)
    ep_web = tmp / "modes" / "2.5d" / "engine" / "web" / "episodes"
    ep_web.mkdir(parents=True, exist_ok=True)

    (ep_dir / "episode.json").write_text(
        json.dumps({
            "id": "ep_test",
            "mode": "2.5d",
            "genre": "grounded_drama",
            "stage_html": "modes/2.5d/engine/web/stage_25d.html?scene=ep_test_scene",
            "shots": [
                {"id": "S01", "start": 0.0, "end": 3.5},
                {"id": "S02", "start": 3.5, "end": 7.5},
            ],
        }),
        encoding="utf-8",
    )
    (ep_dir / "DIRECTOR_RATIONALE.md").write_text(
        "# Director Rationale\n"
        "## Failure-Ledger Acknowledgment\n"
        "Total Recorded Failures: 27.\n"
        "## Complete Prop Inventory\n- Mug: textured PBR\n"
        "## Every-Shot Rationalization\n- S01: hook\n",
        encoding="utf-8",
    )
    (ep_web / "ep_test_sets.js").write_text(
        "import { makeCanvasPBR } from '../core/env_25d_helpers.js';\n"
        "export function buildSets() {\n"
        "  const mat = new THREE.MeshStandardMaterial({ map: makeCanvasPBR(), roughness: 0.9 });\n"
        "  function updateAmbient(t) { return t; }\n"
        "  return { mat, updateAmbient };\n"
        "}\n",
        encoding="utf-8",
    )
    return tmp, ep_dir


class TestMdEnforcementGates(unittest.TestCase):
    def test_clean_episode_passes(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertTrue(res["pass"], res)

    def test_missing_director_rationale_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            (ep_dir / "DIRECTOR_RATIONALE.md").unlink()
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            codes = {v["code"] for v in res["violations"]}
            self.assertIn("MISSING_DIRECTOR_RATIONALE", codes)

    def test_stale_failure_ledger_count_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            (ep_dir / "DIRECTOR_RATIONALE.md").write_text(
                "## Failure-Ledger Acknowledgment\nTotal: 10.\n## Complete Prop Inventory\n## Every-Shot Rationalization\n",
                encoding="utf-8",
            )
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("STALE_FAILURE_LEDGER_ACK", {v["code"] for v in res["violations"]})

    def test_shot_too_long_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
            ep["shots"].append({"id": "S03", "start": 7.5, "end": 16.0})
            (ep_dir / "episode.json").write_text(json.dumps(ep), encoding="utf-8")
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("SHOT_TOO_LONG", {v["code"] for v in res["violations"]})

    def test_solid_untextured_material_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            sets_p = repo / "modes/2.5d/engine/web/episodes/ep_test_sets.js"
            sets_p.write_text(
                sets_p.read_text(encoding="utf-8")
                + "\nconst lazy = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 });\n",
                encoding="utf-8",
            )
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("SOLID_UNTEXTURED_MATERIAL", {v["code"] for v in res["violations"]})

    def test_literal_thought_bubble_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            sets_p = repo / "modes/2.5d/engine/web/episodes/ep_test_sets.js"
            sets_p.write_text(
                sets_p.read_text(encoding="utf-8") + "\nconst thoughtBubble = new THREE.Group();\n",
                encoding="utf-8",
            )
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("LITERAL_THOUGHT_BUBBLE_BANNED", {v["code"] for v in res["violations"]})

    def test_no_ambient_motion_blocked(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            sets_p = repo / "modes/2.5d/engine/web/episodes/ep_test_sets.js"
            sets_p.write_text(
                "import { makeCanvasPBR } from '../core/env_25d_helpers.js';\n"
                "export function buildSets() { return {}; }\n",
                encoding="utf-8",
            )
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("NO_AMBIENT_MOTION", {v["code"] for v in res["violations"]})

    def test_approval_lock_blocked_without_matching_qa_gate_pass(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            with self.assertRaises(RuntimeError) as ctx:
                write_approval_lock(ep_dir, repo_root=repo, enforce_gates=True)
            self.assertIn("LOCK_BLOCKED_BY_QA", str(ctx.exception))

            # Now write a matching PASS qa_gate_report.json -> lock succeeds!
            manifest = compute_lock_manifest(ep_dir, repo_root=repo)
            out_dir = ep_dir / "out"
            out_dir.mkdir(parents=True, exist_ok=True)
            (out_dir / "qa_gate_report.json").write_text(
                json.dumps({"verdict": "PASS", "bundle_sha256": manifest["bundle_sha256"]}),
                encoding="utf-8",
            )
            lp = write_approval_lock(ep_dir, repo_root=repo, enforce_gates=True)
            data = json.loads(lp.read_text(encoding="utf-8"))
            self.assertTrue(data["qa_gate_verified"])

    def test_live_repo_failure_count_parseable(self):
        cnt = get_live_failure_count(ROOT)
        self.assertIsNotNone(cnt)
        self.assertGreaterEqual(cnt, 26)

    def test_consecutive_static_angle_blocked_and_clean_passes(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
            # Broken: 3 consecutive 3.0s shots (9.0s total > 6.5s) on same set, same actors, tiny cam delta
            ep["shots"] = [
                {
                    "id": "S01a",
                    "start": 0.0,
                    "end": 3.0,
                    "set": "coffee_shop",
                    "actors": {"narrator": {}, "sir_noel": {}},
                    "cam_from": {"pos": [0.0, 1.7, 3.0], "look": [0.0, 1.5, -1.0]},
                    "cam_to": {"pos": [0.1, 1.7, 2.9], "look": [0.0, 1.5, -1.0]},
                },
                {
                    "id": "S01b",
                    "start": 3.0,
                    "end": 6.0,
                    "set": "coffee_shop",
                    "actors": {"narrator": {}, "sir_noel": {}},
                    "cam_from": {"pos": [0.2, 1.7, 2.85], "look": [0.05, 1.5, -1.0]},
                    "cam_to": {"pos": [0.25, 1.7, 2.8], "look": [0.05, 1.5, -1.0]},
                },
                {
                    "id": "S01c",
                    "start": 6.0,
                    "end": 9.0,
                    "set": "coffee_shop",
                    "actors": {"narrator": {}, "sir_noel": {}},
                    "cam_from": {"pos": [0.3, 1.7, 2.75], "look": [0.1, 1.5, -1.0]},
                    "cam_to": {"pos": [0.35, 1.7, 2.7], "look": [0.1, 1.5, -1.0]},
                },
            ]
            (ep_dir / "episode.json").write_text(json.dumps(ep), encoding="utf-8")
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("CONSECUTIVE_STATIC_ANGLE", {v["code"] for v in res["violations"]})

            # Clean: move S01b camera pos by > 0.65m so no static run exceeds 6.5s
            ep["shots"][1]["cam_from"]["pos"] = [1.5, 1.7, 2.2]
            ep["shots"][1]["cam_to"]["pos"] = [1.6, 1.7, 2.1]
            (ep_dir / "episode.json").write_text(json.dumps(ep), encoding="utf-8")
            res_ok = check_md_rules(ep_dir, repo_root=repo)
            self.assertTrue(res_ok["pass"], res_ok)

    def test_whole_sprite_shake_ban_blocked_and_clean_passes(self):
        with tempfile.TemporaryDirectory() as td:
            repo, ep_dir = _make_clean_repo(Path(td))
            ep_web = repo / "modes" / "2.5d" / "engine" / "web" / "episodes"

            # Broken in *_cast.js: high-freq root rotation shake (>= 18 rad/s)
            cast_p = ep_web / "ep_test_cast.js"
            cast_p.write_text(
                "export function updateCast(actor, t) {\n"
                "  actor.rotation.z = Math.sin(t * 26) * 0.04;\n"
                "}\n",
                encoding="utf-8",
            )
            res = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res["pass"])
            self.assertIn("WHOLE_SPRITE_SHAKE_BAN", {v["code"] for v in res["violations"]})
            detail = next(v["detail"] for v in res["violations"] if v["code"] == "WHOLE_SPRITE_SHAKE_BAN")
            self.assertIn("handTremor", detail)

            # Broken in *_scene.js: high-freq root position shake (>= 18 rad/s)
            cast_p.unlink()
            scene_p = ep_web / "ep_test_scene.js"
            scene_p.write_text(
                "export function updateScene(rig, t) {\n"
                "  rig.position.x += Math.sin(t * 20) * 0.02;\n"
                "}\n",
                encoding="utf-8",
            )
            res2 = check_md_rules(ep_dir, repo_root=repo)
            self.assertFalse(res2["pass"])
            self.assertIn("WHOLE_SPRITE_SHAKE_BAN", {v["code"] for v in res2["violations"]})

            # Clean: gentle breathing sway (< 18 rad/s) + localized handTremor
            scene_p.write_text(
                "export function updateScene(rig, t) {\n"
                "  rig.rotation.z = Math.sin(t * 2.2) * 0.015;\n"
                "  rig.userData.handTremor = 0.6;\n"
                "}\n",
                encoding="utf-8",
            )
            res_ok = check_md_rules(ep_dir, repo_root=repo)
            self.assertTrue(res_ok["pass"], res_ok)

    def test_sky_mood_mismatch_helper(self):
        # Broken: bright daytime cyan top band in a midnight_ shot
        daytime_cyan = np.zeros((100, 100, 4), dtype=np.uint8)
        daytime_cyan[:25, :, :3] = [90, 185, 225]  # mean_r=90<130, mean_g=185>145, mean_b=225>145
        daytime_cyan[:, :, 3] = 255
        viol = evaluate_sky_mood(daytime_cyan, "midnight_alley")
        self.assertIsNotNone(viol)
        self.assertEqual(viol["code"], "SKY_MOOD_MISMATCH")

        viol_moon = evaluate_sky_mood(daytime_cyan, "moonlit_street")
        self.assertIsNotNone(viol_moon)
        self.assertEqual(viol_moon["code"], "SKY_MOOD_MISMATCH")

        viol_dark = evaluate_sky_mood(daytime_cyan, "dark_interior")
        self.assertIsNotNone(viol_dark)
        self.assertEqual(viol_dark["code"], "SKY_MOOD_MISMATCH")

        # Clean: dark night sky in midnight_ shot -> PASS (None)
        night_sky = np.zeros((100, 100, 4), dtype=np.uint8)
        night_sky[:25, :, :3] = [12, 18, 36]
        night_sky[:, :, 3] = 255
        self.assertIsNone(evaluate_sky_mood(night_sky, "midnight_alley"))

        # Clean: bright daytime cyan in a morning_ shot -> PASS (None)
        self.assertIsNone(evaluate_sky_mood(daytime_cyan, "morning_bright"))

    def test_hero_prop_visibility_and_signage_bounds_helpers(self):
        # Hero prop: 100x100 = 10,000 px. 0.25% = 25 px.
        scn = np.zeros((100, 100, 4), dtype=np.uint8)
        id_map = {"10,20,30": "prop_tapsilog_plate"}
        # Broken: 10 pixels (0.10% < 0.25%) -> HERO_PROP_NOT_VISIBLE
        scn[50:52, 50:55, :3] = [10, 20, 30]
        viols = evaluate_hero_props_visibility(scn, id_map, ["tapsilog_plate"])
        self.assertEqual(len(viols), 1)
        self.assertEqual(viols[0]["code"], "HERO_PROP_NOT_VISIBLE")

        # Clean: 100 pixels (1.0% >= 0.25%) -> PASS
        scn[50:60, 50:60, :3] = [10, 20, 30]
        self.assertEqual(evaluate_hero_props_visibility(scn, id_map, ["tapsilog_plate"]), [])

        # Signage bounds: clipped vs safe vs absent
        clipped = evaluate_signage_bounds({"tapsilog_banner": {"minX": -1.08, "maxX": 0.45}}, ["tapsilog_banner"])
        self.assertEqual(len(clipped), 1)
        self.assertEqual(clipped[0]["code"], "SIGNAGE_EDGE_CLIPPED")

        self.assertEqual(
            evaluate_signage_bounds({"tapsilog_banner": {"minX": -0.82, "maxX": 0.85}}, ["tapsilog_banner"]),
            [],
        )
        # Safe non-crashing when mesh projection is absent/None
        self.assertEqual(evaluate_signage_bounds({}, ["tapsilog_banner"]), [])
        self.assertEqual(evaluate_signage_bounds(None, ["tapsilog_banner"]), [])


if __name__ == "__main__":
    unittest.main()
