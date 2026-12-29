"""Parallel multi-worker episode builder for Earl Studio (VM & Google Colab).

Architecture (DP-029 speed restructure):
- Hardware detection & WebGL2 GPU backend probe run FIRST (logs UNMASKED_RENDERER_WEBGL).
- Full MP4 renders SKIP the slow pre-render CPU contact sheet and start parallel
  workers immediately; contact_sheet.jpg is extracted from the finished MP4 via
  FFmpeg in ~1s afterward.
- Passes ?scale=<s> & calls window.setRenderScale(s) so Three.js actually shrinks its
  internal WebGL drawingBuffer while HTML captions remain sharp 1080x1920 (no redundant
  FFmpeg Lanczos upscale pass).
- Removes the DP-027 CDP optimizeForSpeed regression in favor of fast JPEG screenshots.
- Uses /dev/shm RAM disk for intermediate chunk MP4s when available.
- Uses NVENC preset p2 (cq 19) for faster hardware encoding with negligible quality loss.

Usage:
    python3 engine/build_episode.py stories/ep01-pov-ng-anak/pt1 [--stills-only] [--qa-strict] [--workers auto] [--fps 24] [--scale 0.6667]
    python3 engine/build_episode.py --episode stories/ep01-pov-ng-anak/pt1 --stills-only --qa-strict
"""

import argparse
import base64
import concurrent.futures
import functools
import hashlib
import http.server
import json
import multiprocessing
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from approval_lock import verify_approval_lock  # noqa: E402
from canary_gate import evaluate_canary_frame, evaluate_canary_suite  # noqa: E402
from sfx_and_mix import mix_audio  # noqa: E402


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


def _is_software_renderer(renderer: str) -> bool:
    low = (renderer or "").lower()
    return any(tok in low for tok in ("swiftshader", "llvmpipe", "software", "subzero", "disabled", "none", "unknown"))


def _launch_args(backend: str = "swiftshader") -> list[str]:
    base = [
        "--ignore-gpu-blocklist",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-background-timer-throttling",
        "--disable-renderer-backgrounding",
    ]
    if backend == "vulkan_headless_new":
        return [
            "--headless=new",
            "--use-gl=angle",
            "--use-angle=vulkan",
            "--enable-features=Vulkan",
            "--disable-vulkan-surface",
            "--enable-webgl",
            "--enable-gpu-rasterization",
            *base,
        ]
    if backend in ("angle_egl", "egl"):
        return [
            "--use-gl=angle",
            "--use-angle=gl-egl",
            "--enable-gpu-rasterization",
            "--enable-webgl",
            *base,
        ]
    if backend == "d3d11":
        return [
            "--headless=new",
            "--use-gl=angle",
            "--use-angle=d3d11",
            "--enable-webgl",
            "--enable-gpu-rasterization",
            *base,
        ]
    if backend == "egl_native":
        return [
            "--use-gl=egl",
            "--enable-webgl",
            "--enable-gpu-rasterization",
            *base,
        ]
    return [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        *base,
    ]


def _find_nvidia_vulkan_icd() -> str | None:
    for cand in (
        "/etc/vulkan/icd.d/nvidia_icd.json",
        "/usr/share/vulkan/icd.d/nvidia_icd.json",
        "/etc/vulkan/icd.d/nvidia_icd.x86_64.json",
        "/usr/share/vulkan/icd.d/nvidia_icd.x86_64.json",
    ):
        if os.path.exists(cand):
            return cand
    return None


def _find_nvidia_egl_vendor() -> str | None:
    for d in ("/etc/glvnd/egl_vendor.d", "/usr/share/glvnd/egl_vendor.d"):
        if os.path.isdir(d):
            for fn in sorted(os.listdir(d)):
                if "nvidia" in fn.lower() and fn.endswith(".json"):
                    return os.path.join(d, fn)
    return None


def _log_gpu_diagnostics() -> dict[str, Any]:
    drv = "unknown"
    try:
        drv = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=driver_version", "--format=csv,noheader"],
            stderr=subprocess.DEVNULL, text=True, timeout=4,
        ).strip().splitlines()[0]
    except Exception:
        pass
    vk_icd = _find_nvidia_vulkan_icd()
    egl_vendor = _find_nvidia_egl_vendor()
    has_libegl_nv = any(
        os.path.exists(p)
        for p in (
            "/usr/lib/x86_64-linux-gnu/libEGL_nvidia.so.0",
            "/usr/lib/x86_64-linux-gnu/libEGL_nvidia.so",
        )
    )
    info = {"driver": drv, "vk_icd": vk_icd, "egl_vendor": egl_vendor, "libEGL_nvidia": has_libegl_nv}
    print(f"[GPU-DIAG] {info}", flush=True)
    return info


def _build_launch_kwargs(backend: str, chrome: str | None) -> dict[str, Any]:
    kwargs: dict[str, Any] = {"headless": True, "args": _launch_args(backend)}
    if chrome:
        kwargs["executable_path"] = chrome
    if backend != "swiftshader":
        # Playwright/Chromium may inject SwiftShader defaults that silently override Vulkan/EGL.
        kwargs["ignore_default_args"] = [
            "--use-angle=swiftshader-webgl",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
        ]
        # Prefer full Chromium binary (supports --headless=new GPU) instead of headless_shell when no system Chrome.
        if not chrome and backend == "vulkan_headless_new":
            kwargs["channel"] = "chromium"
        env = os.environ.copy()
        icd = _find_nvidia_vulkan_icd()
        if icd and "VK_ICD_FILENAMES" not in env:
            env["VK_ICD_FILENAMES"] = icd
        egl_v = _find_nvidia_egl_vendor()
        if egl_v and backend in ("angle_egl", "egl", "egl_native"):
            env.setdefault("__EGL_VENDOR_LIBRARY_FILENAMES", egl_v)
            env.setdefault("__GLX_VENDOR_LIBRARY_NAME", "nvidia")
        kwargs["env"] = env
    return kwargs


