"""Render fast HITL review previews for Earl Studio.

Outputs:
  engine/out/previews/style_compare_4way.png
  engine/out/previews/turntable_beveled_r6.png
  engine/out/previews/turntable_chunky_toy.png
  engine/out/previews/expressions_grid.png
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

from PIL import Image, ImageDraw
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


def _make_grid(images: list[Image.Image], cols: int, bg=(20, 25, 35)) -> Image.Image:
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

        def snap() -> Image.Image:
            raw = page.screenshot(type="png")
            return Image.open(io.BytesIO(raw)).convert("RGB").resize((640, 640), Image.Resampling.LANCZOS)

        # 1) 4-Way Style & Archetype Comparison
        compare_specs = [
            ("beveled_r6", "human", 0.32, "neutral", "STYLE A: BEVELED R6  ·  HUMAN"),
            ("chunky_toy", "human", 0.32, "neutral", "STYLE B: CHUNKY TOY-3D  ·  HUMAN"),
            ("beveled_r6", "baby", 0.28, "happy", "STYLE A: BEVELED R6  ·  BABY"),
            ("chunky_toy", "baby", 0.28, "happy", "STYLE B: CHUNKY TOY-3D  ·  BABY"),
        ]
        compare_imgs = []
        for st, ar, ry, ex, lbl in compare_specs:
            page.evaluate("([s,a,r,e,l]) => window.showSingle(s,a,r,e,l)", [st, ar, ry, ex, lbl])
            compare_imgs.append(snap())
        grid4 = _make_grid(compare_imgs, cols=2)
        grid4.save(OUT_DIR / "style_compare_4way.png")
        print("[OK] style_compare_4way.png")

        # 2) 4-Angle Turntable Lineups (Human + Baby scale check)
        angles = [
            (0.0, "FRONT"),
            (math.pi * 0.22, "3/4 VIEW"),
            (math.pi * 0.5, "SIDE"),
            (math.pi, "BACK"),
        ]
        for st, pretty in [("beveled_r6", "STYLE A (BEVELED R6)"), ("chunky_toy", "STYLE B (CHUNKY TOY-3D)")]:
            imgs = []
            for ry, albl in angles:
                page.evaluate("([s,r,l]) => window.showLineup(s,r,l)", [st, ry, f"{pretty}  ·  {albl}"])
                imgs.append(snap())
            sheet = _make_grid(imgs, cols=4)
            out_p = OUT_DIR / f"turntable_{st}.png"
            sheet.save(out_p)
            print(f"[OK] {out_p.name}")

        # 3) Universal 1024px 2D Expressions Sheet
        data_url = page.evaluate("() => window.renderExpressionDataUrl(false)")
        b64 = data_url.split(",", 1)[1]
        (OUT_DIR / "expressions_grid.png").write_bytes(base64.b64decode(b64))
        print("[OK] expressions_grid.png")

        print(f"[DONE] Console errors: {len(errors)}", errors[:3] if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
