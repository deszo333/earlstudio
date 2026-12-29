#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode v7) — Gate-1 Look-Dev Sign-Off Renderer.

Renders the 3 mandatory Gate-1 visual sign-off contact sheets BEFORE full MP4 render:
  1. sets_contact_sheet.jpg       (all 5 locations + Act lighting variants via live Three.js compositor)
  2. characters_turnarounds.jpg   (FRONT, THREE_QUARTER, BACK_OTS + key Pose Enum states for hero cast)
  3. hero_props_sheet.jpg         (hero props & inserts on atmospheric E3 plates)
  4. linter_report.json           (from qa_plate_linter.py)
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
from qa_plate_linter import lint_plate_episode  # noqa: E402


def _decode_data_url(data_url: str) -> Image.Image:
    raw = base64.b64decode(data_url.split(",", 1)[1])
    return Image.open(io.BytesIO(raw)).convert("RGB")


def _make_grid(tiles: list[tuple[str, Image.Image]], cols: int, tile_w: int, tile_h: int) -> Image.Image:
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tile_w, rows * tile_h), (16, 18, 22))
    for i, (label, im) in enumerate(tiles):
        r, c = divmod(i, cols)
        resized = im.resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        d = ImageDraw.Draw(resized)
        d.rectangle([0, 0, tile_w, 30], fill=(12, 14, 18))
        d.text((8, 7), label, fill=(255, 224, 102))
        sheet.paste(resized, (c * tile_w, r * tile_h))
    return sheet