def _probe_gpu_backend(has_gpu: bool, req_gpu: str) -> tuple[str, str, float]:
    """Quickly probe which Chromium WebGL2 backend actually engages hardware GPU."""
    t0 = time.time()
    if req_gpu == "swiftshader" or not has_gpu:
        return "swiftshader", "no_gpu_detected (CPU SwiftShader)", 0.0

    diag = _log_gpu_diagnostics()
    if not diag["vk_icd"] and not diag["egl_vendor"] and not diag["libEGL_nvidia"]:
        major = diag["driver"].split(".")[0] if diag["driver"] != "unknown" else "<major>"
        print(
            f"[WARN] Missing NVIDIA GL/Vulkan user-space libs (no nvidia_icd.json / 10_nvidia.json / libEGL_nvidia). "
            f"Re-open colab/runner.ipynb from GitHub so Cell 2 installs libnvidia-gl-{major}, "
            f"or run: !apt-get install -y libnvidia-gl-{major}",
            flush=True,
        )

    # Prefer angle_egl FIRST when NVIDIA EGL vendor is installed: OpenGL ES 3.2 natively
    # handles HTMLCanvasElement/CanvasTexture uploads without ANGLE-Vulkan black-texture bugs.
    if diag["egl_vendor"] and diag["libEGL_nvidia"]:
        candidates = ["angle_egl", "egl_native", "vulkan_headless_new", "swiftshader"]
    else:
        candidates = ["vulkan_headless_new", "angle_egl", "egl_native", "swiftshader"]

    chrome = _find_chrome()
    last_renderer = "unknown"
    probe_js = """() => {
        const c = document.createElement('canvas');
        c.width = 16; c.height = 16;
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return { renderer: 'NO_WEBGL', texOk: false, rgb: [0,0,0] };
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));

        // Real CanvasTexture (HTMLCanvasElement -> texImage2D) verification test!
        // Catches ANGLE-Vulkan / driver bugs where CanvasTextures render solid black (0,0,0).
        const src = document.createElement('canvas');
        src.width = 16; src.height = 16;
        const sctx = src.getContext('2d');
        sctx.fillStyle = '#ff2200';
        sctx.fillRect(0, 0, 16, 16);

        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, 'attribute vec2 p; varying vec2 uv; void main(){ uv=p*0.5+0.5; gl_Position=vec4(p,0.0,1.0); }');
        gl.compileShader(vs);
        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, 'precision mediump float; varying vec2 uv; uniform sampler2D t; void main(){ gl_FragColor=texture2D(t, uv); }');
        gl.compileShader(fs);
        const prog = gl.createProgram();
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);

        gl.viewport(0, 0, 16, 16);
        gl.clearColor(0, 0, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        const px = new Uint8Array(4);
        gl.readPixels(8, 8, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const texOk = px[0] > 180 && px[1] < 90 && px[2] < 90;
        return { renderer, texOk, rgb: [px[0], px[1], px[2]] };
    }"""

    for backend in candidates:
        try:
            with sync_playwright() as p:
                try:
                    browser = p.chromium.launch(**_build_launch_kwargs(backend, chrome))
                except Exception as ch_exc:
                    kw = _build_launch_kwargs(backend, chrome)
                    if "channel" in kw:
                        kw.pop("channel", None)
                        browser = p.chromium.launch(**kw)
                    else:
                        raise ch_exc
                page = browser.new_page(viewport={"width": 64, "height": 64})
                res = page.evaluate(probe_js)
                browser.close()
            renderer = str(res.get("renderer", "unknown"))
            tex_ok = bool(res.get("texOk", False))
            rgb = res.get("rgb", [0, 0, 0])
            last_renderer = renderer
            print(f"[WEBGL-PROBE] {backend} -> {renderer} | texOk={tex_ok} rgb={rgb}", flush=True)
            if backend == "swiftshader":
                break
            if renderer and renderer != "NO_WEBGL" and not _is_software_renderer(renderer):
                if tex_ok:
                    return backend, renderer, round(time.time() - t0, 2)
                print(
                    f"[WARN] Rejecting backend '{backend}': CanvasTexture readback failed (got rgb={rgb}, expected ~[255,34,0])!",
                    flush=True,
                )
        except Exception as exc:
            last_renderer = f"ERR({backend}): {str(exc)[:140]}"
            print(f"[WEBGL-PROBE] {backend} -> {last_renderer}", flush=True)
            continue

    return "swiftshader", last_renderer, round(time.time() - t0, 2)


def _detect_resources() -> dict[str, Any]:
    cpu_cnt = os.cpu_count() or 2

    mem_total_gb = 8.0
    mem_avail_gb = 4.0
    try:
        info: dict[str, int] = {}
        with open("/proc/meminfo", encoding="utf-8") as fh:
            for line in fh:
                parts = line.split()
                if len(parts) >= 2 and parts[1].isdigit():
                    info[parts[0].rstrip(":")] = int(parts[1])
        if "MemTotal" in info:
            mem_total_gb = info["MemTotal"] / (1024 * 1024)
        if "MemAvailable" in info:
            mem_avail_gb = info["MemAvailable"] / (1024 * 1024)
        elif "MemFree" in info:
            mem_avail_gb = info["MemFree"] / (1024 * 1024)
    except OSError:
        pass

    gpu_name = None
    vram_total_gb = 0.0
    vram_free_gb = 0.0
    try:
        out = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=4,
        ).strip()
        if out:
            first = out.splitlines()[0].split(",")
            if len(first) >= 3:
                gpu_name = first[0].strip()
                vram_total_gb = float(first[1].strip()) / 1024.0
                vram_free_gb = float(first[2].strip()) / 1024.0
    except Exception:
        pass

    has_nvenc = False
    if gpu_name:
        try:
            enc = subprocess.check_output(
                ["ffmpeg", "-hide_banner", "-encoders"],
                stderr=subprocess.DEVNULL,
                text=True,
                timeout=4,
            )
            has_nvenc = "h264_nvenc" in enc
            if has_nvenc:
                t = subprocess.run(
                    [
                        "ffmpeg", "-v", "error", "-f", "lavfi",
                        "-i", "color=c=black:s=256x256:d=0.2",
                        "-c:v", "h264_nvenc", "-f", "null", "-",
                    ],
                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15,
                )
                has_nvenc = t.returncode == 0
        except Exception:
            has_nvenc = False

    shm_free_gb = 0.0
    try:
        shm_free_gb = shutil.disk_usage("/dev/shm").free / (1024 ** 3)
    except OSError:
        pass

    return {
        "cpu_cnt": cpu_cnt,
        "mem_total_gb": round(mem_total_gb, 1),
        "mem_avail_gb": round(mem_avail_gb, 1),
        "gpu_name": gpu_name,
        "vram_total_gb": round(vram_total_gb, 1),
        "vram_free_gb": round(vram_free_gb, 1),
        "has_nvenc": has_nvenc,
        "shm_free_gb": round(shm_free_gb, 1),
    }


