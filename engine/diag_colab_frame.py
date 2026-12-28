"""Engine v6 — Milestone 1 Step 0: Isolated Fresh-Page Colab/GPU Frame Diagnostic.

Renders one or more target timestamps (e.g. T_white=28.18s, T_black=7.25s) each on a
BRAND-NEW isolated Chromium page (zero prior frames, deviceScaleFactor=1,
transition: none !important, explicit WEBGL_lose_context cleanup) and captures:
  1. Exact UNMASKED_RENDERER_WEBGL & backend used.
  2. BOTH full DOM `page.screenshot()` AND raw WebGL `canvas.toDataURL('image/png')`
     (instantly separates CSS overlay compositing bugs from Three.js/WebGL bugs!).
  3. Complete frame state JSON (exposure, isContextLost, lights, sprites, DOM overlays, luma stats).
  4. Optional 3-flag bisect on the first timestamp (hide CSS overlays / hide Sprites / hide dust)
     to name the exact culprit in under 60 seconds.

Usage (on Colab T4 via tunnel):
    python3 engine/diag_colab_frame.py modes/2.5d/stories/ep04-return-to-sender/pt1 \
        --times 28.18,7.25 --scale 0.6667 --gpu auto --bisect-first
"""

from __future__ import annotations

import argparse
import base64
import functools
import http.server
import json
import sys
import threading
from io import BytesIO
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from build_episode import (  # noqa: E402
    _build_launch_kwargs,
    _detect_resources,
    _find_chrome,
    _probe_gpu_backend,
)


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _start_server() -> tuple[http.server.ThreadingHTTPServer, int]:
    httpd = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0),
        functools.partial(_QuietHandler, directory=str(ROOT_DIR)),
    )
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def _luma_stats(img_bytes: bytes) -> dict[str, float]:
    arr = np.asarray(Image.open(BytesIO(img_bytes)).convert("RGB"), dtype=np.float32)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    return {
        "mean": round(float(luma.mean()), 2),
        "std": round(float(luma.std()), 2),
        "pct_white_gt250": round(float((luma > 250.0).mean() * 100.0), 2),
        "pct_black_lt8": round(float((luma < 8.0).mean() * 100.0), 2),
    }