def render_gate1_bundle(ep_dir: Path, gpu: str = "d3d11") -> dict:
    ep_dir = ep_dir.resolve()
    out_dir = ep_dir / "out" / "gate1_signoff"
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Run deterministic pre-render linter
    linter_rep = lint_plate_episode(ep_dir)
    (out_dir / "linter_report.json").write_text(json.dumps(linter_rep, indent=2), encoding="utf-8")

    # Serve repo root locally
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(REPO_ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t_srv = threading.Thread(target=httpd.serve_forever, daemon=True)
    t_srv.start()

    try:
        chrome = _find_chrome()
        launch_kw = _build_launch_kwargs(gpu, chrome)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(**launch_kw)
            ctx = browser.new_context(viewport={"width": 540, "height": 960}, device_scale_factor=1)
            page = ctx.new_page()
            page.on("console", lambda m: print("[BROWSER-CONSOLE]", m.type, m.text))
            page.on("pageerror", lambda e: print("[BROWSER-ERROR]", e))

            url = f"http://127.0.0.1:{port}/modes/2.5d/engine/web/stage_25d.html?scene=ep05_sir_noel_scene&scale=0.5&nocaptions=1"
            page.goto(url, wait_until="networkidle", timeout=60000)
            page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=30000)
            rel_ep = ep_dir.relative_to(REPO_ROOT).as_posix()
            page.evaluate(
                "([e, t]) => window.loadEpisodeData(e, t)",
                [f"/{rel_ep}/episode.json", f"/{rel_ep}/out/audio/timings.json"],
            )
            # Let all TextureLoader PNG art plates finish decoding
            page.wait_for_timeout(1500)

            def snap(t_sec: float) -> Image.Image:
                du = page.evaluate(
                    "(t) => { window.setFrame(t); return document.getElementById('gl').toDataURL('image/png'); }",
                    t_sec,
                )
                return _decode_data_url(du)

            # 1. Sets Contact Sheet (8 look-stills covering all 5 locations + lighting variants)
            set_stills = [
                ("1. CAFE_INT (Act 1 Overcast)", 11.4),
                ("2. CAFE_INT (Act 2 Midnight)", 60.3),
                ("3. CAFE_INT (Act 3 Golden + Queue)", 103.3),
                ("4. STREET_EXT (Manila Curb + Jeepney)", 56.0),
                ("5. FLASHBACK_CAFE (Sepia Interior)", 147.3),
                ("6. FLASHBACK_CAFE (CLOSED Door)", 151.9),
                ("7. TAPSILOG_EXT (Sunlit Stall)", 169.3),
                ("8. STREET_REVERSE (Kape Across St)", 182.6),
            ]
            set_tiles = [(lbl, snap(ts)) for lbl, ts in set_stills]
            sets_sheet = _make_grid(set_tiles, cols=4, tile_w=360, tile_h=640)
            sets_path = out_dir / "sets_contact_sheet.jpg"
            sets_sheet.save(sets_path, quality=90)

            # 2. Hero Props Sheet (8 hero prop close-ups on atmospheric plates)
            prop_stills = [
                ("1. RENTA DUE Insert", 15.6),
                ("2. Separated Iced Latte", 43.3),
                ("3. Hero Laptop (Midnight)", 64.5),
                ("4. Benguet Arabica Pouch", 67.5),
                ("5. 18.0g Digital Scale", 69.8),
                ("6. 65C Milk Pitcher", 71.8),
                ("7. Crisp PHP 500 Bill", 121.6),
                ("8. Tapsilog + Full Spoon & Fork", 178.6),
            ]
            prop_tiles = [(lbl, snap(ts)) for lbl, ts in prop_stills]
            props_sheet = _make_grid(prop_tiles, cols=4, tile_w=360, tile_h=640)
            props_path = out_dir / "hero_props_sheet.jpg"
            props_sheet.save(props_path, quality=90)

            # 3. Character 3-Angle Turnarounds + Pose Enum Sheet (same-origin dynamic import on stage_25d.html!)
            page.evaluate(
                """async () => {
                    const { paintPHCutout } = await import('./core/cutout_people_v2_ph.js');
                    const { buildEP05CastSpecs } = await import('./episodes/ep05_sir_noel_cast.js');
                    const cast = buildEP05CastSpecs();
                    const outC = document.createElement('canvas');
                    outC.width = 1024; outC.height = 1536;
                    const outCtx = outC.getContext('2d');
                    window.__renderChar = (id, state) => {
                        outCtx.clearRect(0, 0, outC.width, outC.height);
                        outCtx.fillStyle = '#252932';
                        outCtx.fillRect(0, 0, outC.width, outC.height);
                        paintPHCutout(outCtx, 'H1_p1p4_bold', cast[id], state);
                        return outC.toDataURL('image/png');
                    };
                }"""
            )

            turn_specs = [
                ("Sir Noel — FRONT", "sir_noel", {"orientation": "FRONT", "pose": "IDLE_COUNTER", "expr": "neutral", "t": 1.0}),
                ("Sir Noel — 3/4 WALK_3Q", "sir_noel", {"orientation": "THREE_QUARTER", "pose": "WALK_3Q", "expr": "neutral", "walkPhase": 1.1, "t": 1.0}),
                ("Sir Noel — BACK_OTS", "sir_noel", {"orientation": "BACK_OTS", "pose": "IDLE_COUNTER", "expr": "neutral", "t": 1.0}),
                ("Sir Noel — TOAST_RAISE", "sir_noel", {"orientation": "THREE_QUARTER", "pose": "TOAST_RAISE", "expr": "happy", "t": 1.0}),
                ("Barista — FRONT SIGH_SLUMP", "narrator", {"orientation": "FRONT", "pose": "SIGH_SLUMP", "expr": "sad", "t": 1.0}),
                ("Barista — 3/4 WALK_3Q", "narrator", {"orientation": "THREE_QUARTER", "pose": "WALK_3Q", "expr": "happy", "walkPhase": 1.1, "t": 1.0}),
                ("Barista — BACK_OTS", "narrator", {"orientation": "BACK_OTS", "pose": "IDLE_COUNTER", "expr": "neutral", "t": 1.0}),
                ("Barista — HOLD_FORK_BITE", "narrator", {"orientation": "FRONT", "pose": "HOLD_FORK_BITE", "expr": "disgust", "t": 1.0}),
                ("Tapsi Owner — FRONT", "tapsi_owner", {"orientation": "FRONT", "pose": "IDLE_COUNTER", "expr": "worried", "t": 1.0}),
                ("Tapsi Owner — 3/4 WIPING", "tapsi_owner", {"orientation": "THREE_QUARTER", "pose": "WIPING_COUNTER", "expr": "neutral", "t": 1.0}),
                ("Tapsi Owner — BACK_OTS", "tapsi_owner", {"orientation": "BACK_OTS", "pose": "IDLE_COUNTER", "expr": "neutral", "t": 1.0}),
                ("Regular — 3/4 QUEUE_CUP", "cust_1", {"orientation": "THREE_QUARTER", "pose": "QUEUE_CHAT_HOLDING_CUP", "expr": "happy", "t": 1.0}),
            ]
            char_tiles = []
            for lbl, cid, st in turn_specs:
                du = page.evaluate("([id, st]) => window.__renderChar(id, st)", [cid, st])
                char_tiles.append((lbl, _decode_data_url(du)))
            chars_sheet = _make_grid(char_tiles, cols=4, tile_w=340, tile_h=510)
            chars_path = out_dir / "characters_turnarounds.jpg"
            chars_sheet.save(chars_path, quality=90)

            browser.close()
    finally:
        httpd.shutdown()

    return {
        "sets_contact_sheet": str(sets_path),
        "characters_turnarounds": str(chars_path),
        "hero_props_sheet": str(props_path),
        "linter_report": str(out_dir / "linter_report.json"),
        "linter_pass": linter_rep["pass"],
    }


if __name__ == "__main__":
    ep = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO_ROOT / "modes/2.5d/stories/ep05-sir-noel"
    res = render_gate1_bundle(ep)
    print(json.dumps(res, indent=2))
