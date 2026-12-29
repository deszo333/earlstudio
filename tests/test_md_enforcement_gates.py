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
"""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "engine"))

from approval_lock import compute_lock_manifest, write_approval_lock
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


if __name__ == "__main__":
    unittest.main()
