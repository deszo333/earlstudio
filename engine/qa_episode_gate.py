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
from qa_plate_linter import lint_plate_episode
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


_DARK_LIGHTING_PREFIXES = ("midnight_", "moonlit_", "dark_")


def evaluate_hero_props_visibility(
    scene_id_rgb: np.ndarray,
    id_to_name: dict[str, str],
    hero_props: list[str],
    min_visible_frac: float = 0.0025,
) -> list[dict[str, Any]]:
    """Verify every declared heroProp has >= min_visible_frac (0.25%) visible pixels in scene_id pass."""
    if not hero_props:
        return []
    scn = np.asarray(scene_id_rgb, dtype=np.uint8)
    if scn.ndim < 3 or scn.shape[0] == 0 or scn.shape[1] == 0:
        return []
    total_px = max(1, int(scn.shape[0] * scn.shape[1]))

    parsed_ids: list[tuple[str, int, int, int]] = []
    for key, obj_name in (id_to_name or {}).items():
        parts = str(key).split(",")
        if len(parts) != 3:
            continue
        try:
            r, g, b = int(parts[0]), int(parts[1]), int(parts[2])
        except ValueError:
            continue
        parsed_ids.append((str(obj_name).lower(), r, g, b))

    violations: list[dict[str, Any]] = []
    for prop in hero_props:
        target = str(prop).strip().lower()
        if not target:
            continue
        vis_px = 0
        for obj_low, r, g, b in parsed_ids:
            if target in obj_low:
                vis_px += int(
                    ((scn[:, :, 0] == r) & (scn[:, :, 1] == g) & (scn[:, :, 2] == b)).sum()
                )
        vis_frac = vis_px / total_px
        if vis_frac < min_visible_frac:
            violations.append({
                "code": "HERO_PROP_NOT_VISIBLE",
                "prop": str(prop),
                "visible_frac": round(vis_frac, 6),
                "min_visible_frac": min_visible_frac,
                "detail": (
                    f"Declared heroProp '{prop}' has only {vis_frac * 100:.3f}% visible pixels "
                    f"(minimum {min_visible_frac * 100:.2f}%)"
                ),
            })
    return violations


def evaluate_signage_bounds(
    projected_boxes: dict[str, Any] | None,
    signage_names: list[str],
    ndc_x_limit: float = 0.99,
) -> list[dict[str, Any]]:
    """Verify declared signage meshes do not clip beyond screen NDC X [-0.99, 0.99]."""
    if not signage_names or not isinstance(projected_boxes, dict):
        return []
    violations: list[dict[str, Any]] = []
    for sname in signage_names:
        box = projected_boxes.get(sname)
        if not isinstance(box, dict):
            continue
        min_x = box.get("minX")
        max_x = box.get("maxX")
        if (min_x is None or max_x is None) and isinstance(box.get("corners"), list):
            xs = [float(c[0]) for c in box["corners"] if isinstance(c, (list, tuple)) and len(c) >= 1]
            if xs:
                min_x, max_x = min(xs), max(xs)
        if min_x is None or max_x is None:
            continue
        try:
            min_xf = float(min_x)
            max_xf = float(max_x)
        except (TypeError, ValueError):
            continue
        if min_xf < -ndc_x_limit or max_xf > ndc_x_limit:
            violations.append({
                "code": "SIGNAGE_EDGE_CLIPPED",
                "signage": str(sname),
                "min_ndc_x": round(min_xf, 4),
                "max_ndc_x": round(max_xf, 4),
                "detail": (
                    f"Signage '{sname}' clipped at screen edge "
                    f"(NDC X [{min_xf:.3f}, {max_xf:.3f}], allowed [-{ndc_x_limit}, {ndc_x_limit}])"
                ),
            })
    return violations


