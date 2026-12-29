"""Engine v6 (M2) — 12fps Low-Res Animatic & Zoomed Feet/Prop Tight-Crop QA Sheet Generator.

Produces two fast pre-final human-approval artifacts:
  1. `animatic_12fps.mp4`: 540x960 12fps preview muxed with the REAL final approved audio
     (catches pacing, foot sliding, animation pops, and caption timing BEFORE full 24fps render!).
  2. `qa_crops_feet_props.jpg`: Zoomed tight-crop strips around the lower-third ankle/feet zone
     and center hero-prop zone of every shot (so ankle clipping & crude props cannot hide in tiny thumbnails!).

Usage (on Colab L4 or local):
    python3 engine/preview_animatic.py modes/2.5d/stories/<ep_slug> --fps 12 --scale 0.5
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from io import BytesIO
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from build_episode import (  # noqa: E402
    _build_launch_kwargs,
    _close_shot_page,
    _detect_resources,
    _find_chrome,
    _open_fresh_shot_page,
    _probe_gpu_backend,
    _start_server,
)
from sfx_and_mix import _get_ffmpeg_exe  # noqa: E402


def make_zoomed_feet_prop_crop_sheet(
    shot_frames: list[tuple[str, bytes]],
    dst_path: Path,
    tile_w: int = 360,
    tile_h: int = 240,
) -> Path:
    """Build a 2-column-per-shot zoomed crop sheet: [Feet/Ankle Lower Band | Center Hero Prop Zone]."""
    if not shot_frames:
        raise ValueError("Cannot build crop sheet from 0 frames")
    rows = len(shot_frames)
    sheet = Image.new("RGB", (tile_w * 2, tile_h * rows), (12, 14, 20))
    draw = ImageDraw.Draw(sheet)

    for idx, (label, png_bytes) in enumerate(shot_frames):
        im = Image.open(BytesIO(png_bytes)).convert("RGB")
        w, h = im.size
        # Left crop: zoomed lower-body / feet / floor contact zone (y in [58%..98%], x in [12%..88%])
        feet_crop = im.crop((int(w * 0.12), int(h * 0.58), int(w * 0.88), int(h * 0.98))).resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        # Right crop: zoomed center hero prop / torso-face zone (y in [22%..66%], x in [10%..90%])
        prop_crop = im.crop((int(w * 0.10), int(h * 0.22), int(w * 0.90), int(h * 0.66))).resize((tile_w, tile_h), Image.Resampling.LANCZOS)

        y0 = idx * tile_h
        sheet.paste(feet_crop, (0, y0))
        sheet.paste(prop_crop, (tile_w, y0))

        draw.rectangle([6, y0 + 6, 250, y0 + 28], fill=(0, 0, 0))
        draw.text((12, y0 + 10), f"{label} | FEET/FLOOR", fill=(255, 216, 61))
        draw.rectangle([tile_w + 6, y0 + 6, tile_w + 260, y0 + 28], fill=(0, 0, 0))
        draw.text((tile_w + 12, y0 + 10), f"{label} | HERO PROP/FACE", fill=(125, 211, 252))

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(dst_path, quality=92)
    return dst_path


def build_animatic_and_crops(
    ep_dir: Path,
    fps: int = 12,
    scale: float = 0.5,
    gpu_req: str = "auto",
    enforce_md_rules: bool = True,
) -> dict[str, Any]:
    if enforce_md_rules:
        from qa_md_rules import check_md_rules, format_violation_banner
        md_res = check_md_rules(ep_dir, repo_root=ROOT_DIR)
        if not md_res["pass"]:
            banner = format_violation_banner(md_res)
            print(banner, file=sys.stderr)
            raise RuntimeError(f"MD_RULES_BLOCKED: {md_res['violation_count']} violation(s) — fix before rendering animatic.")
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    stage_html = episode.get("stage_html", "modes/2.5d/engine/web/stage_25d.html")
    timings_p = ep_dir / "out" / "audio" / "timings.json"
    if not timings_p.exists():
        timings_p = ep_dir / "voice" / "timings.json"
    timings = json.loads(timings_p.read_text(encoding="utf-8"))
    mix_p = ep_dir / "out" / "audio" / "mix_final.wav"

    out_dir = ep_dir / "out" / "final"
    out_dir.mkdir(parents=True, exist_ok=True)
    anim_mp4 = out_dir / "animatic_12fps.mp4"
    crop_jpg = out_dir / "qa_crops_feet_props.jpg"

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    rel_tm = timings_p.relative_to(ROOT_DIR).as_posix()
    ep_url, tm_url = f"/{rel_ep}/episode.json", f"/{rel_tm}"

    res = _detect_resources()
    has_gpu = bool(res["gpu_name"]) and res["vram_total_gb"] >= 2.0
    if gpu_req == "d3d11":
        webgl_backend, webgl_renderer = "d3d11", "d3d11_requested"
    else:
        webgl_backend, webgl_renderer, _ = _probe_gpu_backend(has_gpu, gpu_req)

    total_frames = int(round(float(timings["duration"]) * fps))
    line_map = {lt["id"]: lt for lt in timings["lines"]}
    mid_frames: dict[int, str] = {}
    for sh in episode["shots"]:
        sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
        s = float(sh["start"]) if "start" in sh else sl["start"]
        e = float(sh["end"]) if "end" in sh else el["end"]
        mid_f = min(total_frames - 1, max(0, int(round(((s + e) * 0.5) * fps))))
        mid_frames[mid_f] = sh["id"]

    httpd, port = _start_server()
    chrome = _find_chrome()
    ff = _get_ffmpeg_exe()
    crop_inputs: list[tuple[str, bytes]] = []
    errors: list[str] = []

    try:
        with sync_playwright() as p:
            kw = _build_launch_kwargs(webgl_backend, chrome)
            try:
                browser = p.chromium.launch(**kw)
            except Exception:
                kw.pop("channel", None)
                browser = p.chromium.launch(**kw)

            cmd = [
                ff, "-y", "-v", "error",
                "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
            ]
            if mix_p.exists():
                cmd.extend(["-i", str(mix_p), "-c:a", "aac", "-b:a", "128k", "-shortest"])
            cmd.extend(["-vf", "scale=540:960:flags=bilinear", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(anim_mp4)])
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
            assert proc.stdin is not None

            t0_render = time.time()
            frames_rendered = 0
            # Fresh page per shot (same driver discipline as M1!)
            for sh in episode["shots"]:
                sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
                s = float(sh["start"]) if "start" in sh else sl["start"]
                e = float(sh["end"]) if "end" in sh else el["end"]
                sf_i = max(0, int(round(s * fps)))
                ef_i = min(total_frames, max(sf_i + 1, int(round(e * fps))))
                page, _ = _open_fresh_shot_page(browser, port, stage_html, ep_url, tm_url, scale, s, errors, f"ANIM:{sh['id']}")
                if webgl_renderer == "d3d11_requested":
                    webgl_renderer = str(page.evaluate("() => { const c=document.getElementById('gl'); const g=c&&(c.getContext('webgl2')||c.getContext('webgl')); const d=g&&g.getExtension('WEBGL_debug_renderer_info'); return d?String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)):(g?String(g.getParameter(g.RENDERER)):'NO_GL'); }"))
                try:
                    for fi in range(sf_i, ef_i):
                        page.evaluate("(t) => window.setFrame(t)", fi / fps)
                        jpg = page.screenshot(type="jpeg", quality=82, animations="disabled", timeout=120000)
                        proc.stdin.write(jpg)
                        frames_rendered += 1
                        if fi in mid_frames:
                            crop_inputs.append((mid_frames[fi], jpg))
                finally:
                    _close_shot_page(page)
            elapsed_s = round(time.time() - t0_render, 2)
            sec_per_frame = round(elapsed_s / max(1, frames_rendered), 4)

            proc.stdin.close()
            ret = proc.wait()
            browser.close()
            if ret != 0:
                raise RuntimeError(f"Animatic FFmpeg failed ({ret})")
    finally:
        httpd.shutdown()

    if crop_inputs:
        make_zoomed_feet_prop_crop_sheet(crop_inputs, crop_jpg)

    return {
        "animatic_mp4": str(anim_mp4),
        "crop_sheet_jpg": str(crop_jpg),
        "frames": frames_rendered,
        "fps": fps,
        "elapsed_s": elapsed_s,
        "sec_per_frame": sec_per_frame,
        "webgl_backend": webgl_backend,
        "webgl_renderer": webgl_renderer,
        "errors": errors,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Build 12fps local/Colab animatic + zoomed feet/prop crop sheet (M2).")
    ap.add_argument("episode_dir")
    ap.add_argument("--fps", type=int, default=12)
    ap.add_argument("--scale", type=float, default=0.5)
    ap.add_argument("--gpu", default="auto", choices=["auto", "egl", "d3d11", "swiftshader"])
    args = ap.parse_args()
    res = build_animatic_and_crops(Path(args.episode_dir).resolve(), fps=args.fps, scale=args.scale, gpu_req=args.gpu)
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
