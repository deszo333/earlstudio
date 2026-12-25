"""Render HITL review previews for Earl Studio v3 (Classic Curved Roblox R6 + Anime 2D Animated Faces)."""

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

        # 1) v2 Square-Head Anime vs v3 Classic Curved Roblox Head Compare
        cmp_specs = [
            ("beveled_r6_anime", "human", 0.34, "neutral", "BEFORE: V2 SQUARE HEAD · HUMAN"),
            ("classic_r6_curved", "human", 0.34, "neutral", "AFTER: V3 CURVED ROBLOX · HUMAN"),
            ("beveled_r6_anime", "baby", 0.30, "happy", "BEFORE: V2 SQUARE HEAD · BABY"),
            ("classic_r6_curved", "baby", 0.30, "happy", "AFTER: V3 CURVED ROBLOX · BABY"),
        ]
        imgs = []
        for st, ar, ry, ex, lbl in cmp_specs:
            page.evaluate("([s,a,r,e,l]) => window.showSingle(s,a,r,e,l)", [st, ar, ry, ex, lbl])
            imgs.append(snap())
        _make_grid(imgs, cols=2).save(OUT_DIR / "v2_vs_v3_curved_compare.png")
        print("[OK] v2_vs_v3_curved_compare.png")

        # 2) 4-Angle Turntable Lineup (Curved Roblox Head + Wrapped Flannel/Denim)
        angles = [(0.0, "FRONT"), (math.pi * 0.24, "3/4 VIEW"), (math.pi * 0.5, "SIDE"), (math.pi, "BACK")]
        t_imgs = []
        for ry, albl in angles:
            page.evaluate("([s,r,l]) => window.showLineup(s,r,l)", ["classic_r6_curved", ry, f"V3 CURVED R6 · {albl}"])
            t_imgs.append(snap())
        _make_grid(t_imgs, cols=4).save(OUT_DIR / "v3_curved_turntable.png")
        print("[OK] v3_curved_turntable.png")

        # 3) Live 6-Frame Animated Anime Face Motion Strip ON the Curved Head
        motion_specs = [
            ("human", "neutral", "1. IDLE", {"t": 0.0, "blink": 0.0, "talk": 0.0}),
            ("human", "neutral", "2. BLINKING", {"t": 0.4, "blink": 0.92, "talk": 0.0}),
            ("human", "neutral", "3. TALKING (LIP-SYNC)", {"t": 0.8, "blink": 0.0, "talk": 0.85}),
            ("human", "guilty", "4. GUILTY SIDE-EYE", {"t": 1.2, "eyeX": 0.72, "talk": 0.2}),
            ("baby", "crying", "5. BABY FALLING TEARS", {"t": 1.6, "tremble": 1.0, "talk": 0.5}),
            ("human", "angry", "6. ANGRY PULSE", {"t": 2.0, "tremble": 0.8, "talk": 0.6}),
        ]
        m_imgs = []
        for ar, ex, lbl, anim in motion_specs:
            page.evaluate(
                "([s,a,e,l,an]) => window.showFaceCloseup(s,a,e,l,an)",
                ["classic_r6_curved", ar, ex, lbl, anim],
            )
            m_imgs.append(snap(480))
        _make_grid(m_imgs, cols=3).save(OUT_DIR / "v3_curved_motion_strip.png")
        print("[OK] v3_curved_motion_strip.png")

        # 4) Outdoor Bright Roblox-Style Pair Shot (vs @r6rants reference!)
        page.evaluate("() => window.showOutdoorPair('V3 OUTDOOR TEST · HUMAN & BABY')")
        snap(820).save(OUT_DIR / "v3_curved_outdoor_shot.png")
        print("[OK] v3_curved_outdoor_shot.png")

        print(f"[DONE] Console errors: {len(errors)}", errors[:3] if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