def _compute_optimal_plan(
    res: dict[str, Any],
    webgl_backend: str,
    req_workers: str,
    req_encoder: str,
    req_scale: float,
    total_frames: int,
) -> dict[str, Any]:
    has_gpu = bool(res["gpu_name"]) and res["vram_total_gb"] >= 2.0
    hw_webgl = webgl_backend != "swiftshader"

    if req_encoder == "auto":
        encoder = "h264_nvenc" if (has_gpu and res["has_nvenc"]) else "libx264"
    else:
        encoder = req_encoder

    scale = req_scale
    cpu_cnt = res["cpu_cnt"]
    mem_avail = res["mem_avail_gb"]
    vram_free = res["vram_free_gb"]

    ram_per_worker = 0.9 if hw_webgl else 1.5
    ram_cap = max(1, int(max(0.0, mem_avail - 2.5) // ram_per_worker))

    if hw_webgl:
        cpu_cap = max(1, int(round(cpu_cnt * 2.0)))
        vram_cap = max(1, int(max(0.0, vram_free - 1.5) // 1.15))
    else:
        # Software WebGL is CPU-bound: avoid oversubscribing CPU cores.
        cpu_cap = max(1, cpu_cnt)
        vram_cap = 999

    auto_workers = max(1, min(cpu_cap, ram_cap, vram_cap, 32))
    if hw_webgl:
        # Scale concurrent GPU Chromium workers safely by free VRAM (L4 22GB -> 8, T4 15GB -> 5, small GPU -> 3)
        gpu_cap = 8 if vram_free >= 18.0 else (5 if vram_free >= 10.0 else 3)
        auto_workers = min(auto_workers, gpu_cap)
    elif encoder == "h264_nvenc":
        auto_workers = min(auto_workers, 6)

    if req_workers in ("auto", "0"):
        workers = auto_workers
    else:
        try:
            workers = max(1, min(int(req_workers), ram_cap, vram_cap))
        except ValueError:
            workers = auto_workers

    workers = max(1, min(workers, max(1, total_frames)))
    use_ramdisk = res["shm_free_gb"] >= 2.5

    return {
        "workers": workers,
        "gpu_mode": webgl_backend,
        "hw_webgl": hw_webgl,
        "encoder": encoder,
        "scale": scale,
        "use_ramdisk": use_ramdisk,
        "caps": {"cpu": cpu_cap, "ram": ram_cap, "vram": vram_cap},
    }


def _ffmpeg_encode_args(encoder: str, fps: int, chunk_mp4: str, capture_is_native: bool) -> list[str]:
    head = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
    ]
    if not capture_is_native:
        head.extend(["-vf", "scale=1080:1920:flags=lanczos"])
    if encoder == "h264_nvenc":
        return [
            *head,
            "-c:v", "h264_nvenc", "-preset", "p2", "-cq", "22", "-pix_fmt", "yuv420p",
            "-f", "mp4", chunk_mp4,
        ]
    return [
        *head,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
        "-f", "mp4", chunk_mp4,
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
    gpu_backend: str,
    encoder: str,
    capture_mode: str = "auto",
) -> tuple[int, int, float, list[str]]:
    t_start_w = time.time()
    chrome = _find_chrome()
    worker_errors: list[str] = []
    proc: subprocess.Popen[bytes] | None = None

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(**_build_launch_kwargs(gpu_backend, chrome))
        except Exception as exc:
            kw = _build_launch_kwargs(gpu_backend, chrome)
            if "channel" in kw:
                try:
                    kw.pop("channel", None)
                    browser = p.chromium.launch(**kw)
                except Exception as exc2:
                    if gpu_backend != "swiftshader":
                        worker_errors.append(f"[W{worker_id}] GPU launch failed ({exc2}); falling back to swiftshader")
                        browser = p.chromium.launch(**_build_launch_kwargs("swiftshader", chrome))
                    else:
                        raise
            elif gpu_backend != "swiftshader":
                worker_errors.append(f"[W{worker_id}] GPU launch failed ({exc}); falling back to swiftshader")
                browser = p.chromium.launch(**_build_launch_kwargs("swiftshader", chrome))
            else:
                raise

        # Start at device_scale_factor=1.0 so HTML captions stay razor-sharp 1080x1920
        # when the stage supports window.setRenderScale(scale).
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1.0)
        page.on("pageerror", lambda e: worker_errors.append(f"[W{worker_id} pageerror] {e}"))
        page.on(
            "console",
            lambda m: worker_errors.append(f"[W{worker_id} console] {m.text}") if m.type == "error" else None,
        )
        sep = "&" if "?" in stage_html else "?"
        page.goto(f"http://127.0.0.1:{port}/{stage_html}{sep}scale={scale}", wait_until="networkidle")
        page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
        page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])

        has_render_scale = bool(page.evaluate("() => typeof window.setRenderScale === 'function'"))
        if has_render_scale:
            page.evaluate("(s) => window.setRenderScale(s)", scale)
            capture_is_native = True
        elif abs(scale - 1.0) > 1e-3:
            # Legacy stage fallback: recreate page with device_scale_factor=scale
            page.close()
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=scale)
            page.on("pageerror", lambda e: worker_errors.append(f"[W{worker_id} pageerror] {e}"))
            page.on(
                "console",
                lambda m: worker_errors.append(f"[W{worker_id} console] {m.text}") if m.type == "error" else None,
            )
            page.goto(f"http://127.0.0.1:{port}/{stage_html}", wait_until="networkidle")
            page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
            page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])
            capture_is_native = False
        else:
            capture_is_native = True

        has_fast_cap = bool(page.evaluate("() => typeof window.__captureFrameJpeg === 'function'"))
        use_canvas_cap = (capture_mode == "canvas") and has_fast_cap
        if use_canvas_cap:
            capture_is_native = True  # fast_capture.js always outputs 1080x1920 JPEG

        gl_dims = page.evaluate("() => { const c = document.getElementById('gl'); return c ? c.width + 'x' + c.height : 'none'; }")
        if worker_id == 0:
            print(
                f"[CAPTURE] mode={'canvas_2d' if use_canvas_cap else 'screenshot'} gl={gl_dims} native_out={capture_is_native}",
                flush=True,
            )

        ffmpeg_cmd = _ffmpeg_encode_args(encoder, fps, chunk_mp4, capture_is_native)
        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
        assert proc.stdin is not None

        total = end_f - start_f
        prof_sf = 0.0
        prof_cap = 0.0
        prof_pipe = 0.0
        prof_n = 0
        for i, fi in enumerate(range(start_f, end_f)):
            t0_f = time.perf_counter()
            if use_canvas_cap:
                try:
                    t_eval = time.perf_counter()
                    b64 = page.evaluate("(t) => { window.setFrame(t); return window.__captureFrameJpeg(0.90); }", fi / fps)
                    t_cap_end = time.perf_counter()
                    shot = base64.b64decode(b64)
                    t_sf_end = t_eval  # combined single IPC roundtrip
                except Exception as _fc_err:
                    worker_errors.append(f"[W{worker_id}] fast_capture fallback on frame {fi}: {_fc_err}")
                    use_canvas_cap = False
                    t_eval = time.perf_counter()
                    page.evaluate("(t) => window.setFrame(t)", fi / fps)
                    t_sf_end = time.perf_counter()
                    shot = page.screenshot(type="jpeg", quality=90, animations="disabled", timeout=120000)
                    t_cap_end = time.perf_counter()
            else:
                page.evaluate("(t) => window.setFrame(t)", fi / fps)
                t_sf_end = time.perf_counter()
                try:
                    shot = page.screenshot(type="jpeg", quality=90, animations="disabled", timeout=120000)
                except Exception as _ss_err:
                    worker_errors.append(f"[W{worker_id}] screenshot retry on frame {fi}: {_ss_err}")
                    shot = page.screenshot(type="jpeg", quality=90, animations="disabled", timeout=120000)
                t_cap_end = time.perf_counter()

            proc.stdin.write(shot)
            t_pipe_end = time.perf_counter()

            if worker_id == 0 and i < 10:
                prof_sf += (t_sf_end - t0_f)
                prof_cap += (t_cap_end - t_sf_end)
                prof_pipe += (t_pipe_end - t_cap_end)
                prof_n += 1
                if prof_n == 10:
                    sf_ms = prof_sf / prof_n * 1000.0
                    cap_ms = prof_cap / prof_n * 1000.0
                    pipe_ms = prof_pipe / prof_n * 1000.0
                    tot_ms = sf_ms + cap_ms + pipe_ms
                    print(
                        f"[PROFILE W0] mode={'canvas_2d' if use_canvas_cap else 'screenshot'} gl={gl_dims} "
                        f"setFrame={sf_ms:.1f}ms capture={cap_ms:.1f}ms pipe={pipe_ms:.1f}ms total={tot_ms:.1f}ms/frame",
                        flush=True,
                    )

            if i % 40 == 0 or i == total - 1:
                print(f"[W{worker_id}] {i+1}/{total} frames", flush=True)
        browser.close()

    assert proc is not None and proc.stdin is not None
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"Worker {worker_id} FFmpeg ({encoder}) failed ({ret})")
    return worker_id, total, round(time.time() - t_start_w, 2), worker_errors


