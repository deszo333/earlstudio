"""Engine v6 — Mandatory Full-Episode Production QA Gate (`qa_episode_gate.py`).

Mechanically enforces ALL standard production quality checks so NO agent can skip gates,
leave off-camera actors, ship clipping/dust bleed, or lock an unverified episode:
  1. Episode DSL validation (`validate_episode_dsl.py`)
  2. Audio QA (`qa_audio_audit.py --strict-palette`: linear loudnorm, -14 LUFS, -1.2 dBTP, CC0 palette)
  3. Real-Frame WebGL GPU QA (0 console errors, 0 luma blowouts/blackouts, 0 motion violations,
     0 mask-occlusion / sunken-feet / ACTOR_NOT_VISIBLE violations, 0 FX-bleed violations)
  4. Optional Human-in-the-Loop (`--require-human-signoff` checks audition choice receipt;
     off by default so autonomous runs still enforce utmost production standards without blocking)

Writes `<ep_dir>/out/qa_gate_report.json` stamped with the exact `bundle_sha256` so
`approval_lock.py lock` can verify QA ran on the exact current files before locking.

Usage:
    python engine/qa_episode_gate.py modes/2.5d/stories/<ep_slug> [--gpu auto|d3d11|egl|swiftshader] [--require-human-signoff]
"""

from __future__ import annotations

import argparse
import base64
import functools
import http.server
import io
import json
import sys
import threading
import time
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from approval_lock import compute_lock_manifest
from build_episode import _build_launch_kwargs, _find_chrome
from qa_audio_audit import audit_audio
from qa_mask_occlusion import (
    evaluate_fx_bleed,
    evaluate_mask_occlusion,
    evaluate_motion_telemetry,
)
from qa_md_rules import check_md_rules, format_violation_banner
from validate_episode_dsl import validate_declarative_episode


