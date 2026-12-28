"""Targeted Verification Proofs for Audit Items 3, 4, 6, and 8.

Proves:
  - Item 3: 1-byte mutation in EACH of image, .glb model, font, slots.json,
            golden_templates.json, beat JS, and QA script triggers APPROVAL_HASH_MISMATCH.
  - Item 4: verify_mp4_vs_animatic passes on matching MP4s and fails on frame drift or audio mismatch.
  - Item 6: Bad beats using `beatRoot.parent` and `globalThis` are BOTH rejected.
  - Item 8: 10 slot-only shots WITHOUT templates pass validate_declarative_episode() cleanly.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from approval_lock import verify_approval_lock, write_approval_lock  # noqa: E402
from sfx_and_mix import _get_ffmpeg_exe  # noqa: E402
from validate_episode_dsl import validate_beat_module_source, validate_declarative_episode  # noqa: E402
from verify_mp4_vs_animatic import verify_mp4_vs_animatic  # noqa: E402


def run_all() -> None:
    tmp = Path(tempfile.mkdtemp(prefix="earl_v6_audit_"))
    try:
        print("=== Item 3: 1-Byte Mutation Proof Across All 7 Hash Categories ===")
        ep_dir = tmp / "modes/2.5d/stories/demo"
        (ep_dir / "voice").mkdir(parents=True)
        (ep_dir / "episode.json").write_text('{"id":"demo","shots":[]}', encoding="utf-8")
        (ep_dir / "voice/timings.json").write_text('{"duration":5.0}', encoding="utf-8")

        targets = {
            "image": tmp / "modes/2.5d/assets/hero_cards/card.png",
            "model": tmp / "modes/2.5d/assets/models/cutter.glb",
            "font": tmp / "assets/fonts/montserrat.ttf",
            "slots_json": tmp / "modes/2.5d/themes/ph_suburban_home/slots.json",
            "templates": tmp / "modes/2.5d/templates/golden_templates.json",
            "beat_js": tmp / "modes/2.5d/engine/web/episodes/beats/b1.js",
            "qa_script": tmp / "engine/qa_mask_occlusion.py",
        }
        for p in targets.values():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(b"ORIGINAL_CONTENT_12345")

        write_approval_lock(ep_dir, repo_root=tmp)
        assert verify_approval_lock(ep_dir, repo_root=tmp)["pass"], "clean lock failed"

        for label, p in targets.items():
            orig = p.read_bytes()
            p.write_bytes(orig[:-1] + b"X")  # mutate exactly 1 byte!
            r = verify_approval_lock(ep_dir, repo_root=tmp)
            assert not r["pass"] and any(v["code"] == "APPROVAL_HASH_MISMATCH" for v in r["violations"]), f"{label} not caught"
            p.write_bytes(orig)  # restore
            print(f"  [PASS] 1-byte mutation caught: {label}")

        print("\n=== Item 4: Final-MP4-vs-Animatic Real FFmpeg Proof ===")
        ff = _get_ffmpeg_exe()
        mp4_a = tmp / "animatic.mp4"
        mp4_b = tmp / "final_same.mp4"
        mp4_bad_v = tmp / "final_bad_video.mp4"
        mp4_bad_a = tmp / "final_bad_audio.mp4"
        subprocess.run([ff, "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0x224466:s=180x320:d=2:r=12", "-f", "lavfi", "-i", "sine=frequency=440:duration=2", "-c:v", "libx264", "-c:a", "aac", str(mp4_a)], check=True)
        shutil.copy2(mp4_a, mp4_b)
        subprocess.run([ff, "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0xeeeeee:s=180x320:d=2:r=12", "-f", "lavfi", "-i", "sine=frequency=440:duration=2", "-c:v", "libx264", "-c:a", "aac", str(mp4_bad_v)], check=True)
        subprocess.run([ff, "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0x224466:s=180x320:d=2:r=12", "-f", "lavfi", "-i", "sine=frequency=880:duration=2", "-c:v", "libx264", "-c:a", "aac", str(mp4_bad_a)], check=True)

        assert verify_mp4_vs_animatic(mp4_b, mp4_a, [0.5, 1.5])["pass"], "matching mp4 should pass"
        rv = verify_mp4_vs_animatic(mp4_bad_v, mp4_a, [0.5, 1.5])
        assert not rv["pass"] and any(v["code"] == "MP4_ANIMATIC_FRAME_DRIFT" for v in rv["violations"])
        ra = verify_mp4_vs_animatic(mp4_bad_a, mp4_a, [0.5, 1.5])
        assert not ra["pass"] and any(v["code"] == "MP4_ANIMATIC_AUDIO_MISMATCH" for v in ra["violations"])
        print("  [PASS] verify_mp4_vs_animatic PASS on match, FAIL on frame drift & audio mismatch")

        print("\n=== Item 6: Bad Beats (beatRoot.parent & globalThis) ===")
        b_parent = validate_beat_module_source("export default { build({ beatRoot }) { beatRoot.parent.add(x); } };", "bad_parent.js")
        assert not b_parent["pass"] and any(v["code"] == "BEAT_FORBIDDEN_GLOBAL" for v in b_parent["violations"])
        b_global = validate_beat_module_source("export default { evaluate() { globalThis.__leak = 1; } };", "bad_global.js")
        assert not b_global["pass"] and any(v["code"] == "BEAT_FORBIDDEN_GLOBAL" for v in b_global["violations"])
        print("  [PASS] beatRoot.parent and globalThis both rejected")

        print("\n=== Item 8: 10 Slot-Only Shots Without Templates ===")
        ep_10 = {
            "id": "ep_10_slot_only",
            "genre": "psychological_horror",
            "shots": [
                {"id": f"S{i:02d}", "type": "standard", "lightingPreset": "dusk_amber_indigo", "actors": {"narrator": {"slot": "porch_center", "pose": "idle"}}}
                for i in range(1, 11)
            ],
        }
        r10 = validate_declarative_episode(ep_10, repo_root=ROOT_DIR)
        assert r10["pass"] and r10["shots_checked"] == 10, str(r10)
        print("  [PASS] 10 slot-only shots without templates PASS (no 9-shot cap)")

        print("\n[AUDIT PROOFS] ALL CHECKS PASSED!")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    run_all()
