"""Strict automated Environment, Material, Rig, Frustum & Ambient-Motion QA Auditor.

Usage:
    python3 engine/qa_env_audit.py --report stories/ep01-pov-ng-anak/pt1/out/final/qa_env_report.json
    python3 engine/qa_env_audit.py --episode stories/ep01-pov-ng-anak/pt1
"""

import argparse
import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _find_chrome() -> str | None:
    for cand in ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]:
        if os.path.exists(cand):
            return cand
    return None


def _run_live_inspect(ep_dir: Path) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    ep_dir = ep_dir.resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    timings_p = ep_dir / "out" / "audio" / "timings.json"
    if not timings_p.exists():
        raise FileNotFoundError(f"Missing timings.json at {timings_p}")
    timings = json.loads(timings_p.read_text(encoding="utf-8"))
    line_map = {lt["id"]: lt for lt in timings["lines"]}
    stage_html = episode.get("stage_html", "engine/web/ep01_pt1.html")

    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    ep_url = f"/{rel_ep}/episode.json"
    tm_url = f"/{rel_ep}/out/audio/timings.json"

    errors: list[str] = []
    qa_shots: list[dict[str, Any]] = []
    chrome = _find_chrome()
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {
            "headless": True,
            "args": [
                "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                "--ignore-gpu-blocklist", "--no-sandbox", "--disable-dev-shm-usage",
            ],
        }
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=0.5)
        page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))
        page.on("console", lambda m: errors.append(f"[console] {m.text}") if m.type == "error" else None)
        page.goto(f"http://127.0.0.1:{port}/{stage_html}", wait_until="networkidle")
        page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])
        has_qa_hook = bool(page.evaluate("() => typeof window.__qaInspectScene === 'function'"))
        if has_qa_hook:
            f0_insp = page.evaluate("() => window.__qaInspectScene(0.0)")
            f0_shot = f0_insp.get("shotId", "")
            for i, sh in enumerate(episode["shots"]):
                sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
                s = sl["start"] + sh.get("start_offset", 0)
                e = el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
                dur = max(0.05, e - s)
                t_mid = (s + e) * 0.5
                dt_delta = min(0.35, max(0.18, dur - 0.14))
                t0_m = s + 0.06
                t1_m = min(e - 0.06, t0_m + dt_delta)
                insp_t0 = page.evaluate("(t) => window.__qaInspectScene(t)", t0_m)
                insp_t1 = page.evaluate("(t) => window.__qaInspectScene(t)", t1_m)
                insp_mid = page.evaluate("(t) => window.__qaInspectScene(t)", t_mid)
                qa_shots.append({
                    "shotIndex": i + 1,
                    "id": sh["id"],
                    "set": sh["set"],
                    "start": round(s, 3),
                    "end": round(e, 3),
                    "midTime": round(t_mid, 3),
                    "motionT0": round(t0_m, 3),
                    "motionT1": round(t1_m, 3),
                    "inspectMid": insp_mid,
                    "motionFpT0": insp_t0.get("motionFingerprint", {}),
                    "motionFpT1": insp_t1.get("motionFingerprint", {}),
                })
        else:
            f0_shot = ""
        browser.close()
    httpd.shutdown()
    return {
        "episode_id": episode["id"],
        "stage_html": stage_html,
        "duration": timings["duration"],
        "has_qa_hook": has_qa_hook,
        "frame_zero_shot_id": f0_shot,
        "console_errors": errors,
        "shots": qa_shots,
    }


def _fp_diff(a: Any, b: Any) -> bool:
    return json.dumps(a, sort_keys=True) != json.dumps(b, sort_keys=True)


