"""Parallel multi-worker episode builder for Earl Studio (VM & Google Colab).

Usage:
    python3 engine/build_episode.py stories/ep01-pov-ng-anak/pt1 [--stills-only] [--workers 4] [--fps 24]
"""

import argparse
import concurrent.futures
import functools
import http.server
import json
import multiprocessing
import os
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from sfx_and_mix import mix_audio  # noqa: E402
from tts_edge_draft import build_voiceover  # noqa: E402


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _start_server() -> tuple[http.server.ThreadingHTTPServer, int]:
    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def _find_chrome() -> str | None:
    for cand in ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]:
        if os.path.exists(cand):
            return cand
    return None


def _launch_args() -> list[str]:
    return [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist",
        "--no-sandbox",
        "--disable-dev-shm-usage",
    ]


def _render_chunk(
    worker_id: int,
    start_f: int,
    end_f: int,
    fps: int,
    port: int,
    stage_html: str,
    ep_url: str,
    tm_url: str,
    chunk_mp4: str,
    scale: float,
) -> tuple[int, int]:
    chrome = _find_chrome()
    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
        "-vf", "scale=1080:1920:flags=lanczos",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
        chunk_mp4,
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    with sync_playwright() as p:
        kwargs: dict[str, Any] = {"headless": True, "args": _launch_args()}
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=scale)
        page.goto(f"http://127.0.0.1:{port}/{stage_html}", wait_until="networkidle")
        page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])

        total = end_f - start_f
        for i, fi in enumerate(range(start_f, end_f)):
            page.evaluate("(t) => window.setFrame(t)", fi / fps)
            proc.stdin.write(page.screenshot(type="jpeg", quality=90))
            if i % 40 == 0 or i == total - 1:
                print(f"[W{worker_id}] {i+1}/{total} frames", flush=True)
        browser.close()

    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"Worker {worker_id} FFmpeg failed ({ret})")
    return worker_id, total


def _make_contact_sheet(stills: list[tuple[str, Path]], dst: Path) -> None:
    cols = min(4, len(stills))
    rows = (len(stills) + cols - 1) // cols
    tw, th = 270, 480
    sheet = Image.new("RGB", (cols * tw, rows * th), (12, 14, 20))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, sp) in enumerate(stills):
        im = Image.open(sp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        r, c = idx // cols, idx % cols
        sheet.paste(im, (c * tw, r * th))
        draw.rectangle([c * tw + 6, r * th + 6, c * tw + 205, r * th + 32], fill=(0, 0, 0))
        draw.text((c * tw + 12, r * th + 12), label, fill=(255, 216, 61))
    sheet.save(dst, quality=92)
    print(f"[QA] Saved {dst}", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("episode_dir")
    ap.add_argument("--stills-only", action="store_true")
    ap.add_argument("--skip-audio", action="store_true")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--scale", type=float, default=0.6667)
    args = ap.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    stage_html = episode.get("stage_html", "engine/web/ep01_pt1.html")

    timings_p = ep_dir / "out" / "audio" / "timings.json"
    mix_p = ep_dir / "out" / "audio" / "mix_final.wav"
    if args.skip_audio and timings_p.exists() and mix_p.exists():
        timings = json.loads(timings_p.read_text(encoding="utf-8"))
        print("[SKIP] Reusing audio & timings", flush=True)
    else:
        timings = build_voiceover(ep_dir, episode)
        mix_p = mix_audio(ep_dir, episode, timings)

    final_dir = ep_dir / "out" / "final"
    stills_dir = ep_dir / "out" / "stills"
    final_dir.mkdir(parents=True, exist_ok=True)
    stills_dir.mkdir(parents=True, exist_ok=True)

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    ep_url = f"/{rel_ep}/episode.json"
    tm_url = f"/{rel_ep}/out/audio/timings.json"

    httpd, port = _start_server()
    line_map = {lt["id"]: lt for lt in timings["lines"]}

    # Always generate fresh contact sheet QA first
    chrome = _find_chrome()
    errors: list[str] = []
    still_paths: list[tuple[str, Path]] = []
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {"headless": True, "args": _launch_args()}
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=0.5)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(f"http://127.0.0.1:{port}/{stage_html}", wait_until="networkidle")
        page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])

        for i, sh in enumerate(episode["shots"]):
            sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
            s = sl["start"] + sh.get("start_offset", 0)
            e = el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
            mt = (s + e) * 0.5
            page.evaluate("(t) => window.setFrame(t)", mt)
            sp = stills_dir / f"S{i+1:02d}_{s:.1f}s.png"
            page.screenshot(path=str(sp), type="png")
            still_paths.append((f"S{i+1:02d} {s:.1f}s {sh['id']}", sp))
        browser.close()

    sheet_p = final_dir / "contact_sheet.jpg"
    _make_contact_sheet(still_paths, sheet_p)
    shutil.copy2(timings_p, final_dir / "timings.json")

    if args.stills_only:
        report = {"status": "stills_only", "duration": timings["duration"], "errors": errors}
        (final_dir / "run_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        httpd.shutdown()
        print(f"[DONE] Stills complete | errors={len(errors)}", errors[:3] if errors else "", flush=True)
        return

    # Parallel chunk render
    t0 = time.time()
    total_frames = int(round(float(timings["duration"]) * args.fps))
    cpu_cnt = os.cpu_count() or 2
    workers = max(1, min(args.workers, total_frames, cpu_cnt))
    chunk_dir = ep_dir / "out" / "chunks"
    chunk_dir.mkdir(parents=True, exist_ok=True)
    bounds = [(i * total_frames) // workers for i in range(workers + 1)]
    chunk_files = [chunk_dir / f"chunk_{i:02d}.mp4" for i in range(workers)]

    print(f"[RENDER] {total_frames} frames @ {args.fps}fps across {workers} workers (cpus={cpu_cnt})...", flush=True)
    mp_ctx = multiprocessing.get_context("spawn")
    with concurrent.futures.ProcessPoolExecutor(max_workers=workers, mp_context=mp_ctx) as ex:
        futs = [
            ex.submit(
                _render_chunk, i, bounds[i], bounds[i + 1], args.fps, port,
                stage_html, ep_url, tm_url, str(chunk_files[i]), args.scale,
            )
            for i in range(workers)
        ]
        for f in concurrent.futures.as_completed(futs):
            wid, cnt = f.result()
            print(f"[RENDER] Worker {wid} done ({cnt} frames)", flush=True)

    concat_txt = chunk_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{cf.name}'" for cf in chunk_files) + "\n", encoding="utf-8")
    out_mp4 = final_dir / f"{episode['id']}.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-i", str(mix_p),
            "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
            "-shortest", "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    httpd.shutdown()

    elapsed = round(time.time() - t0, 1)
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    report = {
        "status": "complete",
        "episode_id": episode["id"],
        "duration_s": timings["duration"],
        "word_count": timings["word_count"],
        "wps": timings["wps"],
        "fps": args.fps,
        "workers": workers,
        "render_time_s": elapsed,
        "mp4_file": out_mp4.name,
        "mp4_size_mb": size_mb,
        "console_errors": errors,
    }
    (final_dir / "run_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"[DONE] {out_mp4} ({size_mb} MB) in {elapsed}s | errors={len(errors)}", flush=True)


if __name__ == "__main__":
    main()
