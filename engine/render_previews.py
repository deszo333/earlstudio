"""Render fast HITL review previews for Earl Studio v2 (Anime-Toon Beveled R6).

Outputs:
  engine/out/previews/anime_r6_v2_compare.png
  engine/out/previews/anime_turntable_v2.png
  engine/out/previews/anime_expressions_v2.png
  engine/out/previews/anime_face_motion_strip.png
"""

import base64
import functools
import http.server
import io
import math
import socketserver
import threading
from pathlib import Path
from typing import Any

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "engine" / "out" / "previews"


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _start_server() -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]


def _make_grid(images: list[Image.Image], cols: int, bg=(18, 22, 34)) -> Image.Image:
    w, h = images[0].size
    rows = (len(images) + cols - 1) // cols
    pad = 16
    canvas = Image.new("RGB", (cols * w + (cols + 1) * pad, rows * h + (rows + 1) * pad), bg)
    for i, im in enumerate(images):
        r, c = i // cols, i % cols
        canvas.paste(im, (pad + c * (w + pad), pad + r * (h + pad)))
    return canvas


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = _start_server()
    url = f"http://127.0.0.1:{port}/engine/web/turntable.html"

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            executable_path="/usr/bin/google-chrome",
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--ignore-gpu-blocklist",
                "--no-sandbox",
                "--disable-dev-shm-usage",
            ],
        )
        page = browser.new_page(viewport={"width": 900, "height": 900}, device_scale_factor=1)
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        page.goto(url, wait_until="networkidle")
        page.evaluate("async () => await window.loadTokens()")

        def snap(sz=640) -> Image.Image:
            raw = page.screenshot(type="png")
            return Image.open(io.BytesIO(raw)).convert("RGB").resize((sz, sz), Image.Resampling.LANCZOS)

        # 1) v1 Plain Beveled R6 vs v2 Anime-Toon Beveled R6 (Human + Baby)
        cmp_specs = [
            ("beveled_r6", "human", 0.30, "neutral", "BEFORE: STYLE A (PLAIN R6) · HUMAN"),
            ("beveled_r6_anime", "human", 0.30, "neutral", "AFTER: STYLE A-ANIME (TOON + INK) · HUMAN"),
            ("beveled_r6", "baby", 0.28, "happy", "BEFORE: STYLE A (PLAIN R6) · BABY"),
            ("beveled_r6_anime", "baby", 0.28, "happy", "AFTER: STYLE A-ANIME (TOON + INK) · BABY"),
        ]
        imgs = []
        for st, ar, ry, ex, lbl in cmp_specs:
            page.evaluate("([s,a,r,e,l]) => window.showSingle(s,a,r,e,l)", [st, ar, ry, ex, lbl])
            imgs.append(snap())
        _make_grid(imgs, cols=2).save(OUT_DIR / "anime_r6_v2_compare.png")
        print("[OK] anime_r6_v2_compare.png")

        # 2) 4-Angle Turntable Lineup for Style A-Anime
        angles = [(0.0, "FRONT"), (math.pi * 0.22, "3/4 VIEW"), (math.pi * 0.5, "SIDE"), (math.pi, "BACK")]
        t_imgs = []
        for ry, albl in angles:
            page.evaluate("([s,r,l]) => window.showLineup(s,r,l)", ["beveled_r6_anime", ry, f"STYLE A-ANIME · {albl}"])
            t_imgs.append(snap())
        _make_grid(t_imgs, cols=4).save(OUT_DIR / "anime_turntable_v2.png")
        print("[OK] anime_turntable_v2.png")

        # 3) Live 6-Frame Animated Face Motion Strip (close-up on Human & Baby)
        motion_specs = [
            ("human", "neutral", "1. IDLE", {"t": 0.0, "blink": 0.0, "talk": 0.0}),
            ("human", "neutral", "2. BLINKING", {"t": 0.4, "blink": 0.92, "talk": 0.0}),
            ("human", "neutral", "3. TALKING (LIP-SYNC)", {"t": 0.8, "blink": 0.0, "talk": 0.85}),
            ("human", "guilty", "4. GUILTY SIDE-EYE", {"t": 1.2, "eyeX": 0.75, "talk": 0.2}),
            ("baby", "crying", "5. FALLING TEARS", {"t": 1.6, "tremble": 1.0, "talk": 0.5}),
            ("human", "angry", "6. ANGRY PULSE", {"t": 2.0, "tremble": 0.8, "talk": 0.6}),
        ]
        m_imgs = []
        for ar, ex, lbl, anim in motion_specs:
            page.evaluate(
                "([s,a,e,l,an]) => window.showFaceCloseup(s,a,e,l,an)",
                ["beveled_r6_anime", ar, ex, lbl, anim],
            )
            m_imgs.append(snap(480))
        _make_grid(m_imgs, cols=3).save(OUT_DIR / "anime_face_motion_strip.png")
        print("[OK] anime_face_motion_strip.png")

        # 4) Universal 1024px Anime 2D Expression Sheet
        data_url = page.evaluate("() => window.renderExpressionDataUrl(false)")
        (OUT_DIR / "anime_expressions_v2.png").write_bytes(base64.b64decode(data_url.split(",", 1)[1]))
        print("[OK] anime_expressions_v2.png")

        print(f"[DONE] Console errors: {len(errors)}", errors[:3] if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