# ---------------------------------------------------------------------------
# Engine v6 (M1): Fresh-Page-Per-Shot Driver, Canary Gate & Atomic Shot Resume
# ---------------------------------------------------------------------------

def _open_fresh_shot_page(
    browser: Any,
    port: int,
    stage_html: str,
    ep_url: str,
    tm_url: str,
    scale: float,
    warmup_t: float,
    errors_out: list[str],
    tag: str,
) -> tuple[Any, bool]:
    """Open a clean isolated page for a single shot (deviceScaleFactor=1, no CSS transitions,
    warmup renders, gl.finish, and webglcontextlost listener)."""
    page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1.0)
    page.on("pageerror", lambda e: errors_out.append(f"[{tag} pageerror] {e}"))
    page.on("console", lambda m: errors_out.append(f"[{tag} console] {m.text}") if m.type == "error" else None)

    sep = "&" if "?" in stage_html else "?"
    page.goto(f"http://127.0.0.1:{port}/{stage_html}{sep}scale={scale}", wait_until="networkidle")
    page.add_style_tag(content="* { transition: none !important; animation: none !important; }")
    page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
    page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])

    has_render_scale = bool(page.evaluate("() => typeof window.setRenderScale === 'function'"))
    if has_render_scale:
        page.evaluate("(s) => window.setRenderScale(s)", scale)
        capture_is_native = True
    else:
        capture_is_native = abs(scale - 1.0) <= 1e-3

    # Attach webglcontextlost listener + wait for fonts + 2 discarded warmup frames + gl.finish()
    page.evaluate(
        """async (t) => {
          window.__EARL_CTX_LOST__ = false;
          const c = document.getElementById('gl');
          if (c) {
            c.addEventListener('webglcontextlost', () => { window.__EARL_CTX_LOST__ = true; }, false);
          }
          await document.fonts.ready;
          window.setFrame(t);
          window.setFrame(t);
          const gl = c ? (c.getContext('webgl2') || c.getContext('webgl')) : null;
          if (gl) gl.finish();
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        }""",
        warmup_t,
    )
    return page, capture_is_native


def _close_shot_page(page: Any) -> None:
    """Explicitly release WebGL context before closing page to prevent EGL context leaks across shots."""
    try:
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
    except Exception:
        pass
    try:
        page.close()
    except Exception:
        pass


def _compute_shot_frame_jobs(
    shots: list[dict[str, Any]],
    line_map: dict[str, dict[str, Any]],
    fps: int,
    total_frames: int,
) -> list[dict[str, Any]]:
    """Build exact contiguous [start_f, end_f) frame ranges per shot covering [0, total_frames)."""
    jobs: list[dict[str, Any]] = []
    cur_f = 0
    for idx, sh in enumerate(shots):
        sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
        s_sec = float(sh["start"]) if "start" in sh else sl["start"] + sh.get("start_offset", 0)
        e_sec = float(sh["end"]) if "end" in sh else el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
        start_f = cur_f
        end_f = total_frames if idx == len(shots) - 1 else min(total_frames, max(start_f + 1, int(round(e_sec * fps))))
        cur_f = end_f
        jobs.append({
            "shot_idx": idx,
            "shot_id": sh["id"],
            "start_s": s_sec,
            "end_s": e_sec,
            "start_f": start_f,
            "end_f": end_f,
            "shot": sh,
        })
    return jobs


def _render_shot_batch_worker(
    worker_id: int,
    shot_jobs: list[dict[str, Any]],
    fps: int,
    port: int,
    stage_html: str,
    ep_url: str,
    tm_url: str,
    chunk_dir_str: str,
    scale: float,
    gpu_backend: str,
    encoder: str,
) -> tuple[int, int, float, list[str]]:
    """Render assigned whole-shot jobs, each on a BRAND-NEW Chromium page with atomic .tmp->os.replace resume."""
    t0_w = time.time()
    chrome = _find_chrome()
    chunk_dir = Path(chunk_dir_str)
    worker_errors: list[str] = []
    frames_done = 0

    def _launch_browser(p: Any) -> Any:
        kw = _build_launch_kwargs(gpu_backend, chrome)
        try:
            return p.chromium.launch(**kw)
        except Exception:
            if "channel" in kw:
                kw.pop("channel", None)
                return p.chromium.launch(**kw)
            raise

    with sync_playwright() as p:
        browser = _launch_browser(p)
        try:
            for job in shot_jobs:
                sid = job["shot_id"]
                s_idx = job["shot_idx"]
                start_f, end_f = job["start_f"], job["end_f"]
                n_f = max(0, end_f - start_f)
                if n_f <= 0:
                    continue

                out_seg = chunk_dir / f"shot_{s_idx:03d}_{sid}.mp4"
                if out_seg.exists() and out_seg.stat().st_size > 4096:
                    print(f"[W{worker_id}] RESUME skip {sid} ({n_f} frames already on disk)", flush=True)
                    frames_done += n_f
                    continue

                tmp_seg = chunk_dir / f"shot_{s_idx:03d}_{sid}.tmp.mp4"
                succeeded = False
                last_exc: Exception | None = None

                for attempt in range(3):
                    page = None
                    proc: subprocess.Popen[bytes] | None = None
                    try:
                        if tmp_seg.exists():
                            tmp_seg.unlink(missing_ok=True)
                        page, capture_is_native = _open_fresh_shot_page(
                            browser, port, stage_html, ep_url, tm_url, scale,
                            warmup_t=start_f / fps, errors_out=worker_errors, tag=f"W{worker_id}:{sid}",
                        )
                        ffmpeg_cmd = _ffmpeg_encode_args(encoder, fps, str(tmp_seg), capture_is_native)
                        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)
                        assert proc.stdin is not None

                        for fi in range(start_f, end_f):
                            ctx_lost = bool(
                                page.evaluate(
                                    """(t) => {
                                      window.setFrame(t);
                                      const c = document.getElementById('gl');
                                      const gl = c ? (c.getContext('webgl2') || c.getContext('webgl')) : null;
                                      return Boolean(window.__EARL_CTX_LOST__ || (gl && gl.isContextLost && gl.isContextLost()));
                                    }""",
                                    fi / fps,
                                )
                            )
                            if ctx_lost:
                                raise RuntimeError(f"webglcontextlost on {sid} frame {fi}")
                            shot_jpg = page.screenshot(type="jpeg", quality=90, animations="disabled", timeout=120000)
                            proc.stdin.write(shot_jpg)

                        proc.stdin.close()
                        ret = proc.wait()
                        if ret != 0:
                            raise RuntimeError(f"FFmpeg ({encoder}) failed ({ret}) on {sid}")
                        os.replace(tmp_seg, out_seg)
                        frames_done += n_f
                        succeeded = True
                        print(f"[W{worker_id}] {sid} done ({n_f} frames)", flush=True)
                        break
                    except Exception as exc:
                        last_exc = exc
                        worker_errors.append(f"[W{worker_id}:{sid} attempt {attempt + 1}] {exc}")
                        if proc is not None:
                            try:
                                if proc.stdin:
                                    proc.stdin.close()
                                proc.kill()
                            except Exception:
                                pass
                        if page is not None:
                            _close_shot_page(page)
                            page = None
                        if "webglcontextlost" in str(exc):
                            try:
                                browser.close()
                            except Exception:
                                pass
                            browser = _launch_browser(p)
                    finally:
                        if page is not None:
                            _close_shot_page(page)

                if not succeeded:
                    raise RuntimeError(f"Worker {worker_id} failed shot {sid} after 3 attempts: {last_exc}")
        finally:
            try:
                browser.close()
            except Exception:
                pass

    return worker_id, frames_done, round(time.time() - t0_w, 2), worker_errors


