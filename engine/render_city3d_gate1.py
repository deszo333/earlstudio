#!/usr/bin/env python3
"""
Earl Studio (3D Vertical Slice) — Gate-1 1K Look-Still & Scale/Collider Card Renderer.

Outputs to `modes/2.5d/stories/ep05-sir-noel/out/gate1_city3d/`:
  1. gate1_3d_lots_1k.jpg           (5 real 3D Look Stills: Lot 1 Day, Lot 1 Midnight, Lot 2 Street+Jeepney, Lot 3 Tapsilogan, 180-deg Reverse Shot!)
  2. gate1_scale_collider_cards.jpg (4 isolated 1.70m Scale & Collider Cards: ph_jeepney, ph_tapsilog_plate, cafe_counter, hinged_glass_door)
  3. city3d_linter_report.json      (from qa_city3d_linter.py)
"""
from __future__ import annotations

import base64
import functools
import http.server
import io
import json
import sys
import threading
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_ROOT / "engine"))
from build_episode import _build_launch_kwargs, _find_chrome  # noqa: E402
from qa_city3d_linter import lint_city3d_assets  # noqa: E402


def _decode(data_url: str) -> Image.Image:
    return Image.open(io.BytesIO(base64.b64decode(data_url.split(",", 1)[1]))).convert("RGB")


def _grid(tiles: list[tuple[str, Image.Image]], cols: int, tw: int, th: int) -> Image.Image:
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * th), (16, 18, 22))
    for i, (lbl, im) in enumerate(tiles):
        r, c = divmod(i, cols)
        tile = im.resize((tw, th), Image.Resampling.LANCZOS)
        d = ImageDraw.Draw(tile)
        d.rectangle([0, 0, tw, 34], fill=(14, 16, 20))
        d.text((10, 9), lbl, fill=(255, 224, 102))
        sheet.paste(tile, (c * tw, r * th))
    return sheet


def main() -> int:
    out_dir = REPO_ROOT / "modes/2.5d/stories/ep05-sir-noel/out/gate1_city3d"
    out_dir.mkdir(parents=True, exist_ok=True)

    linter = lint_city3d_assets()
    (out_dir / "city3d_linter_report.json").write_text(json.dumps(linter, indent=2), encoding="utf-8")
    if not linter["pass"]:
        print("LINTER FAILED:", json.dumps(linter, indent=2))
        return 1

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(REPO_ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    try:
        chrome = _find_chrome()
        launch_kw = _build_launch_kwargs("d3d11", chrome)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(**launch_kw)
            ctx = browser.new_context(viewport={"width": 720, "height": 1280}, device_scale_factor=1)
            page = ctx.new_page()
            page.on("pageerror", lambda e: print("[PAGE-ERROR]", e))
            url = f"http://127.0.0.1:{port}/modes/2.5d/engine/web/city3d_gate1_stage.html?w=720&h=1280"
            page.goto(url, wait_until="networkidle", timeout=60000)
            page.wait_for_function("() => window.__gate1Ready === true", timeout=30000)

            lots_spec = [
                ("1. LOT 1: CAFE_INT (Act 1 Daylight)", "lot1_cafe_day"),
                ("2. LOT 1: CAFE_INT (Act 2 Midnight + Stars)", "lot1_cafe_midnight"),
                ("3. LOT 2: STREET_EXT (Manila Curb + Jeepney GLB)", "lot2_street_jeepney"),
                ("4. LOT 3: TAPSILOG_EXT (Across Street Stall GLB)", "lot3_tapsilogan"),
                ("5. REAL 180-DEG REVERSE (Tapsilogan -> Kape sa Kanto)", "lot4_reverse_180"),
            ]
            lot_tiles = [(lbl, _decode(page.evaluate("(id) => window.__renderLotStill(id)", sid))) for lbl, sid in lots_spec]
            lots_sheet = _grid(lot_tiles, cols=5, tw=420, th=746)
            lots_path = out_dir / "gate1_3d_lots_1k.jpg"
            lots_sheet.save(lots_path, quality=92)

            cards_spec = [
                ("CARD 1: ph_jeepney.glb (1.70m Ref + Red AABB + Sockets)", "jeepney"),
                ("CARD 2: ph_tapsilog_plate.glb (Full Spoon & Fork)", "tapsiPlate"),
                ("CARD 3: cafe_counter.glb (Solid Impassable AABB)", "cafeCounter"),
                ("CARD 4: hinged_glass_door.glb (Blue Hinge Axis, >=45deg)", "glassDoor"),
            ]
            card_tiles = [(lbl, _decode(page.evaluate("(k) => window.__renderColliderCard(k)", k))) for lbl, k in cards_spec]
            cards_sheet = _grid(card_tiles, cols=4, tw=420, th=746)
            cards_path = out_dir / "gate1_scale_collider_cards.jpg"
            cards_sheet.save(cards_path, quality=92)

            browser.close()
    finally:
        httpd.shutdown()

    print(json.dumps({
        "lots_sheet": str(lots_path),
        "collider_cards": str(cards_path),
        "linter_pass": linter["pass"],
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