def audit_report(report: dict[str, Any]) -> dict[str, Any]:
    failures: list[str] = []
    warnings: list[str] = []
    shot_summaries: list[dict[str, Any]] = []

    console_errors = report.get("console_errors", [])
    if console_errors:
        failures.append(f"console_errors({len(console_errors)}): {console_errors[:3]}")
    if not report.get("has_qa_hook", False):
        failures.append("missing_window___qaInspectScene_hook")

    shots = report.get("shots", [])
    if not shots:
        failures.append("no_shots_inspected")
    else:
        expected_f0 = shots[0].get("id", "")
        actual_f0 = report.get("frame_zero_shot_id") or shots[0].get("inspectMid", {}).get("frameZeroShotId", "")
        if not actual_f0:
            failures.append("missing_frame_zero_shot_id")
        elif actual_f0 != expected_f0:
            failures.append(f"frame_zero_spoiler: t=0.0 resolved to {actual_f0}, expected {expected_f0}")

    for sh in shots:
        sid = sh.get("id", "?")
        sset = sh.get("set", "?")
        mid = sh.get("inspectMid", {})
        solids = mid.get("solidColorMaterials", [])
        miss_br = mid.get("missingBumpOrRough", [])
        rig_v = mid.get("rigRoughnessViolations", [])
        backdrop = mid.get("interiorBackdropCheck", {})
        shd = mid.get("shadowStats", {})
        has_ceil = bool(mid.get("setHasCeiling", False))
        actors = mid.get("actorNdc", [])
        fp0 = sh.get("motionFpT0", {})
        fp1 = sh.get("motionFpT1", {})
        bg0 = fp0.get("background", {})
        bg1 = fp1.get("background", {})
        bg_moved = bool(bg0) and bool(bg1) and _fp_diff(bg0, bg1)
        actors_moved = _fp_diff(fp0.get("actors", {}), fp1.get("actors", {}))
        fp_changed = bg_moved or actors_moved

        shot_errs: list[str] = []
        if solids:
            shot_errs.append(f"solidColorMaterials={len(solids)}")
        if miss_br:
            sample_names = [m.get("name", "?") for m in miss_br[:4]]
            shot_errs.append(f"missingBumpOrRough={len(miss_br)} {sample_names}")
        if rig_v:
            shot_errs.append(f"rigRoughnessViolations={len(rig_v)}")
        if not has_ceil:
            shot_errs.append("missing_ceiling")
        if backdrop.get("checked", False) and not backdrop.get("hasVisibleFrontWall", True):
            shot_errs.append(f"interior_backdrop_void(hits={backdrop.get('raysHit', 0)}/{backdrop.get('raysTotal', 3)})")
        if not shd.get("keyCastShadow", False):
            shot_errs.append("keyCastShadow_false")
        if int(shd.get("mapSizeW", 0)) < 1024:
            shot_errs.append(f"shadow_mapSizeW={shd.get('mapSizeW', 0)}<1024")
        if int(shd.get("meshesCasting", 0)) < 5:
            shot_errs.append(f"low_meshesCasting={shd.get('meshesCasting', 0)}")
        if not bg0 or not bg1:
            shot_errs.append("background_fingerprint_empty")
        elif not bg_moved:
            shot_errs.append("background_static_motionFingerprint")
        if not fp_changed:
            shot_errs.append("scene_completely_static")

        bad_actors: list[str] = []
        cropped_actors: list[str] = []
        sub_overlaps: list[str] = []
        for a in actors:
            aid = a.get("id", "?")
            hx = float(a.get("headX", 99))
            hz = float(a.get("headZ", -1))
            mnx = float(a.get("minX", 0))
            mxx = float(a.get("maxX", 0))
            if not a.get("inFrustum", True) or hz <= 0 or abs(hx) > 0.96:
                bad_actors.append(f"{aid}(x={hx},z={hz})")
            if mnx < -1.70 or mxx > 1.70:
                cropped_actors.append(f"{aid}(minX={mnx},maxX={mxx})")
            if a.get("overlapsSubtitleBand", False):
                sub_overlaps.append(f"{aid}(y%={a.get('headScreenYPct')})")
        if bad_actors:
            shot_errs.append(f"actor_out_of_frustum={bad_actors}")
        if cropped_actors:
            shot_errs.append(f"actor_bbox_cropped={cropped_actors}")
        if sub_overlaps:
            shot_errs.append(f"actor_head_in_subtitle_band={sub_overlaps}")

        for e in shot_errs:
            failures.append(f"{sid} ({sset}): {e}")

        shot_summaries.append({
            "id": sid,
            "set": sset,
            "solidCount": len(solids),
            "missingBumpOrRoughCount": len(miss_br),
            "rigViolCount": len(rig_v),
            "setHasCeiling": has_ceil,
            "backdropHits": f"{backdrop.get('raysHit', '-')}/{backdrop.get('raysTotal', '-')}",
            "shadowMapW": shd.get("mapSizeW", 0),
            "meshesCasting": shd.get("meshesCasting", 0),
            "meshesReceiving": shd.get("meshesReceiving", 0),
            "bgMoved": bg_moved,
            "bgKeys": sorted(bg0.keys()),
            "actorsMoved": actors_moved,
            "actors": actors,
            "solidSamples": solids[:3],
            "missingBumpSamples": miss_br[:5],
            "pass": len(shot_errs) == 0,
            "errors": shot_errs,
        })

    return {
        "episode_id": report.get("episode_id", ""),
        "verdict": "PASS" if not failures else "FAIL",
        "shot_count": len(shots),
        "shots_passed": sum(1 for s in shot_summaries if s["pass"]),
        "console_errors": len(console_errors),
        "failures": failures,
        "warnings": warnings,
        "shots": shot_summaries,
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--report", default=None, help="Path to qa_env_report.json")
    ap.add_argument("--episode", default=None, help="Episode directory to inspect live with Playwright")
    ap.add_argument("--json-out", default=None, help="Optional path to save audit summary JSON")
    args = ap.parse_args()

    if args.report:
        raw = json.loads(Path(args.report).read_text(encoding="utf-8"))
    elif args.episode:
        raw = _run_live_inspect(Path(args.episode))
    else:
        ap.error("Provide either --report <qa_env_report.json> or --episode <ep_dir>")

    result = audit_report(raw)
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(result, indent=2), encoding="utf-8")

    print(json.dumps(result, indent=2))
    print(f"\n[ENV QA VERDICT] {result['verdict']} | {result['shots_passed']}/{result['shot_count']} shots passed | errors={len(result['failures'])} | warnings={len(result['warnings'])}")
    if result["verdict"] != "PASS":
        sys.exit(1)


if __name__ == "__main__":
    main()