def _run_canary_pass(
    port: int,
    stage_html: str,
    ep_url: str,
    tm_url: str,
    shots: list[dict[str, Any]],
    line_map: dict[str, dict[str, Any]],
    scale: float,
    gpu_backend: str,
    final_dir: Path,
    ref_dir: Path | None = None,
    save_ref: bool = False,
    workers: int = 1,
) -> tuple[dict[str, Any], float]:
    """Engine v6 (M1) Parallel Pre-Render Canary Pass using fresh-page-per-shot driver."""
    t0 = time.time()
    chrome = _find_chrome()
    canary_dir = final_dir / "_canary_tmp"
    canary_dir.mkdir(parents=True, exist_ok=True)
    if save_ref and ref_dir is not None:
        ref_dir.mkdir(parents=True, exist_ok=True)

    n_workers = max(1, min(int(workers or 1), len(shots)))
    buckets: list[list[tuple[int, dict[str, Any]]]] = [[] for _ in range(n_workers)]
    for idx, sh in enumerate(shots):
        buckets[idx % n_workers].append((idx, sh))

    def _run_bucket(bucket: list[tuple[int, dict[str, Any]]]) -> tuple[list[tuple[int, dict[str, Any], str, Path]], list[str]]:
        local_results: list[tuple[int, dict[str, Any], str, Path]] = []
        local_errs: list[str] = []
        with sync_playwright() as p:
            kw = _build_launch_kwargs(gpu_backend, chrome)
            try:
                browser = p.chromium.launch(**kw)
            except Exception:
                if "channel" in kw:
                    kw.pop("channel", None)
                    browser = p.chromium.launch(**kw)
                else:
                    raise
            try:
                for idx, sh in bucket:
                    sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
                    s_sec = float(sh["start"]) if "start" in sh else sl["start"] + sh.get("start_offset", 0)
                    e_sec = float(sh["end"]) if "end" in sh else el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
                    dur = max(0.05, e_sec - s_sec)
                    t_mid = s_sec + dur * 0.5
                    page, _ = _open_fresh_shot_page(
                        browser, port, stage_html, ep_url, tm_url, scale,
                        warmup_t=t_mid, errors_out=local_errs, tag=f"CANARY:{sh['id']}",
                    )
                    try:
                        page.evaluate("(t) => window.setFrame(t)", t_mid)
                        png_bytes = page.screenshot(type="png", animations="disabled", timeout=120000)
                    finally:
                        _close_shot_page(page)

                    sp = canary_dir / f"C{idx + 1:02d}_{sh['id']}.png"
                    sp.write_bytes(png_bytes)
                    ref_img = None
                    if ref_dir is not None:
                        ref_p = ref_dir / f"C{idx + 1:02d}_{sh['id']}.png"
                        if save_ref:
                            ref_p.write_bytes(png_bytes)
                        elif ref_p.exists():
                            ref_img = ref_p.read_bytes()

                    ev = evaluate_canary_frame(png_bytes, sh, sample_u=0.5, ref_img=ref_img)
                    status_tag = "OK" if ev["pass"] else "FAIL"
                    local_results.append((idx, ev, f"{sh['id']} {status_tag} m={ev['stats']['mean']:.0f}", sp))
            finally:
                browser.close()
        return local_results, local_errs

    all_rows: list[tuple[int, dict[str, Any], str, Path]] = []
    canary_errors: list[str] = []
    if n_workers == 1:
        rows, errs = _run_bucket(buckets[0])
        all_rows.extend(rows)
        canary_errors.extend(errs)
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=n_workers) as pool:
            for rows, errs in pool.map(_run_bucket, buckets):
                all_rows.extend(rows)
                canary_errors.extend(errs)

    all_rows.sort(key=lambda r: r[0])
    frame_results = [r[1] for r in all_rows]
    sheet_items = [(r[2], r[3]) for r in all_rows]

    suite = evaluate_canary_suite(frame_results, expected_shot_count=len(shots))
    suite["canary_errors"] = canary_errors
    suite["canary_workers"] = n_workers
    suite["elapsed_s"] = round(time.time() - t0, 2)
    (final_dir / "canary_report.json").write_text(json.dumps(suite, indent=2), encoding="utf-8")
    if sheet_items:
        _make_contact_sheet(sheet_items, final_dir / "canary_sheet.jpg", cols=4, tw=270, th=480)
    shutil.rmtree(canary_dir, ignore_errors=True)
    return suite, suite["elapsed_s"]


def _make_contact_sheet(stills: list[tuple[str, Path]], dst: Path, cols: int = 4, tw: int = 270, th: int = 480) -> None:
    cols = min(cols, max(1, len(stills)))
    rows = (len(stills) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * th), (12, 14, 20))
    draw = ImageDraw.Draw(sheet)
    for idx, (label, sp) in enumerate(stills):
        im = Image.open(sp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        r, c = idx // cols, idx % cols
        sheet.paste(im, (c * tw, r * th))
        draw.rectangle([c * tw + 6, r * th + 6, c * tw + min(tw - 10, 238), r * th + 30], fill=(0, 0, 0))
        draw.text((c * tw + 12, r * th + 11), label[:32], fill=(255, 216, 61))
    sheet.save(dst, quality=92)
    print(f"[QA] Saved {dst}", flush=True)


def _make_contact_sheet_from_mp4(
    mp4_path: Path,
    shots: list[dict[str, Any]],
    line_map: dict[str, dict[str, Any]],
    dst: Path,
    cols: int = 4,
    tw: int = 270,
    th: int = 480,
) -> float:
    """Extract midpoint frames straight from finished MP4 in parallel via FFmpeg (~1-2s vs 2-4min browser render)."""
    t0 = time.time()
    tmp_dir = Path(tempfile.mkdtemp(prefix="earl_sheet_"))
    stills_indexed: list[tuple[int, str, Path]] = []

    def _extract_one(i: int, sh: dict[str, Any]) -> tuple[int, str, Path] | None:
        sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
        # QA-007 fix: honor explicit sh["start"]/sh["end"] when multiple shots share a start_line
        s = float(sh["start"]) if "start" in sh else sl["start"] + sh.get("start_offset", 0)
        e = float(sh["end"]) if "end" in sh else el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
        t_mid = max(0.0, (s + e) * 0.5)
        sp = tmp_dir / f"S{i+1:02d}.jpg"
        r = subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-ss", f"{t_mid:.3f}",
                "-i", str(mp4_path),
                "-frames:v", "1",
                "-vf", f"scale={tw}:{th}",
                "-q:v", "3",
                str(sp),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if r.returncode == 0 and sp.exists():
            return (i, f"S{i+1:02d} {s:.1f}s {sh['id']}", sp)
        return None

    try:
        max_w = min(8, max(2, os.cpu_count() or 4))
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_w) as ex:
            for item in ex.map(lambda pair: _extract_one(pair[0], pair[1]), enumerate(shots)):
                if item is not None:
                    stills_indexed.append(item)
        stills_indexed.sort(key=lambda x: x[0])
        stills = [(lbl, sp) for _, lbl, sp in stills_indexed]
        if stills:
            _make_contact_sheet(stills, dst, cols=cols, tw=tw, th=th)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
    return round(time.time() - t0, 2)