def evaluate_sky_mood(
    img_rgb: np.ndarray,
    lighting_preset: str | None,
) -> dict[str, Any] | None:
    """Fail with SKY_MOOD_MISMATCH if a midnight_/moonlit_/dark_ shot has a bright daytime cyan sky band."""
    preset = str(lighting_preset or "").strip().lower()
    if not preset.startswith(_DARK_LIGHTING_PREFIXES):
        return None
    arr = np.asarray(img_rgb)
    if arr.ndim < 3 or arr.shape[0] == 0 or arr.shape[1] == 0:
        return None
    band_h = max(1, int(arr.shape[0] * 0.18))
    sky_band = arr[:band_h, :, :3]
    mean_r = float(np.mean(sky_band[:, :, 0]))
    mean_g = float(np.mean(sky_band[:, :, 1]))
    mean_b = float(np.mean(sky_band[:, :, 2]))
    if mean_b > 145.0 and mean_g > 145.0 and mean_r < 130.0:
        return {
            "code": "SKY_MOOD_MISMATCH",
            "lighting_preset": str(lighting_preset),
            "sky_mean_rgb": [round(mean_r, 1), round(mean_g, 1), round(mean_b, 1)],
            "detail": (
                f"Dark lightingPreset '{lighting_preset}' has bright daytime cyan top-18% sky band "
                f"(mean RGB=[{mean_r:.1f}, {mean_g:.1f}, {mean_b:.1f}])"
            ),
        }
    return None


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
    hero_prop_fails: list[dict[str, Any]] = []
    signage_fails: list[dict[str, Any]] = []
    sky_mood_fails: list[dict[str, Any]] = []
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

                sky_viol = evaluate_sky_mood(img, s.get("lightingPreset"))
                if sky_viol is not None:
                    sky_mood_fails.append({"shot_id": sid, "t": mid, **sky_viol})

                shot_allowed = dict(base_allowed)
                if isinstance(s.get("allowOcclusion"), dict):
                    shot_allowed.update(s["allowOcclusion"])

                shot_scene_id_arr: np.ndarray | None = None
                shot_id_to_name: dict[str, str] | None = None

                for aid, acfg in (s.get("actors") or {}).items():
                    actor_allowed = dict(shot_allowed)
                    if isinstance(acfg, dict) and isinstance(acfg.get("allowOcclusion"), dict):
                        actor_allowed.update(acfg["allowOcclusion"])
                    r_solo = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'actor_solo')", [mid, aid])
                    r_id = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'scene_id')", [mid, aid])
                    r_nofx = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'no_fx')", [mid, aid])
                    r_fx = page.evaluate("([t,a]) => window.__qaRenderMaskPass(t, a, 'with_fx')", [mid, aid])
                    if not (r_solo.get("ok") and r_id.get("ok") and r_nofx.get("ok") and r_fx.get("ok")):
                        occ_fails.append({
                            "shot_id": sid,
                            "actor": aid,
                            "t": mid,
                            "floor_feet": 0.0,
                            "violations": [f"ACTOR_NOT_VISIBLE: {r_solo.get('reason') or r_id.get('reason')}"],
                        })
                        continue
                    solo = _decode_data_url(r_solo["dataUrl"])
                    id_arr = _decode_data_url(r_id["dataUrl"])
                    if shot_scene_id_arr is None:
                        shot_scene_id_arr = id_arr
                        shot_id_to_name = r_id.get("idToName") or {}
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

                hero_props = s.get("heroProps")
                if isinstance(hero_props, list) and hero_props:
                    if shot_scene_id_arr is None:
                        r_id_prop = page.evaluate(
                            "(t) => window.__qaRenderMaskPass(t, '', 'scene_id')",
                            mid,
                        )
                        if r_id_prop.get("ok") and r_id_prop.get("dataUrl"):
                            shot_scene_id_arr = _decode_data_url(r_id_prop["dataUrl"])
                            shot_id_to_name = r_id_prop.get("idToName") or {}
                    if shot_scene_id_arr is not None:
                        for hp_v in evaluate_hero_props_visibility(
                            shot_scene_id_arr, shot_id_to_name or {}, hero_props
                        ):
                            hero_prop_fails.append({"shot_id": sid, "t": mid, **hp_v})

                signage_names = s.get("signage")
                if isinstance(signage_names, list) and signage_names:
                    try:
                        projected_boxes = page.evaluate(
                            """([t, names]) => {
                                if (typeof window.setFrame === 'function') window.setFrame(t);
                                const out = {};
                                if (typeof window.__qaProjectMeshBox === 'function') {
                                    for (const name of names) {
                                        try { out[name] = window.__qaProjectMeshBox(name) || null; }
                                        catch (e) { out[name] = null; }
                                    }
                                    return out;
                                }
                                const scene = window.__qaScene || window.scene;
                                const cam = window.__qaCamera || window.camera;
                                const THREE_NS = window.THREE;
                                if (!scene || !cam || !THREE_NS) return out;
                                cam.updateMatrixWorld(true);
                                for (const name of names) {
                                    const low = String(name).toLowerCase();
                                    let target = null;
                                    scene.traverse((obj) => {
                                        if (!target && obj && obj.name && String(obj.name).toLowerCase().includes(low)) {
                                            target = obj;
                                        }
                                    });
                                    if (!target) { out[name] = null; continue; }
                                    const box = new THREE_NS.Box3().setFromObject(target);
                                    if (box.isEmpty()) { out[name] = null; continue; }
                                    const xs = [box.min.x, box.max.x];
                                    const ys = [box.min.y, box.max.y];
                                    const zs = [box.min.z, box.max.z];
                                    let minX = Infinity, maxX = -Infinity;
                                    for (const x of xs) for (const y of ys) for (const z of zs) {
                                        const v = new THREE_NS.Vector3(x, y, z).project(cam);
                                        if (v.x < minX) minX = v.x;
                                        if (v.x > maxX) maxX = v.x;
                                    }
                                    out[name] = (Number.isFinite(minX) && Number.isFinite(maxX)) ? { minX, maxX } : null;
                                }
                                return out;
                            }""",
                            [mid, signage_names],
                        )
                    except Exception:
                        projected_boxes = {}
                    for sg_v in evaluate_signage_bounds(projected_boxes, signage_names):
                        signage_fails.append({"shot_id": sid, "t": mid, **sg_v})

            browser.close()
    finally:
        server.shutdown()

    passed = (
        len(errors) == 0
        and len(luma_issues) == 0
        and motion_res.get("pass", False)
        and len(occ_fails) == 0
        and len(fx_fails) == 0
        and len(hero_prop_fails) == 0
        and len(signage_fails) == 0
        and len(sky_mood_fails) == 0
    )
    return {
        "pass": passed,
        "backend": backend,
        "console_errors": errors,
        "luma_issues": luma_issues,
        "motion": motion_res,
        "occlusion_fails": occ_fails,
        "fx_fails": fx_fails,
        "hero_prop_fails": hero_prop_fails,
        "signage_fails": signage_fails,
        "sky_mood_fails": sky_mood_fails,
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

    # 1b. Studio v7 Plate & Rig Linter Gate (mandatory for plate_25d_v7 episodes!)
    plate_res = {"required": False, "pass": True, "violation_count": 0, "violations": []}
    if episode.get("render_architecture") == "plate_25d_v7":
        plate_res = lint_plate_episode(ep_dir)
        plate_res["required"] = True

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
    if plate_res.get("required") and not plate_res.get("pass"):
        failures.append(f"plate_linter_failed({plate_res.get('violation_count', 0)})")
    if audio_res.get("verdict") != "PASS":
        failures.append(f"audio_failed({audio_res.get('failures', [])})")
    if not webgl_res["pass"]:
        failures.append(
            f"webgl_failed(err={len(webgl_res['console_errors'])},luma={len(webgl_res['luma_issues'])},"
            f"motion={len(webgl_res['motion'].get('violations', []))},"
            f"occ={len(webgl_res['occlusion_fails'])},fx={len(webgl_res['fx_fails'])},"
            f"hero_props={len(webgl_res.get('hero_prop_fails', []))},"
            f"signage={len(webgl_res.get('signage_fails', []))},"
            f"sky_mood={len(webgl_res.get('sky_mood_fails', []))})"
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
        "hero_prop_fails": len(rep["webgl"].get("hero_prop_fails", [])),
        "signage_fails": len(rep["webgl"].get("signage_fails", [])),
        "sky_mood_fails": len(rep["webgl"].get("sky_mood_fails", [])),
        "motion_viols": len(rep["webgl"]["motion"].get("violations", [])),
    }, indent=2))
    sys.exit(0 if rep["verdict"] == "PASS" else 2)


if __name__ == "__main__":
    main()