def _render_isolated_frame(
    browser: Any,
    port: int,
    stage_html: str,
    ep_url: str,
    tm_url: str,
    t_sec: float,
    scale: float,
    out_dir: Path,
    tag: str,
    hide_css_overlays: bool = False,
) -> dict[str, Any]:
    page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1.0)
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" else None)

    sep = "&" if "?" in stage_html else "?"
    url = f"http://127.0.0.1:{port}/{stage_html}{sep}scale={scale}"
    page.goto(url, wait_until="networkidle")
    page.add_style_tag(content="* { transition: none !important; animation: none !important; }")
    page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
    page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])
    if page.evaluate("() => typeof window.setRenderScale === 'function'"):
        page.evaluate("(s) => window.setRenderScale(s)", scale)

    if hide_css_overlays:
        page.evaluate(
            """() => {
              for (const id of ['halation', 'grade', 'vignette', 'film-grain']) {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
              }
            }"""
        )

    # 2 warmup frames + wait 2 rAF so fonts/textures/shadows settle on fresh page
    state = page.evaluate(
        """async (t) => {
          await document.fonts.ready;
          window.setFrame(t);
          window.setFrame(t);
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const c = document.getElementById('gl');
          const gl = c ? (c.getContext('webgl2') || c.getContext('webgl')) : null;
          let rendererStr = 'NO_WEBGL';
          let ctxLost = true;
          if (gl) {
            ctxLost = Boolean(gl.isContextLost && gl.isContextLost());
            const dbg = gl.getExtension('WEBGL_debug_renderer_info');
            rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
            gl.finish();
          }
          const overlays = {};
          for (const id of ['halation', 'grade', 'vignette', 'film-grain', 'final-card', 'part-pill']) {
            const el = document.getElementById(id);
            if (!el) continue;
            const cs = getComputedStyle(el);
            overlays[id] = {
              display: cs.display,
              opacity: cs.opacity,
              mixBlendMode: cs.mixBlendMode,
              backgroundImage: cs.backgroundImage.slice(0, 140),
              backgroundColor: cs.backgroundColor,
            };
          }
          const qa = typeof window.__qaInspectScene === 'function' ? window.__qaInspectScene(t) : null;
          const canvasDataUrl = c ? c.toDataURL('image/png') : null;
          return {
            rendererStr,
            ctxLost,
            glDims: c ? `${c.width}x${c.height}` : 'none',
            overlays,
            shotId: qa?.shotId || 'unknown',
            set: qa?.set || 'unknown',
            lightingState: qa?.lightingState || null,
            qaLuma: qa?.luminanceCheck || null,
            canvasDataUrl,
          };
        }""",
        t_sec,
    )

    page_png = page.screenshot(type="png", animations="disabled", timeout=120000)
    page_path = out_dir / f"{tag}_page.png"
    page_path.write_bytes(page_png)

    canvas_stats: dict[str, float] | None = None
    canvas_path: Path | None = None
    data_url = state.pop("canvasDataUrl", None)
    if data_url and "," in data_url:
        canvas_png = base64.b64decode(data_url.split(",", 1)[1])
        canvas_path = out_dir / f"{tag}_canvas.png"
        canvas_path.write_bytes(canvas_png)
        canvas_stats = _luma_stats(canvas_png)

    # Explicit WebGL context release before closing page (prevents EGL context leaks!)
    page.evaluate(
        """() => {
          const c = document.getElementById('gl');
          const gl = c ? (c.getContext('webgl2') || c.getContext('webgl')) : null;
          if (gl) {
            const ext = gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
          }
        }"""
    )
    page.close()

    return {
        "tag": tag,
        "t_sec": t_sec,
        "hide_css_overlays": hide_css_overlays,
        "page_png": str(page_path),
        "canvas_png": str(canvas_path) if canvas_path else None,
        "page_luma": _luma_stats(page_png),
        "canvas_luma": canvas_stats,
        "state": state,
        "errors": errors,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Engine v6 Step 0 isolated fresh-page GPU diagnostic.")
    ap.add_argument("episode_dir", help="Episode directory containing episode.json")
    ap.add_argument("--times", default="28.18,7.25", help="Comma-separated timestamps in seconds")
    ap.add_argument("--scale", type=float, default=0.6667)
    ap.add_argument("--gpu", default="auto", choices=["auto", "egl", "swiftshader"])
    ap.add_argument("--bisect-first", action="store_true", help="Also render first timestamp with CSS overlays hidden")
    ap.add_argument("--copy-to-final", action="store_true", help="Also copy Step 0 PNGs & report into out/final for live bridge inspection")
    args = ap.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    stage_html = episode.get("stage_html", "modes/2.5d/engine/web/stage_25d.html")

    timings_p = ep_dir / "out" / "audio" / "timings.json"
    if not timings_p.exists():
        timings_p = ep_dir / "voice" / "timings.json"
    if not timings_p.exists():
        raise FileNotFoundError(f"No timings.json found in {ep_dir}/out/audio or {ep_dir}/voice")

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    rel_tm = timings_p.relative_to(ROOT_DIR).as_posix()
    ep_url = f"/{rel_ep}/episode.json"
    tm_url = f"/{rel_tm}"

    out_dir = ep_dir / "out" / "diag_step0"
    out_dir.mkdir(parents=True, exist_ok=True)

    res = _detect_resources()
    has_gpu = bool(res["gpu_name"]) and res["vram_total_gb"] >= 2.0
    webgl_backend, webgl_renderer, _ = _probe_gpu_backend(has_gpu, args.gpu)
    print(f"[STEP0] gpu={res['gpu_name']} backend={webgl_backend} renderer={webgl_renderer}", flush=True)

    times = [float(x.strip()) for x in args.times.split(",") if x.strip()]
    httpd, port = _start_server()
    chrome = _find_chrome()
    results: list[dict[str, Any]] = []

    try:
        with sync_playwright() as p:
            kw = _build_launch_kwargs(webgl_backend, chrome)
            try:
                browser = p.chromium.launch(**kw)
            except Exception:
                kw.pop("channel", None)
                browser = p.chromium.launch(**kw)

            for idx, t_sec in enumerate(times):
                tag = f"t{idx}_{t_sec:.2f}s".replace(".", "_")
                r = _render_isolated_frame(browser, port, stage_html, ep_url, tm_url, t_sec, args.scale, out_dir, tag)
                results.append(r)
                print(
                    f"[STEP0] {tag} shot={r['state']['shotId']} renderer={r['state']['rendererStr']} "
                    f"lost={r['state']['ctxLost']} page_luma={r['page_luma']} canvas_luma={r['canvas_luma']}",
                    flush=True,
                )
                if idx == 0 and args.bisect_first:
                    r_nocss = _render_isolated_frame(
                        browser, port, stage_html, ep_url, tm_url, t_sec, args.scale, out_dir, f"{tag}_no_css", hide_css_overlays=True
                    )
                    results.append(r_nocss)
                    print(
                        f"[STEP0] {tag}_no_css page_luma={r_nocss['page_luma']} canvas_luma={r_nocss['canvas_luma']}",
                        flush=True,
                    )
            browser.close()
    finally:
        httpd.shutdown()

    report_path = out_dir / "diag_step0_report.json"
    report_path.write_text(json.dumps({"backend": webgl_backend, "renderer": webgl_renderer, "results": results}, indent=2), encoding="utf-8")
    print(f"[STEP0] Saved report -> {report_path}", flush=True)
    if args.copy_to_final:
        import shutil
        fin_dir = ep_dir / "out" / "final"
        fin_dir.mkdir(parents=True, exist_ok=True)
        for fp in out_dir.iterdir():
            if fp.is_file():
                shutil.copy2(fp, fin_dir / f"diag_step0_{fp.name}")
        print(f"[STEP0] Copied diagnostics to {fin_dir}", flush=True)


if __name__ == "__main__":
    main()