def _start_server(root: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    srv.log_message = lambda *a, **k: None
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, srv.server_address[1]


def _decode_data_url(url: str) -> np.ndarray:
    b = base64.b64decode(url.split(",", 1)[1])
    return np.asarray(Image.open(io.BytesIO(b)).convert("RGBA"))


def _pick_gpu_backend(req: str) -> str:
    if req != "auto":
        return req
    if sys.platform == "win32":
        return "d3d11"
    return "angle_egl"


def run_webgl_qa(ep_dir: Path, episode: dict[str, Any], gpu: str = "auto") -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    ep_rel = ep_dir.resolve().relative_to(ROOT_DIR.resolve()).as_posix()
    stage_html = str(episode.get("stage_html", "modes/2.5d/engine/web/stage_25d.html"))
    sep = "&" if "?" in stage_html else "?"
    url_path = f"{stage_html}{sep}scale=0.5&nocaptions=1"
    timings_rel = f"{ep_rel}/out/audio/timings.json"
    if not (ROOT_DIR / timings_rel).exists():
        timings_rel = f"{ep_rel}/voice/timings.json"

    backend = _pick_gpu_backend(gpu)
    server, port = _start_server(ROOT_DIR)
    errors: list[str] = []
    luma_issues: list[dict[str, Any]] = []
    occ_fails: list[dict[str, Any]] = []
    fx_fails: list[dict[str, Any]] = []
    motion_res: dict[str, Any] = {"pass": False, "frames_checked": 0, "violations": []}

    try:
        with sync_playwright() as p:
            kw = _build_launch_kwargs(backend, _find_chrome())
            try:
                browser = p.chromium.launch(**kw)
            except Exception:
                kw.pop("channel", None)
                browser = p.chromium.launch(**kw)

            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1.0)
            page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
            page.on("console", lambda m: errors.append(f"CONSOLE_ERR: {m.text}") if m.type == "error" else None)

            page.goto(f"http://127.0.0.1:{port}/{url_path}", wait_until="networkidle")
            page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
            page.evaluate(
                "async ([e,t]) => await window.loadEpisodeData(e,t)",
                [f"/{ep_rel}/episode.json", f"/{timings_rel}"],
            )

            shots = episode.get("shots") or []
            max_end = max((float(s.get("end", 0)) for s in shots), default=0.0)
            sample_step = 0.25 if max_end <= 90.0 else 0.5
            times = [round(i * sample_step, 3) for i in range(max(1, int(max_end / sample_step)))]
            mframes = page.evaluate("(ts) => window.__qaSampleMotionFrames(ts)", times)
            motion_res = evaluate_motion_telemetry(mframes)

            # Default declared structural occluders (bars, rails, counters, held props)
            base_allowed = {
                "gate": 0.35,
                "fence": 0.35,
                "porch_rail": 0.45,
                "barista_counter": 0.58,
                "tapsi_counter": 0.58,
                "monoblock_table": 0.58,
                "iced_latte_cup": 0.28,
            }

            for s in shots:
                sid = str(s.get("id", "?"))
                mid = round(0.5 * (float(s.get("start", 0)) + float(s.get("end", 0))), 3)
                img = _decode_data_url(
                    page.evaluate(
                        "(t) => { window.setFrame(t); return document.getElementById('gl').toDataURL('image/png'); }",
                        mid,
                    )
                )
                luma = float(np.mean(img[:, :, :3]))
                if luma < 10.0 or luma > 228.0:
                    luma_issues.append({"shot_id": sid, "t": mid, "luma": round(luma, 1)})

                shot_allowed = dict(base_allowed)
                if isinstance(s.get("allowOcclusion"), dict):
                    shot_allowed.update(s["allowOcclusion"])

                for aid, acfg in (s.get("actors") or {}).items():
                    actor_allowed = dict(shot_allowed)
                    if isinstance(acfg, dict) and isinstance(acfg.get("allowOcclusion"), dict):
                        actor_allowed.update(acfg["allowOcclusion"])
                    r_solo = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'actor_solo')", [mid, aid])
                    r_id = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'scene_id')", [mid, aid])
                    r_nofx = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'no_fx')", [mid, aid])
                    r_fx = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'with_fx')", [mid, aid])
                    solo = _decode_data_url(r_solo["dataUrl"])
                    id_arr = _decode_data_url(r_id["dataUrl"])
                    occ = evaluate_mask_occlusion(solo, id_arr, r_id["idToName"], allowed_occluders=actor_allowed)
                    fx = evaluate_fx_bleed(_decode_data_url(r_nofx["dataUrl"]), _decode_data_url(r_fx["dataUrl"]), solo)
                    if not occ["pass"]:
                        occ_fails.append({
                            "shot_id": sid,
                            "actor": aid,
                            "t": mid,
                            "floor_feet": occ.get("floor_feet_occluded_frac", 0.0),
                            "violations": occ["violations"],
                        })
                    if not fx["pass"]:
                        fx_fails.append({
                            "shot_id": sid,
                            "actor": aid,
                            "t": mid,
                            "face": fx.get("face_shifted_frac", 0.0),
                            "body": fx.get("body_shifted_frac", 0.0),
                            "violations": fx["violations"],
                        })

            browser.close()
    finally:
        server.shutdown()

    passed = (
        len(errors) == 0
        and len(luma_issues) == 0
        and motion_res.get("pass", False)
        and len(occ_fails) == 0
        and len(fx_fails) == 0
    )
    return {
        "pass": passed,
        "backend": backend,
        "console_errors": errors,
        "luma_issues": luma_issues,
        "motion": motion_res,
        "occlusion_fails": occ_fails,
        "fx_fails": fx_fails,
    }


