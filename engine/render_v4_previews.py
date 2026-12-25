"""Render HITL review previews for Earl Studio v4 (Matte @PetersGang-inspired R6 + Bold Faces + Modular Scenes)."""

import base64
import functools
import http.server
import io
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

        def snap(sz=680) -> Image.Image:
            raw = page.screenshot(type="png")
            return Image.open(io.BytesIO(raw)).convert("RGB").resize((sz, sz), Image.Resampling.LANCZOS)

        # 1) v3 (shiny + small face) vs v4 (matte + bold @PetersGang-style face!)
        cmp_specs = [
            ("classic_r6_curved", "human", 0.30, "angry", "BEFORE: V3 (SHINY + SMALL FACE)"),
            ("r6_v4", "human", 0.30, "angry", "AFTER: V4 (MATTE + BOLD FACE)"),
            ("classic_r6_curved", "baby", 0.28, "shocked", "BEFORE: V3 (SHINY + SMALL FACE)"),
            ("r6_v4", "baby", 0.28, "shocked", "AFTER: V4 (MATTE + BOLD FACE)"),
        ]
        imgs = []
        for st, ar, ry, ex, lbl in cmp_specs:
            page.evaluate("([s,a,r,e,l]) => window.showSingle(s,a,r,e,l)", [st, ar, ry, ex, lbl])
            imgs.append(snap(640))
        _make_grid(imgs, cols=2).save(OUT_DIR / "v3_vs_v4_matte_compare.png")
        print("[OK] v3_vs_v4_matte_compare.png")

        # 2) Full Suburban Street Scene Test
        page.evaluate("() => window.showSuburbanSceneV4('V4 SUBURBAN STREET · MATTE + BOLD')")
        snap(860).save(OUT_DIR / "v4_street_scene_test.png")
        print("[OK] v4_street_scene_test.png")

        # 3) Brick-Framed Window / Interior Room Cutaway Test
        page.evaluate("() => window.showWindowSceneV4('V4 INTERIOR WINDOW · POV CUTAWAY')")
        snap(860).save(OUT_DIR / "v4_window_interior_test.png")
        print("[OK] v4_window_interior_test.png")

        # 4) Bold Matte v4 Expression Sheet
        data_url = page.evaluate("() => window.renderV4FaceSheet()")
        (OUT_DIR / "v4_face_grid.png").write_bytes(base64.b64decode(data_url.split(",", 1)[1]))
        print("[OK] v4_face_grid.png")

        print(f"[DONE] Console errors: {len(errors)}", errors[:3] if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
