"""Render Earl Studio (2.5D Mode) HITL v3 — P1 x P4 Hybrid Comparison Sheets (DP25-003).

Environment E3 (E3_cinematic_mood_25d) is LOCKED.
User direction: "P1 style + P4 expressions, features & character distinction."

Generates 4 focused comparison sheets:
  1. hitl_25d_v3_hybrid_compare.jpg   — P1 (orig) vs H1, H2, H3 Hybrids vs P4 (orig) side-by-side
  2. hitl_25d_v3_hybrid_in_e3.jpg     — H1, H2, H3 live INSIDE LOCKED E3 (Barrio Dusk + Indoor Table Occlusion)
  3. hitl_25d_v3_cast_distinction.jpg — 5-Character PH Family Distinction (Ate, Kuya, Nanay, Tatay, Bata) in H1 & H2
  4. hitl_25d_v3_emotions_closeup.jpg — 6 Rich Expressions Close-Up (Happy, Hopeful, Worried, Heartbroken, Angry, Shocked)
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
    print(f"[HITL-2.5D-V3] Saved {dst}", flush=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", default=str(ROOT_DIR / "modes/2.5d/engine/out/hitl_v3"))
    args = ap.parse_args()

    out_dir = Path(args.out_dir).resolve()
    tmp_dir = out_dir / "_raw_v3"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    bridge_styles = [
        ("ORIG P1 (REF)", "P1_storyahe_ph"),
        ("H1: BOLD P1xP4", "H1_p1p4_bold"),
        ("H2: DUAL-WEIGHT P1xP4", "H2_p1p4_dualweight"),
        ("H3: E3 RIM-LIT P1xP4", "H3_p1p4_cinematic_rim"),
        ("ORIG P4 (REF)", "P4_soft_storybook_ph"),
    ]
    hybrids = [
        ("H1: BOLD P1xP4", "H1_p1p4_bold"),
        ("H2: DUAL-WEIGHT P1xP4", "H2_p1p4_dualweight"),
        ("H3: E3 RIM-LIT P1xP4", "H3_p1p4_cinematic_rim"),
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

        # Sheet 1: P1 (orig) vs H1, H2, H3 Hybrids vs P4 (orig)
        t1: list[tuple[str, Path]] = []
        for idx, (lbl, sid) in enumerate(bridge_styles):
            page.evaluate(
                "([s, o]) => window.renderPHCard(s, o, false)",
                [sid, {"role": "ate", "state": {"expr": "happy", "pose": "wave", "talk": 0.35, "t": 0.3}}],
            )
            sp = tmp_dir / f"v3_s1_{idx}.png"
            page.screenshot(path=str(sp), type="png", animations="disabled")
            t1.append((lbl, sp))
        _compose_grid(
            t1, out_dir / "hitl_25d_v3_hybrid_compare.jpg", cols=5, tw=300, th=533,
            title="HITL v3 (1/4) - P1xP4 HYBRID BRIDGE (ORIG P1 vs H1 / H2 / H3 vs ORIG P4)",
        )

        # Sheet 2: H1, H2, H3 LIVE INSIDE LOCKED E3 (Big clear 3-col panels: Barrio + Indoor Table!)
        t2: list[tuple[str, Path]] = []
        for loc_lbl, loc_id, st in [
            ("E3 BARRIO DUSK", "barrio_road", {"expr": "happy", "pose": "wave", "talk": 0.35, "t": 0.35}),
            ("E3 INDOOR DRAMA", "indoor_table", {"expr": "heartbroken", "pose": "idle", "talk": 0.0, "t": 0.5}),
        ]:
            for idx, (lbl, sid) in enumerate(hybrids):
                short = lbl.split(":")[0]
                page.evaluate(
                    "([l, s, o]) => window.renderPHInE3(l, s, o)",
                    [loc_id, sid, {"role": "ate", "state": st}],
                )
                sp = tmp_dir / f"v3_s2_{loc_id}_{idx}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t2.append((f"{lbl} | {loc_lbl}", sp))
        _compose_grid(
            t2, out_dir / "hitl_25d_v3_hybrid_in_e3.jpg", cols=3, tw=440, th=782,
            title="HITL v3 (2/4) - H1 / H2 / H3 LIVE INSIDE LOCKED E3 (DUSK BARRIO + INDOOR TABLE OCCLUSION)",
        )

        # Sheet 3: 5-Character PH Family Distinction (Ate, Kuya, Nanay, Tatay, Bata) in H2 (top) & H1 (bottom)
        roles = [
            ("ATE (PUSOD+STUDS)", "ate", {"expr": "happy", "pose": "wave", "talk": 0.3, "t": 0.25}),
            ("KUYA (BARBERS+JAW)", "kuya", {"expr": "neutral", "pose": "arms_out", "talk": 0.0, "t": 0.2}),
            ("NANAY (GLASSES+DASTER)", "nanay", {"expr": "hopeful", "pose": "idle", "talk": 0.0, "t": 0.25}),
            ("TATAY (MUSTACHE+POLO)", "tatay", {"expr": "happy", "pose": "idle", "talk": 0.35, "t": 0.2}),
            ("BATA (PIGTAILS+SANDO)", "bata", {"expr": "happy", "pose": "walk", "talk": 0.3, "t": 0.25}),
        ]
        t3: list[tuple[str, Path]] = []
        for s_lbl, sid in [("H2 DUAL-WT", "H2_p1p4_dualweight"), ("H3 RIM-LIT", "H3_p1p4_cinematic_rim")]:
            for r_lbl, role, st in roles:
                page.evaluate(
                    "([s, o]) => window.renderPHCard(s, o, false)",
                    [sid, {"role": role, "state": st}],
                )
                sp = tmp_dir / f"v3_s3_{sid}_{role}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t3.append((f"{s_lbl} | {r_lbl}", sp))
        _compose_grid(
            t3, out_dir / "hitl_25d_v3_cast_distinction.jpg", cols=5, tw=300, th=533,
            title="HITL v3 (3/4) - 5-CHARACTER PH FAMILY DISTINCTION (ATE, KUYA, NANAY, TATAY, BATA)",
        )

        # Sheet 4: 6 Rich Expressions Close-Up across H1, H2, H3
        emos = [
            ("HAPPY", "happy", 0.35),
            ("HOPEFUL", "hopeful", 0.0),
            ("WORRIED", "worried", 0.0),
            ("HEARTBROKEN", "heartbroken", 0.0),
            ("ANGRY", "angry", 0.45),
            ("SHOCKED", "shocked", 0.5),
        ]
        t4: list[tuple[str, Path]] = []
        for s_lbl, sid in [("H1 BOLD", "H1_p1p4_bold"), ("H2 DUAL-WT", "H2_p1p4_dualweight"), ("H3 RIM-LIT", "H3_p1p4_cinematic_rim")]:
            for e_lbl, expr, talk in emos:
                page.evaluate(
                    "([s, o]) => window.renderPHCard(s, o, true)",
                    [sid, {"role": "ate", "state": {"expr": expr, "pose": "idle", "talk": talk, "t": 0.3}}],
                )
                sp = tmp_dir / f"v3_s4_{sid}_{expr}.png"
                page.screenshot(path=str(sp), type="png", animations="disabled")
                t4.append((f"{s_lbl} | {e_lbl}", sp))
        _compose_grid(
            t4, out_dir / "hitl_25d_v3_emotions_closeup.jpg", cols=6, tw=260, th=365,
            title="HITL v3 (4/4) - 6 EXPRESSIONS CLOSE-UP (HAPPY, HOPEFUL, WORRIED, HEARTBROKEN, ANGRY, SHOCKED)",
        )

        browser.close()
    httpd.shutdown()
    print(f"[DONE] 2.5D HITL v3 Hybrid sheets complete | errors={len(errors)}", errors[:3] if errors else "", flush=True)
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
