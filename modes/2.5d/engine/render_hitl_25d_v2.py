"""Render Earl Studio (2.5D Mode) HITL v2 Authentic PH People Comparison Sheets (DP25-002).

Environment E3 (E3_cinematic_mood_25d) is LOCKED; this generates 4 rich PH character sheets:
  1. hitl_25d_v2_people_5way.jpg    — All 5 PH styles (P1-P5) side-by-side on neutral studio
  2. hitl_25d_v2_people_in_e3.jpg   — All 5 PH styles live INSIDE locked E3 (Dusk Barrio + Indoor Table)
  3. hitl_25d_v2_ph_cast_range.jpg  — Authentic PH Family Cast (Ate, Kuya, Nanay, Bata) across P1, P2, P3, P4
  4. hitl_25d_v2_closeup_emotions.jpg — Close-up PH facial features & emotions (happy, heartbroken, angry, shocked)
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
        draw.rectangle([x0 + 6, y0 + 6, x0 + tw - 6, y0 + 38], fill=(12, 15, 24))
        draw.text((x0 + 14, y0 + 15), label, fill=(255, 216, 61))

    sheet.save(dst, quality=92)
    print(f"[HITL-2.5D-V2] Saved {dst}", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", default=str(ROOT_DIR / "modes/2.5d/engine/out/hitl_v2"))
    args = ap.parse_args()

    out_dir = Path(args.out_dir).resolve()
    tmp_dir = out_dir / "_raw_v2"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    styles = [
        ("P1: STORYAHE PH BOLD", "P1_storyahe_ph"),
        ("P2: PINOY CHIBI CEL", "P2_pinoy_chibi_cel"),
        ("P3: PINOY KOMIKS DRAMA", "P3_komiks_drama"),
        ("P4: SOFT STORYBOOK PH", "P4_soft_storybook_ph"),
        ("P5: BOLD GRAPHIC PH", "P5_bold_graphic_ph"),
    ]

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

        # Sheet 1: 5-Way Studio Comparison (Same PH Ate: kayumanggi, messy pusod, pambahay tee + tsinelas)
        t1: list[tuple[str, Path]] = []
        for idx, (lbl, sid) in enumerate(styles):
            page.evaluate(
                "([s, o]) => window.renderPHCard(s, o, false)",
                [sid, {"role": "ate", "state": {"expr": "happy", "pose": "wave", "talk": 0.35, "t": 0.3}}],
            )
            sp = tmp_dir / f"s1_{idx}.png"
            page.screenshot(path=str(sp), type="png", animations="disabled")
            t1.append((lbl, sp))
        _compose_grid(
            t1, out_dir / "hitl_25d_v2_people_5way.jpg", cols=5, tw=300, th=533,
            title="HITL v2 (1/4) - 5 PH PEOPLE STYLES SIDE-BY-SIDE (KAYUMANGGI + MESSY PUSOD + PAMBAHAY)",
        )

        # Sheet 2: All 5 Styles LIVE INSIDE LOCKED E3 Environment (Row 1 = Dusk Barrio Road, Row 2 = Indoor Table Drama)
        t2: list[tuple[str, Path]] = []
        for loc_lbl, loc_id, st in [
            ("E3 BARRIO", "barrio_road", {"expr": "happy", "pose": "wave", "talk": 0.35, "t": 0.35}),
            ("E3 INDOOR DRAMA", "indoor_table", {"expr": "heartbroken", "pose": "idle", "talk": 0.0, "t": 0.5}),
        ]:
            for idx, (lbl, sid) in enumerate(styles):
                short = lbl.split(":")[0]
                page.evaluate(
                    "([l, s, o]) => window.renderPHInE3(l, s, o)",
                    [loc_id, sid, {"role": "ate", "state": st}],
                )
                sp = tmp_dir / f"s2_{loc_id}_{idx}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t2.append((f"{short} | {loc_lbl}", sp))
        _compose_grid(
            t2, out_dir / "hitl_25d_v2_people_in_e3.jpg", cols=5, tw=300, th=533,
            title="HITL v2 (2/4) - ALL 5 PH STYLES INSIDE LOCKED E3 ENVIRONMENT (BARRIO + INDOOR TABLE)",
        )

        # Sheet 3: Authentic PH Family Cast Range (Ate, Kuya, Nanay, Bata across P1, P2, P3, P4)
        cast_styles = [
            ("P1", "P1_storyahe_ph"),
            ("P2", "P2_pinoy_chibi_cel"),
            ("P3", "P3_komiks_drama"),
            ("P4", "P4_soft_storybook_ph"),
        ]
        roles = [
            ("ATE (PAMBAHAY)", "ate", {"expr": "happy", "pose": "idle", "talk": 0.3, "t": 0.2}),
            ("KUYA (HOODIE)", "kuya", {"expr": "neutral", "pose": "arms_out", "talk": 0.0, "t": 0.2}),
            ("NANAY (DASTER)", "nanay", {"expr": "happy", "pose": "wave", "talk": 0.4, "t": 0.3}),
            ("BATA (SANDO)", "bata", {"expr": "happy", "pose": "walk", "talk": 0.2, "t": 0.25}),
        ]
        t3: list[tuple[str, Path]] = []
        for s_short, sid in cast_styles:
            for r_lbl, role, st in roles:
                page.evaluate(
                    "([s, o]) => window.renderPHCard(s, o, false)",
                    [sid, {"role": role, "state": st}],
                )
                sp = tmp_dir / f"s3_{s_short}_{role}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t3.append((f"{s_short}: {r_lbl}", sp))
        _compose_grid(
            t3, out_dir / "hitl_25d_v2_ph_cast_range.jpg", cols=4, tw=300, th=533,
            title="HITL v2 (3/4) - AUTHENTIC PH FAMILY CAST RANGE (ATE, KUYA, NANAY, BATA)",
        )

        # Sheet 4: Close-Up PH Face & Emotion Proof (P1..P5 x Happy vs Heartbroken)
        t4: list[tuple[str, Path]] = []
        for emo_lbl, expr in [("HAPPY", "happy"), ("HEARTBROKEN", "heartbroken"), ("ANGRY", "angry")]:
            for idx, (lbl, sid) in enumerate(styles):
                short = lbl.split(":")[0]
                page.evaluate(
                    "([s, o]) => window.renderPHCard(s, o, true)",
                    [sid, {"role": "ate", "state": {"expr": expr, "pose": "idle", "talk": 0.4 if expr != "heartbroken" else 0.0, "t": 0.3}}],
                )
                sp = tmp_dir / f"s4_{expr}_{idx}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t4.append((f"{short} | {emo_lbl}", sp))
        _compose_grid(
            t4, out_dir / "hitl_25d_v2_closeup_emotions.jpg", cols=5, tw=300, th=420,
            title="HITL v2 (4/4) - CLOSE-UP PH FEATURES & EMOTIONS (DARK BROWN EYES, SOFT NOSE, ZERO PINK TONGUES)",
        )

        browser.close()
    httpd.shutdown()
    print(f"[DONE] 2.5D HITL v2 PH sheets complete | errors={len(errors)}", errors[:3] if errors else "", flush=True)
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