def run_episode_gate(
    ep_dir: Path,
    gpu: str = "auto",
    require_human_signoff: bool = False,
) -> dict[str, Any]:
    ep_dir = ep_dir.resolve()
    ep_json = ep_dir / "episode.json"
    if not ep_json.exists():
        raise FileNotFoundError(f"Missing {ep_json}")
    episode = json.loads(ep_json.read_text(encoding="utf-8"))

    # 0. Code-Enforced Repo MD Rules Gate (AGENTS.md, FAILURE_LEDGER.md, STYLE_BIBLE.md, PRE_FLIGHT)
    md_res = check_md_rules(ep_dir, repo_root=ROOT_DIR)
    if not md_res["pass"]:
        print(format_violation_banner(md_res), file=sys.stderr)

    # 1. DSL Gate
    dsl_res = validate_declarative_episode(episode, repo_root=ROOT_DIR)

    # 2. Audio Gate (--strict-palette)
    mix_wav = ep_dir / "out" / "audio" / "mix_final.wav"
    timings_p = ep_dir / "out" / "audio" / "timings.json"
    cue_rep = ep_dir / "out" / "audio" / "mix_cue_report.json"
    if not mix_wav.exists():
        audio_res = {"verdict": "FAIL", "failures": [f"missing {mix_wav}"]}
    else:
        audio_res = audit_audio(
            audio_path=mix_wav,
            timings_path=timings_p if timings_p.exists() else ep_dir / "voice" / "timings.json",
            episode_path=ep_json,
            cue_report_path=cue_rep if cue_rep.exists() else None,
            strict_palette=True,
        )

    # 3. WebGL GPU Gate (Motion + Mask Occlusion + FX Bleed + Luma + Console Errors)
    webgl_res = run_webgl_qa(ep_dir, episode, gpu=gpu)

    # 4. Optional Human-in-the-Loop receipt (only enforced when explicitly requested)
    human_res = {"required": require_human_signoff, "pass": True, "violations": []}
    if require_human_signoff:
        choice_p = ep_dir / "out" / "audition" / "audition_choice.json"
        if not choice_p.exists():
            human_res["pass"] = False
            human_res["violations"].append({
                "code": "HUMAN_AUDITION_MISSING",
                "detail": f"missing {choice_p}",
            })

    failures: list[str] = []
    if not md_res["pass"]:
        failures.append(f"md_rules_failed({md_res['violation_count']})")
    if not dsl_res["pass"]:
        failures.append(f"dsl_failed({len(dsl_res['violations'])})")
    if audio_res.get("verdict") != "PASS":
        failures.append(f"audio_failed({audio_res.get('failures', [])})")
    if not webgl_res["pass"]:
        failures.append(
            f"webgl_failed(err={len(webgl_res['console_errors'])},luma={len(webgl_res['luma_issues'])},"
            f"motion={len(webgl_res['motion'].get('violations', []))},"
            f"occ={len(webgl_res['occlusion_fails'])},fx={len(webgl_res['fx_fails'])})"
        )
    if not human_res["pass"]:
        failures.append("human_signoff_missing")

    manifest = compute_lock_manifest(ep_dir, repo_root=ROOT_DIR)
    report = {
        "schema": "earl_qa_gate_report_v1",
        "episode_id": episode.get("id", ep_dir.name),
        "checked_at_unix": int(time.time()),
        "bundle_sha256": manifest["bundle_sha256"],
        "verdict": "PASS" if len(failures) == 0 else "FAIL",
        "failures": failures,
        "md_rules": md_res,
        "dsl": dsl_res,
        "audio": {
            "verdict": audio_res.get("verdict"),
            "failures": audio_res.get("failures", []),
            "loudness": audio_res.get("loudness", {}),
            "m1_audio_rules": audio_res.get("m1_audio_rules", {}),
        },
        "webgl": webgl_res,
        "human_signoff": human_res,
    }

    out_p = ep_dir / "out" / "qa_gate_report.json"
    out_p.parent.mkdir(parents=True, exist_ok=True)
    out_p.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return report


def main() -> None:
    ap = argparse.ArgumentParser(description="Engine v6 Mandatory Full-Episode QA Gate.")
    ap.add_argument("episode_dir", help="Path to episode directory (e.g. modes/2.5d/stories/ep05-sir-noel)")
    ap.add_argument("--gpu", choices=["auto", "d3d11", "angle_egl", "swiftshader"], default="auto")
    ap.add_argument("--require-human-signoff", action="store_true", help="Require human audition choice receipt")
    args = ap.parse_args()

    rep = run_episode_gate(
        Path(args.episode_dir),
        gpu=args.gpu,
        require_human_signoff=args.require_human_signoff,
    )
    print(json.dumps({
        "verdict": rep["verdict"],
        "bundle_sha256": rep["bundle_sha256"],
        "failures": rep["failures"],
        "dsl_pass": rep["dsl"]["pass"],
        "audio_verdict": rep["audio"]["verdict"],
        "webgl_pass": rep["webgl"]["pass"],
        "occ_fails": len(rep["webgl"]["occlusion_fails"]),
        "fx_fails": len(rep["webgl"]["fx_fails"]),
        "motion_viols": len(rep["webgl"]["motion"].get("violations", [])),
    }, indent=2))
    sys.exit(0 if rep["verdict"] == "PASS" else 2)


if __name__ == "__main__":
    main()