def main() -> None:
    t_total_start = time.time()
    ap = argparse.ArgumentParser()
    ap.add_argument("episode_dir", nargs="?", default=None)
    ap.add_argument("--episode", dest="episode_opt", default=None)
    ap.add_argument("--stills-only", action="store_true")
    ap.add_argument("--qa-strict", action="store_true")
    ap.add_argument("--skip-audio", action="store_true")
    ap.add_argument("--workers", default="auto")
    ap.add_argument("--gpu", default="auto", choices=["auto", "egl", "swiftshader"])
    ap.add_argument("--encoder", default="auto", choices=["auto", "h264_nvenc", "libx264"])
    ap.add_argument("--capture", default="screenshot", choices=["screenshot", "canvas", "auto"])
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--scale", type=float, default=0.6667)
    ap.add_argument("--canary-only", action="store_true", help="Run Engine v6 M1 fresh-page canary pass only and exit")
    ap.add_argument("--skip-canary", action="store_true", help="Skip pre-render canary pass (not recommended)")
    ap.add_argument("--save-canary-ref", action="store_true", help="Save fresh-page canary frames as reference baselines")
    ap.add_argument("--allow-cpu-fallback", action="store_true", help="Allow SwiftShader fallback even when GPU is detected")
    ap.add_argument("--require-approval-lock", action="store_true", help="Refuse to render unless approval_lock.json exists and matches")
    args = ap.parse_args()

    ep_arg = args.episode_opt or args.episode_dir
    if not ep_arg:
        ap.error("Provide episode_dir positional argument or --episode <path>")

    ep_dir = Path(ep_arg).resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    stage_html = episode.get("stage_html", "engine/web/ep01_pt1.html")

    # Engine v6: Code-enforced repo MD rules gate (blocks unverified shortcuts automatically!)
    if not (args.stills_only or args.qa_strict) and str(episode.get("mode", "")).lower() == "2.5d":
        from qa_md_rules import check_md_rules, format_violation_banner
        md_res = check_md_rules(ep_dir, repo_root=ROOT_DIR)
        if not md_res["pass"]:
            print(format_violation_banner(md_res), file=sys.stderr, flush=True)
            sys.exit(2)

    # Engine v6 (M2): Cryptographic Approval Hash Lock verification (refuse to render on mismatch!)
    if not (args.stills_only or args.qa_strict) and args.require_approval_lock:
        lock_res = verify_approval_lock(ep_dir, repo_root=ROOT_DIR)
        if not lock_res["pass"]:
            print(f"[FATAL] Approval hash lock failed: {lock_res['violations']}", flush=True)
            sys.exit(2)
        print(f"[APPROVAL LOCK] Verified ({lock_res['file_count']} files, sha={str(lock_res['actual_sha256'])[:12]})", flush=True)

    # 1. Detect hardware & probe real WebGL2 GPU backend FIRST (fast, ~1-2s).
    res = _detect_resources()
    has_gpu = bool(res["gpu_name"]) and res["vram_total_gb"] >= 2.0
    webgl_backend, webgl_renderer, gpu_probe_s = _probe_gpu_backend(has_gpu, args.gpu)
    print(f"[WEBGL] backend={webgl_backend} | renderer={webgl_renderer} | probe={gpu_probe_s}s", flush=True)
    if has_gpu and webgl_backend == "swiftshader":
        msg = (
            f"GPU '{res['gpu_name']}' detected, but Chromium WebGL fell back to SOFTWARE rendering "
            f"({webgl_renderer})! GPU acceleration is NOT active."
        )
        if args.gpu == "auto" and not args.allow_cpu_fallback and not (args.stills_only or args.qa_strict):
            print(f"[FATAL] {msg} Pass --allow-cpu-fallback or --gpu swiftshader to override.", flush=True)
            sys.exit(2)
        print(f"[WARN] {msg}", flush=True)

    # 2. Prepare audio & timings (overlap mix_audio() with rendering on full MP4 builds!).
    t_audio = time.time()
    audio_bg_exec: concurrent.futures.ThreadPoolExecutor | None = None
    mix_fut: concurrent.futures.Future[Any] | None = None
    audio_s = 0.0
    timings_p = ep_dir / "out" / "audio" / "timings.json"
    mix_p = ep_dir / "out" / "audio" / "mix_final.wav"
    user_vo_wav = ep_dir / "voice" / "voiceover.wav"
    user_vo_alt = next(
        (ep_dir / "voice" / fn for fn in ("voiceover.mp3", "voiceover.ogg", "voiceover.flac") if (ep_dir / "voice" / fn).exists()),
        None,
    )
    user_tm = ep_dir / "voice" / "timings.json"
    if args.skip_audio and timings_p.exists() and mix_p.exists():
        timings = json.loads(timings_p.read_text(encoding="utf-8"))
        print("[SKIP] Reusing audio & timings", flush=True)
        audio_s = round(time.time() - t_audio, 2)
    elif (user_vo_wav.exists() or user_vo_alt is not None) and user_tm.exists():
        (ep_dir / "out" / "audio").mkdir(parents=True, exist_ok=True)
        shutil.copy2(user_tm, timings_p)
        timings = json.loads(timings_p.read_text(encoding="utf-8"))
        out_vo = ep_dir / "out" / "audio" / "voiceover.wav"
        if user_vo_wav.exists():
            shutil.copy2(user_vo_wav, out_vo)
        else:
            import numpy as np
            import soundfile as sf
            sr = int(timings.get("sample_rate", 44100))
            tmp_raw = ep_dir / "out" / "audio" / "_vo_dec.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(user_vo_alt), "-ac", "1", "-ar", str(sr), str(tmp_raw)],
                check=True,
            )
            y, _ = sf.read(str(tmp_raw), dtype="float32")
            tmp_raw.unlink()
            lead_s = float(timings.get("voice_lead_s", 0.0))
            tail_s = float(timings.get("voice_tail_s", 0.0))
            parts = []
            if lead_s > 0:
                parts.append(np.zeros(int(round(lead_s * sr)), dtype="float32"))
            parts.append(y)
            if tail_s > 0:
                parts.append(np.zeros(int(round(tail_s * sr)), dtype="float32"))
            sf.write(str(out_vo), np.concatenate(parts), sr, subtype="PCM_16")
        print(
            f"[VOICE] Using committed user voiceover ({timings.get('voice_provider', 'user')}, {timings['duration']}s)",
            flush=True,
        )
        if not (args.stills_only or args.qa_strict):
            print("[AUDIO] Mixing audio in background thread while video renders...", flush=True)
            audio_bg_exec = concurrent.futures.ThreadPoolExecutor(max_workers=1)
            mix_fut = audio_bg_exec.submit(mix_audio, ep_dir, episode, timings)
        else:
            mix_p = mix_audio(ep_dir, episode, timings)
            audio_s = round(time.time() - t_audio, 2)
    else:
        from tts_edge_draft import build_voiceover  # lazy import: not needed when user VO exists
        timings = build_voiceover(ep_dir, episode)
        mix_p = mix_audio(ep_dir, episode, timings)
        audio_s = round(time.time() - t_audio, 2)

    final_dir = ep_dir / "out" / "final"
    stills_dir = ep_dir / "out" / "stills"
    final_dir.mkdir(parents=True, exist_ok=True)
    stills_dir.mkdir(parents=True, exist_ok=True)

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    ep_url = f"/{rel_ep}/episode.json"
    tm_url = f"/{rel_ep}/out/audio/timings.json"

    httpd, port = _start_server()
    line_map = {lt["id"]: lt for lt in timings["lines"]}
    errors: list[str] = []

    # 3. Only run browser stills/QA pass BEFORE rendering when explicitly requested.
    if args.stills_only or args.qa_strict:
        chrome = _find_chrome()
        still_paths: list[tuple[str, Path]] = []
        sme_paths: list[tuple[str, Path]] = []
        qa_shots: list[dict[str, Any]] = []
        has_qa_hook = False

        with sync_playwright() as p:
            kwargs: dict[str, Any] = {"headless": True, "args": _launch_args(webgl_backend)}
            if chrome:
                kwargs["executable_path"] = chrome
            browser = p.chromium.launch(**kwargs)
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=0.5)
            page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))
            page.on("console", lambda m: errors.append(f"[console] {m.text}") if m.type == "error" else None)
            sep = "&" if "?" in stage_html else "?"
            page.goto(f"http://127.0.0.1:{port}/{stage_html}{sep}scale=0.5", wait_until="networkidle")
            page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=60000)
            page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])
            has_qa_hook = bool(page.evaluate("() => typeof window.__qaInspectScene === 'function'"))
            f0_shot = page.evaluate("() => window.__qaInspectScene(0.0)?.shotId || ''") if has_qa_hook else ""

            for i, sh in enumerate(episode["shots"]):
                sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
                # QA-007 fix: honor explicit sh["start"]/sh["end"] when multiple shots share a start_line
                s = float(sh["start"]) if "start" in sh else sl["start"] + sh.get("start_offset", 0)
                e = float(sh["end"]) if "end" in sh else el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
                dur = max(0.05, e - s)
                t_start = s + min(0.06, dur * 0.12)
                t_mid = (s + e) * 0.5
                t_end = e - min(0.08, dur * 0.12)

                if args.qa_strict:
                    for tag, ts in [("start", t_start), ("mid", t_mid), ("end", t_end)]:
                        page.evaluate("(t) => window.setFrame(t)", ts)
                        sp_tag = stills_dir / f"S{i+1:02d}_{tag}.png"
                        page.screenshot(path=str(sp_tag), type="png", animations="disabled")
                        sme_paths.append((f"S{i+1:02d} {tag.upper()} {ts:.2f}s {sh['id']}", sp_tag))
                        if tag == "mid":
                            sp_legacy = stills_dir / f"S{i+1:02d}_{s:.1f}s.png"
                            shutil.copy2(sp_tag, sp_legacy)
                            still_paths.append((f"S{i+1:02d} {s:.1f}s {sh['id']}", sp_legacy))

                    if has_qa_hook:
                        dt_delta = min(0.35, max(0.18, dur - 0.14))
                        t0_m = s + 0.06
                        t1_m = min(e - 0.06, t0_m + dt_delta)
                        insp_t0 = page.evaluate("(t) => window.__qaInspectScene(t)", t0_m)
                        insp_t1 = page.evaluate("(t) => window.__qaInspectScene(t)", t1_m)
                        insp_mid = page.evaluate("(t) => window.__qaInspectScene(t)", t_mid)
                        t_end_m = max(s + 0.06, e - 0.08)
                        insp_end = page.evaluate("(t) => window.__qaInspectScene(t)", t_end_m)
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
                            "spatialSamples": [
                                {"phase": "start", "t": round(t0_m, 3), "audit": insp_t0.get("spatialAudit")},
                                {"phase": "mid", "t": round(t_mid, 3), "audit": insp_mid.get("spatialAudit")},
                                {"phase": "end", "t": round(t_end_m, 3), "audit": insp_end.get("spatialAudit")},
                            ],
                            "motionFpT0": insp_t0.get("motionFingerprint", {}),
                            "motionFpT1": insp_t1.get("motionFingerprint", {}),
                        })
                else:
                    page.evaluate("(t) => window.setFrame(t)", t_mid)
                    sp = stills_dir / f"S{i+1:02d}_{s:.1f}s.png"
                    page.screenshot(path=str(sp), type="png", animations="disabled")
                    still_paths.append((f"S{i+1:02d} {s:.1f}s {sh['id']}", sp))
            browser.close()

        sheet_p = final_dir / "contact_sheet.jpg"
        _make_contact_sheet(still_paths, sheet_p, cols=4, tw=270, th=480)
        if args.qa_strict and sme_paths:
            sme_sheet_p = final_dir / "qa_start_mid_end_sheet.jpg"
            _make_contact_sheet(sme_paths, sme_sheet_p, cols=3, tw=300, th=533)
            env_report = {
                "episode_id": episode["id"],
                "stage_html": stage_html,
                "duration": timings["duration"],
                "has_qa_hook": has_qa_hook,
                "frame_zero_shot_id": f0_shot,
                "webgl_backend": webgl_backend,
                "webgl_renderer": webgl_renderer,
                "console_errors": errors,
                "shots": qa_shots,
            }
            env_report_p = final_dir / "qa_env_report.json"
            env_report_p.write_text(json.dumps(env_report, indent=2), encoding="utf-8")
            print(f"[QA] Saved {env_report_p}", flush=True)

        shutil.copy2(timings_p, final_dir / "timings.json")
        if args.stills_only:
            report = {
                "status": "stills_only",
                "duration": timings["duration"],
                "qa_strict": bool(args.qa_strict),
                "webgl_backend": webgl_backend,
                "webgl_renderer": webgl_renderer,
                "errors": errors,
            }
            (final_dir / "run_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
            httpd.shutdown()
            print(f"[DONE] Stills complete | errors={len(errors)}", errors[:3] if errors else "", flush=True)
            if args.qa_strict and errors:
                sys.exit(1)
            return

    # 4. Engine v6 (M1): Pre-Render Fresh-Page Canary Gate + Whole-Shot Atomic-Resume Render
    shutil.copy2(timings_p, final_dir / "timings.json")
    total_frames = int(round(float(timings["duration"]) * args.fps))
    plan = _compute_optimal_plan(res, webgl_backend, str(args.workers), args.encoder, args.scale, total_frames)
    workers = plan["workers"]
    args.scale = plan["scale"]
    print(f"[HW] {res} -> plan={plan}", flush=True)

    canary_s = 0.0
    canary_report: dict[str, Any] | None = None
    canary_ref_dir = ep_dir / "out" / "canary_ref"
    if not args.skip_canary:
        print(f"[CANARY] Running fresh-page-per-shot canary pass ({len(episode['shots'])} shots @ scale={args.scale})...", flush=True)
        canary_report, canary_s = _run_canary_pass(
            port=port,
            stage_html=stage_html,
            ep_url=ep_url,
            tm_url=tm_url,
            shots=episode["shots"],
            line_map=line_map,
            scale=args.scale,
            gpu_backend=webgl_backend,
            final_dir=final_dir,
            ref_dir=canary_ref_dir,
            save_ref=args.save_canary_ref,
            workers=workers,
        )
        print(
            f"[CANARY] pass={canary_report['pass']} | checked={canary_report['frames_checked']} "
            f"| violations={canary_report['violation_count']} | time={canary_s}s",
            flush=True,
        )
        if not canary_report["pass"]:
            print(f"[CANARY FAIL] Aborting full render! Violations: {canary_report['violations'][:6]}", flush=True)
            if audio_bg_exec is not None:
                audio_bg_exec.shutdown(wait=False)
            httpd.shutdown()
            sys.exit(2)
        if args.canary_only:
            if audio_bg_exec is not None:
                audio_bg_exec.shutdown(wait=False)
            httpd.shutdown()
            print(f"[DONE] Canary-only pass complete in {canary_s}s", flush=True)
            return

    # Hash-keyed persistent resume directory: include episode.json + web engine/scene JS/CSS so code fixes NEVER reuse stale chunks!
    _h = hashlib.sha256((ep_dir / "episode.json").read_bytes())
    _web_root = ep_dir.parent.parent / "engine" / "web"
    if _web_root.exists():
        for _wf in sorted(_web_root.rglob("*")):
            if _wf.is_file() and _wf.suffix in (".js", ".css", ".html"):
                _h.update(str(_wf.relative_to(_web_root)).encode("utf-8"))
                _h.update(_wf.read_bytes())
    ep_hash = _h.hexdigest()[:8]
    chunk_dir = ep_dir / "out" / "chunks" / f"{episode['id']}_{ep_hash}"
    chunk_dir.mkdir(parents=True, exist_ok=True)

    shot_jobs = _compute_shot_frame_jobs(episode["shots"], line_map, args.fps, total_frames)
    # Assign whole shots longest-first across workers (balance load cleanly while keeping shot isolation!)
    sorted_jobs = sorted(shot_jobs, key=lambda j: -(j["end_f"] - j["start_f"]))
    worker_batches: list[list[dict[str, Any]]] = [[] for _ in range(workers)]
    worker_loads = [0 for _ in range(workers)]
    for job in sorted_jobs:
        w_min = min(range(workers), key=lambda k: worker_loads[k])
        worker_batches[w_min].append(job)
        worker_loads[w_min] += (job["end_f"] - job["start_f"])

    chunk_files = [chunk_dir / f"shot_{j['shot_idx']:03d}_{j['shot_id']}.mp4" for j in shot_jobs]

    t_render = time.time()
    out_mp4 = final_dir / f"{episode['id']}.mp4"
    concat_s = 0.0
    try:
        print(
            f"[RENDER] {total_frames} frames ({len(shot_jobs)} whole shots, fresh-page-per-shot) @ {args.fps}fps "
            f"across {workers} workers (cpus={res['cpu_cnt']}, backend={webgl_backend})...",
            flush=True,
        )
        mp_ctx = multiprocessing.get_context("spawn")
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers, mp_context=mp_ctx) as ex:
            futs = [
                ex.submit(
                    _render_shot_batch_worker, i, worker_batches[i], args.fps, port,
                    stage_html, ep_url, tm_url, str(chunk_dir), args.scale,
                    webgl_backend, plan["encoder"],
                )
                for i in range(workers) if worker_batches[i]
            ]
            for f in concurrent.futures.as_completed(futs):
                wid, cnt, w_s, w_errs = f.result()
                if w_errs:
                    errors.extend(w_errs)
                    print(f"[RENDER] Worker {wid} ERRORS ({len(w_errs)}): {w_errs[:2]}", flush=True)
                print(f"[RENDER] Worker {wid} done ({cnt} frames in {w_s}s, {cnt / max(w_s, 0.01):.1f} fps)", flush=True)
        render_s = round(time.time() - t_render, 2)

        if mix_fut is not None:
            t_wait_a = time.time()
            mix_p = mix_fut.result()
            wait_a_s = round(time.time() - t_wait_a, 2)
            audio_s = round(time.time() - t_audio, 2)
            if wait_a_s > 0.2:
                print(f"[AUDIO] Waited {wait_a_s}s for background mix to finish", flush=True)

        t_concat = time.time()
        concat_txt = chunk_dir / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{cf.name}'" for cf in chunk_files) + "\n", encoding="utf-8")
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
        concat_s = round(time.time() - t_concat, 2)
    finally:
        if audio_bg_exec is not None:
            audio_bg_exec.shutdown(wait=False)
        httpd.shutdown()

    # 5. Extract contact_sheet.jpg straight from the finished MP4 (~1s instead of minutes!).
    sheet_p = final_dir / "contact_sheet.jpg"
    sheet_s = 0.0
    if not (args.stills_only or args.qa_strict):
        sheet_s = _make_contact_sheet_from_mp4(out_mp4, episode["shots"], line_map, sheet_p, cols=4, tw=270, th=480)

    total_s = round(time.time() - t_total_start, 2)
    eff_fps = round(total_frames / max(render_s, 0.01), 2)
    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    timings_breakdown = {
        "gpu_probe_s": gpu_probe_s,
        "canary_s": canary_s,
        "audio_s": audio_s,
        "render_s": render_s,
        "concat_s": concat_s,
        "sheet_s": sheet_s,
        "total_s": total_s,
        "eff_fps": eff_fps,
    }
    print(
        f"[TIMING] gpu_probe={gpu_probe_s}s audio={audio_s}s render={render_s}s ({eff_fps} fps) "
        f"concat={concat_s}s sheet={sheet_s}s total={total_s}s",
        flush=True,
    )

    report = {
        "status": "complete" if not errors else "complete_with_errors",
        "episode_id": episode["id"],
        "duration_s": timings["duration"],
        "word_count": timings.get("word_count",0),
        "wps": timings.get("wps",0),
        "fps": args.fps,
        "scale": args.scale,
        "workers": workers,
        "hardware": res,
        "webgl_backend": webgl_backend,
        "webgl_renderer": webgl_renderer,
        "plan": plan,
        "render_time_s": render_s,
        "timings_breakdown": timings_breakdown,
        "mp4_file": out_mp4.name,
        "mp4_size_mb": size_mb,
        "console_errors": errors,
    }
    (final_dir / "run_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"[DONE] {out_mp4} ({size_mb} MB) in {total_s}s | backend={webgl_backend} | errors={len(errors)}", flush=True)
    if errors:
        print(f"[WARN] Console/Page errors captured: {errors[:5]}", flush=True)
        if any("screenshot retry" not in e for e in errors):
            sys.exit(1)


if __name__ == "__main__":
    main()
