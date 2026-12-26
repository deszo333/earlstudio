"""Render Earl Studio (2.5D Mode) HITL People & Environment Selection Sheets (DP25-001).

Usage:
    python3 modes/2.5d/engine/render_hitl_25d.py [--out-dir <dir>]
"""

import argparse
import functools
import http.server
import os
import threading
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parents[3]


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _find_chrome() -> str | None:
    for cand in ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]:
        if os.path.exists(cand):
            return cand
    return None


def _compose_grid(tiles: list[tuple[str, Path]], dst: Path, cols: int, tw: int, th: int, title: str) -> None:
    rows = (len(tiles) + cols - 1) // cols
    hdr_h = 54
    sheet = Image.new("RGB", (cols * tw, hdr_h + rows * th), (14, 18, 28))
    draw = ImageDraw.Draw(sheet)
    draw.rectangle([0, 0, cols * tw, hdr_h], fill=(18, 24, 38))
    draw.text((18, 18), title, fill=(255, 216, 61))

    for idx, (label, sp) in enumerate(tiles):
        im = Image.open(sp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        r, c = idx // cols, idx % cols
        x0, y0 = c * tw, hdr_h + r * th
        sheet.paste(im, (x0, y0))
        draw.rectangle([x0 + 8, y0 + 8, x0 + tw - 8, y0 + 42], fill=(12, 15, 24))
        draw.text((x0 + 16, y0 + 18), label, fill=(255, 216, 61))

    sheet.save(dst, quality=92)
    print(f"[HITL-2.5D] Saved {dst}", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", default=str(ROOT_DIR / "modes/2.5d/engine/out/hitl"))
    args = ap.parse_args()

    out_dir = Path(args.out_dir).resolve()
    tmp_dir = out_dir / "_raw"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    errors: list[str] = []
    chrome = _find_chrome()
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {
            "headless": True,
            "args": [
                "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                "--ignore-gpu-blocklist", "--no-sandbox", "--disable-dev-shm-usage",
            ],
        }
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={"width": 540, "height": 960}, device_scale_factor=1.0)
        page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))
        page.on("console", lambda m: errors.append(f"[console] {m.text}") if m.type == "error" else None)
        page.goto(f"http://127.0.0.1:{port}/modes/2.5d/engine/web/hitl_25d_showcase.html", wait_until="networkidle")

        # 1. People Design Comparison (P1 vs P2 vs P3)
        people_specs = [
            ("P1: STORYAHE BOLD (Cartoon Cutout)", "P1_storyahe_bold", {
                "hairStyle": "bun", "outfit": "apron_dress", "topHex": "#7c3aed", "accentHex": "#f5eedc",
                "state": {"expr": "happy", "pose": "wave", "talk": 0.45, "t": 0.3},
            }),
            ("P2: CHIBI ANIME CEL (Layered Anime)", "P2_chibi_anime_cel", {
                "hairStyle": "long_hair", "outfit": "office_polo", "topHex": "#2f6f4e", "pantsHex": "#1e293b",
                "state": {"expr": "happy", "pose": "wave", "talk": 0.45, "t": 0.3},
            }),
            ("P3: WEBTOON DRAMA (Tall Manhwa)", "P3_webtoon_drama", {
                "hairStyle": "long_hair", "outfit": "office_polo", "topHex": "#334155", "pantsHex": "#0f172a",
                "state": {"expr": "neutral", "pose": "wave", "talk": 0.25, "t": 0.3},
            }),
        ]
        p_tiles: list[tuple[str, Path]] = []
        for idx, (lbl, sid, opts) in enumerate(people_specs):
            page.evaluate("([s, o]) => window.renderPeopleCard(s, o)", [sid, opts])
            sp = tmp_dir / f"people_{idx}.png"
            page.screenshot(path=str(sp), type="png", animations="disabled")
            p_tiles.append((lbl, sp))
        _compose_grid(
            p_tiles,
            out_dir / "hitl_25d_people_compare.jpg",
            cols=3, tw=420, th=746,
            title="HITL 1 - SELECT 2.5D PEOPLE DESIGN (P1 vs P2 vs P3 | ZERO PINK TONGUES)",
        )

        # 2. Expressions, Acting & Cast Range (Zero Pink Tongues Proof)
        expr_specs = [
            ("P1: HAPPY + ARMS OUT", "P1_storyahe_bold", {
                "hairStyle": "bun", "outfit": "apron_dress", "topHex": "#7c3aed", "accentHex": "#f5eedc",
                "state": {"expr": "happy", "pose": "arms_out", "talk": 0.6, "t": 0.4},
            }),
            ("P1: SHOCKED + POINT", "P1_storyahe_bold", {
                "hairStyle": "long_hair", "outfit": "office_polo", "topHex": "#0f766e", "pantsHex": "#1e293b",
                "state": {"expr": "shocked", "pose": "point", "talk": 0.7, "t": 0.4},
            }),
            ("P1: CHILD VARIANT (WALK)", "P1_storyahe_bold", {
                "ageGroup": "child", "hairStyle": "pigtails", "outfit": "daster", "topHex": "#ec4899", "accentHex": "#fef08a",
                "state": {"expr": "happy", "pose": "walk", "talk": 0.2, "t": 0.25},
            }),
            ("P2: HEARTBROKEN (TEARS)", "P2_chibi_anime_cel", {
                "hairStyle": "long_hair", "outfit": "office_polo", "topHex": "#2f6f4e", "pantsHex": "#1e293b",
                "state": {"expr": "heartbroken", "pose": "idle", "talk": 0.0, "t": 0.3},
            }),
            ("P2: ANGRY + POINT", "P2_chibi_anime_cel", {
                "hairStyle": "bun", "outfit": "dress", "topHex": "#b91c1c", "pantsHex": "#1f2937",
                "state": {"expr": "angry", "pose": "point", "talk": 0.75, "t": 0.3},
            }),
            ("P3: WEBTOON HEARTBROKEN", "P3_webtoon_drama", {
                "hairStyle": "long_hair", "outfit": "office_polo", "topHex": "#334155", "pantsHex": "#0f172a",
                "state": {"expr": "heartbroken", "pose": "idle", "talk": 0.0, "t": 0.3},
            }),
        ]
        e_tiles: list[tuple[str, Path]] = []
        for idx, (lbl, sid, opts) in enumerate(expr_specs):
            page.evaluate("([s, o]) => window.renderPeopleCard(s, o)", [sid, opts])
            sp = tmp_dir / f"expr_{idx}.png"
            page.screenshot(path=str(sp), type="png", animations="disabled")
            e_tiles.append((lbl, sp))
        _compose_grid(
            e_tiles,
            out_dir / "hitl_25d_expressions_poses.jpg",
            cols=3, tw=360, th=640,
            title="HITL 2 - 2.5D EXPRESSIONS, POSES & CAST RANGE (ZERO PINK TONGUES)",
        )

        # 3. Environment Design 3x3 Matrix (E1 vs E2 vs E3 across Barrio Road, Indoor Table Occlusion, Front Gate Doorway)
        env_styles = [
            ("E1 TOON-INKED", "E1_toon_inked_3d"),
            ("E2 STORYBOOK PBR", "E2_storybook_pbr_3d"),
            ("E3 CINEMATIC MOOD", "E3_cinematic_mood_25d"),
        ]
        locs = [
            ("BARRIO ROAD", "barrio_road"),
            ("TABLE OCCLUSION", "indoor_table"),
            ("FRONT GATE DOOR", "front_gate_door"),
        ]
        env_tiles: list[tuple[str, Path]] = []
        for elbl, eid in env_styles:
            for llbl, lid in locs:
                page.evaluate("([l, e]) => window.renderEnvShot(l, e, 'P1_storyahe_bold')", [lid, eid])
                sp = tmp_dir / f"env_{eid}_{lid}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                env_tiles.append((f"{elbl} | {llbl}", sp))
        _compose_grid(
            env_tiles,
            out_dir / "hitl_25d_env_compare.jpg",
            cols=3, tw=360, th=640,
            title="HITL 3 - SELECT 2.5D ENVIRONMENT STYLE (E1 vs E2 vs E3 | REAL OCCLUSION & SHADOWS)",
        )

        browser.close()
    httpd.shutdown()
    print(f"[DONE] 2.5D HITL sheets complete | errors={len(errors)}", errors[:3] if errors else "", flush=True)
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
