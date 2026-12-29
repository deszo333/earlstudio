"""Engine v6 (M2) — Cryptographic Approval Hash Lock.

Binds human approval of the 12fps animatic directly to what Colab renders:
  - Hashes `episode.json`, episode JS files (`*_scene.js`, `*_sets.js`, `*_cast.js`),
    voiceover/timings files, `approved_palette.json`, and core engine files.
  - Writes `approval_lock.json` inside the episode directory.
  - `verify_approval_lock(ep_dir)` FAILS with `APPROVAL_HASH_MISMATCH` if even 1 byte
    changes after approval (forcing a fresh animatic + human sign-off).

Usage:
    python engine/approval_lock.py lock modes/2.5d/stories/<ep_slug>
    python engine/approval_lock.py verify modes/2.5d/stories/<ep_slug>
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_episode_lock_files(ep_dir: Path, repo_root: Path = ROOT_DIR) -> list[Path]:
    """Collect all files that determine the rendered output of an episode (M2: includes episode JS files!)."""
    files: list[Path] = []
    ep_json = ep_dir / "episode.json"
    if ep_json.exists():
        files.append(ep_json)
        try:
            ep = json.loads(ep_json.read_text(encoding="utf-8"))
            stage_html = str(ep.get("stage_html", ""))
            m = re.search(r"scene=([a-zA-Z0-9_./-]+)", stage_html)
            if m:
                scene_tok = m.group(1).replace("./episodes/", "").replace(".js", "")
                ep_web_dir = repo_root / "modes" / "2.5d" / "engine" / "web" / "episodes"
                prefix = scene_tok.replace("_scene", "")
                for cand in sorted(ep_web_dir.glob(f"{prefix}*.js")):
                    files.append(cand)
                # Also match shared cast file (e.g. ep04_return_to_sender_cast.js for ep04_return_to_sender_pt1_scene)
                base_prefix = re.sub(r"_pt\d+$", "", prefix)
                if base_prefix != prefix:
                    for cand in sorted(ep_web_dir.glob(f"{base_prefix}_cast.js")):
                        if cand not in files:
                            files.append(cand)
        except Exception:
            pass

    voice_dir = ep_dir / "voice"
    if voice_dir.is_dir():
        for vf in sorted(voice_dir.iterdir()):
            if vf.is_file():
                files.append(vf)

    for core_rel in (
        "assets/audio/approved_palette.json",
        "assets/subtitles/styles.json",
        "modes/2.5d/engine/web/stage_25d.html",
        "modes/2.5d/engine/web/stage_25d.css",
        "modes/2.5d/engine/web/core/runtime_25d.js",
        "modes/2.5d/engine/web/core/episode_runner_25d.js",
        "modes/2.5d/engine/web/core/cutout_people_v2_ph.js",
        "modes/2.5d/engine/web/core/env_25d_helpers.js",
        "modes/2.5d/engine/web/core/props_25d_kit.js",
        "modes/2.5d/engine/web/core/glb_prop_loader.js",
        "modes/2.5d/templates/golden_templates.json",
    ):
        cp = repo_root / core_rel
        if cp.exists():
            files.append(cp)

    # Cover ALL theme slots.json, sandboxed beats, hero images, .glb models, fonts, and QA gate scripts!
    glob_specs = [
        ("modes/2.5d/themes", "*/slots.json"),
        ("modes/2.5d/engine/web/episodes/beats", "*.js"),
        ("modes/2.5d/assets/hero_cards", "*"),
        ("modes/2.5d/assets/models", "*"),
        ("assets/fonts", "*"),
        ("engine", "qa_*.py"),
        ("engine", "canary_gate.py"),
        ("engine", "validate_episode_dsl.py"),
        ("engine", "approval_lock.py"),
        ("engine", "verify_mp4_vs_animatic.py"),
    ]
    for rel_dir, pat in glob_specs:
        d = repo_root / rel_dir
        if d.is_dir():
            for fp in sorted(d.rglob(pat) if "**" in pat else d.glob(pat)):
                if fp.is_file():
                    files.append(fp)

    # Also hash any episode-local assets (images, models, fonts, beats)
    for sub in ("assets", "images", "models", "fonts", "beats"):
        sd = ep_dir / sub
        if sd.is_dir():
            for fp in sorted(sd.rglob("*")):
                if fp.is_file():
                    files.append(fp)

    # Deduplicate while preserving deterministic order
    seen: set[Path] = set()
    uniq: list[Path] = []
    for p in files:
        rp = p.resolve()
        if rp not in seen and rp.is_file():
            seen.add(rp)
            uniq.append(rp)
    return uniq


def compute_lock_manifest(ep_dir: Path, repo_root: Path = ROOT_DIR) -> dict[str, Any]:
    files = collect_episode_lock_files(ep_dir, repo_root=repo_root)
    entries: dict[str, str] = {}
    master = hashlib.sha256()
    for p in files:
        try:
            rel = p.relative_to(repo_root.resolve()).as_posix()
        except ValueError:
            rel = p.as_posix()
        digest = _sha256_file(p)
        entries[rel] = digest
        master.update(f"{rel}:{digest}\n".encode("utf-8"))
    return {
        "schema": "earl_approval_lock_v1",
        "locked_at_unix": int(time.time()),
        "file_count": len(entries),
        "bundle_sha256": master.hexdigest(),
        "files": entries,
    }


def write_approval_lock(
    ep_dir: Path,
    repo_root: Path = ROOT_DIR,
    enforce_gates: bool = False,
) -> Path:
    manifest = compute_lock_manifest(ep_dir, repo_root=repo_root)
    if enforce_gates:
        gate_p = ep_dir / "out" / "qa_gate_report.json"
        if not gate_p.exists():
            raise RuntimeError(
                f"LOCK_BLOCKED_BY_QA: missing {gate_p}. Run `python engine/qa_episode_gate.py {ep_dir}` first!"
            )
        gate_rep = json.loads(gate_p.read_text(encoding="utf-8"))
        if gate_rep.get("verdict") != "PASS":
            raise RuntimeError(
                f"LOCK_BLOCKED_BY_QA: qa_gate_report verdict is {gate_rep.get('verdict')} "
                f"(failures={gate_rep.get('failures')}). Fix all QA violations before locking!"
            )
        if gate_rep.get("bundle_sha256") != manifest["bundle_sha256"]:
            raise RuntimeError(
                "LOCK_BLOCKED_BY_QA: episode files changed AFTER qa_gate_report.json was generated! "
                "Re-run `python engine/qa_episode_gate.py` before locking."
            )
        manifest["qa_gate_verified"] = True
        manifest["qa_gate_checked_at"] = gate_rep.get("checked_at_unix")
    lock_p = ep_dir / "approval_lock.json"
    lock_p.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return lock_p


def verify_approval_lock(ep_dir: Path, repo_root: Path = ROOT_DIR) -> dict[str, Any]:
    lock_p = ep_dir / "approval_lock.json"
    if not lock_p.exists():
        return {
            "pass": False,
            "violations": [{"code": "APPROVAL_LOCK_MISSING", "detail": f"missing {lock_p}"}],
        }
    expected = json.loads(lock_p.read_text(encoding="utf-8"))
    actual = compute_lock_manifest(ep_dir, repo_root=repo_root)

    violations: list[dict[str, Any]] = []
    if expected.get("bundle_sha256") != actual.get("bundle_sha256"):
        exp_files = expected.get("files", {})
        act_files = actual.get("files", {})
        changed = []
        for k in sorted(set(exp_files.keys()) | set(act_files.keys())):
            if exp_files.get(k) != act_files.get(k):
                changed.append(k)
        violations.append({
            "code": "APPROVAL_HASH_MISMATCH",
            "changed_files": changed,
            "detail": f"bundle hash changed after approval; modified files: {changed[:6]}",
        })

    return {
        "pass": len(violations) == 0,
        "expected_sha256": expected.get("bundle_sha256"),
        "actual_sha256": actual.get("bundle_sha256"),
        "file_count": actual.get("file_count", 0),
        "violations": violations,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Engine v6 (M2) Approval Hash Lock CLI.")
    ap.add_argument("action", choices=["lock", "verify"])
    ap.add_argument("episode_dir")
    ap.add_argument(
        "--skip-qa-gate",
        action="store_true",
        help="Emergency/unit-test override only; standard production lock requires PASS qa_gate_report.json.",
    )
    args = ap.parse_args()
    ep_dir = Path(args.episode_dir).resolve()
    if args.action == "lock":
        try:
            lp = write_approval_lock(ep_dir, enforce_gates=not args.skip_qa_gate)
        except RuntimeError as exc:
            print(f"[APPROVAL LOCK BLOCKED] {exc}", file=sys.stderr)
            sys.exit(2)
        print(f"[APPROVAL LOCK] Written (QA-VERIFIED={not args.skip_qa_gate}) -> {lp}")
    else:
        res = verify_approval_lock(ep_dir)
        print(json.dumps(res, indent=2))
        sys.exit(0 if res["pass"] else 2)


if __name__ == "__main__":
    main()
