"""Deterministic QA Pack Generator for Earl Studio's `visual-inspector` Agent.

Generates everything the independent `visual-inspector` subagent needs in `<ep_dir>/out/qa_pack/`:
  1. `qa_sheet_01.jpg` .. `qa_sheet_NN.jpg` — 5–6 crisp labeled sheets (8–10 shots/sheet @ 360x640 per panel)
     so the inspector can actually judge plaster/wood textures, faces, hands, props, and subtitles!
  2. `qa_action_strips.jpg` — 4-frame progression strips (15%, 40%, 65%, 90%) for key action/entrance/exit/door shots.
  3. `story_promises.md` — Exact shot-by-shot alignment spec (#NN | Shot ID | Time | Locked VO Lines | Set | Mood | Speaker | Actors | Visible Promises).

Usage:
    python engine/generate_qa_pack.py modes/2.5d/stories/<ep_slug> [--per-sheet 9] [--gpu auto|d3d11|swiftshader]
"""

from __future__ import annotations

import argparse
import functools
import http.server
import io
import json
import math
import sys
import threading
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))
from build_episode import _build_launch_kwargs, _find_chrome  # noqa: E402


def _start_server(root: Path):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    srv.log_message = lambda *a, **k: None
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, srv.server_address[1]


def _extract_vo_for_window(timings: dict[str, Any], t0: float, t1: float) -> str:
    words = []
    for line in timings.get("lines") or []:
        wlist = line.get("words") or []
        if wlist:
            for w in wlist:
                ws = float(w.get("start", 0))
                we = float(w.get("end", ws))
                mid = (ws + we) * 0.5
                if t0 - 0.05 <= mid <= t1 + 0.05:
                    words.append(str(w.get("word", "")).strip())
        else:
            ls = float(line.get("start", 0))
            le = float(line.get("end", ls))
            if not (le < t0 or ls > t1):
                words.append(str(line.get("text", "")).strip())
    return " ".join(w for w in words if w).strip() or "(silent / hold beat)"


def _describe_promises(sh: dict[str, Any]) -> str:
    bits: list[str] = []
    actors = sh.get("actors") or {}
    if actors:
        for aid, cfg in actors.items():
            pose = cfg.get("pose", "idle")
            expr = cfg.get("expr", "neutral")
            ori = cfg.get("orientation", "FRONT")
            move = f" -> {cfg['toSlot']}" if cfg.get("toSlot") else ""
            bits.append(f"{aid}({ori}, pose={pose}, expr={expr}, slot={cfg.get('slot', '?')}{move})")
    else:
        bits.append("INSERT / ESTABLISHING (no actors)")

    for flag, label in [
        ("latteVariant", "iced_latte"),
        ("showLaptop", "laptop"),
        ("showBeanPouch", "benguet_bean_pouch"),
        ("showBaristaScale", "barista_scale"),
        ("showMilkPitcher", "milk_pitcher_65C"),
        ("showPhp500", "php500_bill"),
        ("showRentaNotice", "renta_due_notice"),
        ("showTestCups", "5_test_cups"),
        ("showFairyLights", "fairy_lights"),
        ("showJeepney", "ph_jeepney"),
        ("showClosedSign", "closed_sign"),
        ("showBusyLine", "cafe_queue_4_extras"),
        ("showAcrossQueue", "reverse_street_queue_4_extras"),
    ]:
        val = sh.get(flag)
        if val:
            bits.append(f"{label}={val}" if not isinstance(val, bool) else label)
    door = sh.get("doorOpenDeg")
    if door:
        bits.append(f"doorOpenDeg={door}")
    return "; ".join(bits)


def _is_action_shot(sh: dict[str, Any]) -> bool:
    if sh.get("actionStrip"):
        return True
    door = sh.get("doorOpenDeg")
    if isinstance(door, list) and abs(float(door[1]) - float(door[0])) >= 20:
        return True
    if sh.get("showJeepney"):
        return True
    for cfg in (sh.get("actors") or {}).values():
        if cfg.get("toSlot") or str(cfg.get("pose", "")).upper() in (
            "WALK_3Q", "SIP_AT_MOUTH", "TOAST_RAISE", "DOOR_OPEN_STEP", "HOLD_FORK_BITE", "PLACE_BILL"
        ):
            return True
    return False


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate deterministic QA Sheets + Story Promises Pack")
    ap.add_argument("episode_dir", help="e.g. modes/2.5d/stories/ep05-sir-noel")
    ap.add_argument("--per-sheet", type=int, default=9, help="Panels per QA sheet (default: 9 -> 5-6 sheets)")
    ap.add_argument("--gpu", default="auto", choices=["auto", "d3d11", "egl", "swiftshader"])
    args = ap.parse_args()

    ep_dir = (ROOT_DIR / args.episode_dir).resolve()
    ep_json = ep_dir / "episode.json"
    ep = json.loads(ep_json.read_text(encoding="utf-8"))
    shots = ep.get("shots") or []

    timings_p = ep_dir / "out" / "audio" / "timings.json"
    if not timings_p.exists():
        timings_p = ep_dir / "voice" / "timings.json"
    timings = json.loads(timings_p.read_text(encoding="utf-8")) if timings_p.exists() else {}

    out_dir = ep_dir / "out" / "qa_pack"
    out_dir.mkdir(parents=True, exist_ok=True)

    stage_html = str(ep.get("stage_html") or "modes/2.5d/engine/web/stage_25d.html?scene=ep05_sir_noel_scene")
    sep = "&" if "?" in stage_html else "?"
    rel_ep = ep_json.relative_to(ROOT_DIR).as_posix()
    rel_tm = timings_p.relative_to(ROOT_DIR).as_posix() if timings_p.exists() else ""

    srv, port = _start_server(ROOT_DIR)
    url = f"http://127.0.0.1:{port}/{stage_html}{sep}scale=0.5"

    chrome_exe = _find_chrome()
    backend = "d3d11" if args.gpu == "auto" else args.gpu
    launch_kwargs = _build_launch_kwargs(backend, chrome_exe)

    panels: list[tuple[int, dict[str, Any], Image.Image]] = []
    action_rows: list[tuple[str, list[Image.Image]]] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch_kwargs)
            page = browser.new_page(viewport={"width": 540, "height": 960}, device_scale_factor=1)
            page.goto(url, wait_until="networkidle", timeout=60000)
            page.evaluate(
                "async ([epU, tmU]) => { if (window.loadEpisodeData) await window.loadEpisodeData(epU, tmU); }",
                [f"/{rel_ep}", f"/{rel_tm}" if rel_tm else ""],
            )

            # 1. Capture crisp mid-point panel for every shot
            for idx, s in enumerate(shots, 1):
                t0, t1 = float(s["start"]), float(s["end"])
                mid = round((t0 + t1) * 0.5, 3)
                s["_still_t"] = mid
                page.evaluate("(t) => window.setFrame(t, false)", mid)
                png = page.locator("#stage").screenshot(type="png")
                im = Image.open(io.BytesIO(png)).convert("RGB").resize((360, 640), Image.LANCZOS)
                panels.append((idx, s, im))

            # 2. Capture 4-frame action progression strips (up to 8 key action shots)
            action_shots = [(idx, s) for idx, s in enumerate(shots, 1) if _is_action_shot(s)][:8]
            for idx, s in action_shots:
                t0, t1 = float(s["start"]), float(s["end"])
                strip_ims: list[Image.Image] = []
                for frac in (0.12, 0.38, 0.65, 0.90):
                    ts = round(t0 + (t1 - t0) * frac, 3)
                    page.evaluate("(t) => window.setFrame(t, false)", ts)
                    png = page.locator("#stage").screenshot(type="png")
                    strip_ims.append(Image.open(io.BytesIO(png)).convert("RGB").resize((240, 426), Image.LANCZOS))
                action_rows.append((f"#{idx:02d} {s['id']} ({t0:.1f}-{t1:.1f}s)", strip_ims))

            browser.close()
    finally:
        srv.shutdown()
        srv.server_close()

    # Save labeled QA sheets (3x3 = 9 panels/sheet -> 5-6 crisp sheets!)
    per_sheet = max(4, args.per_sheet)
    cols = 3
    pw, ph, hdr = 360, 640, 30
    sheet_paths: list[str] = []
    num_sheets = math.ceil(len(panels) / per_sheet)
    for si in range(num_sheets):
        chunk = panels[si * per_sheet : (si + 1) * per_sheet]
        rows = math.ceil(len(chunk) / cols)
        sheet = Image.new("RGB", (cols * pw, rows * (ph + hdr)), (16, 14, 12))
        draw = ImageDraw.Draw(sheet)
        for i, (num, s, im) in enumerate(chunk):
            r, c = divmod(i, cols)
            x, y = c * pw, r * (ph + hdr)
            dur = float(s["end"]) - float(s["start"])
            st_t = float(s.get("_still_t", (float(s["start"]) + float(s["end"])) * 0.5))
            lbl = f"#{num:02d} | {s['id']} | @{st_t:.1f}s ({s['start']:.1f}-{s['end']:.1f}s) | {s.get('set', '')}"
            draw.rectangle([x, y, x + pw, y + hdr], fill=(28, 24, 20))
            draw.text((x + 8, y + 8), lbl, fill=(240, 204, 118))
            sheet.paste(im, (x, y + hdr))
        sp = out_dir / f"qa_sheet_{si + 1:02d}.jpg"
        sheet.save(sp, "JPEG", quality=88)
        sheet_paths.append(sp.name)

    # Save action progression strips
    if action_rows:
        aw, ah, ahdr = 240, 426, 26
        asheet = Image.new("RGB", (4 * aw, len(action_rows) * (ah + ahdr)), (16, 14, 12))
        adraw = ImageDraw.Draw(asheet)
        for ri, (label, ims) in enumerate(action_rows):
            y = ri * (ah + ahdr)
            adraw.rectangle([0, y, 4 * aw, y + ahdr], fill=(32, 26, 22))
            adraw.text((10, y + 6), f"ACTION STRIP: {label}  [12% -> 38% -> 65% -> 90%]", fill=(240, 204, 118))
            for ci, im in enumerate(ims):
                asheet.paste(im, (ci * aw, y + ahdr))
        asheet.save(out_dir / "qa_action_strips.jpg", "JPEG", quality=86)

    # Write full continuous script + shot-by-shot story_promises.md
    full_script_lines = []
    for line in timings.get("lines") or []:
        txt = str(line.get("text") or "").strip()
        if not txt and line.get("words"):
            txt = " ".join(str(w.get("word", "")).strip() for w in line["words"]).strip()
        if txt:
            ls = float(line.get("start", 0))
            le = float(line.get("end", ls))
            full_script_lines.append(f"- `[{ls:05.1f}s–{le:05.1f}s]` {txt}")

    prod_spec_path = ep_dir / "PRODUCTION_SPEC.md"
    prod_spec_section: list[str] = []
    if prod_spec_path.exists():
        prod_spec_section = [
            f"- **Episode Production Spec (MANDATORY READ AFTER BLIND PASS):** `{prod_spec_path}` — Inspect EVERY shot, prop, lighting state, lip-sync rule, camera framing, and horror/story beat against this spec (ignoring only Gate-1 pause/MP4-skip directives).",
        ]

    md_lines = [
        f"# Story Promises & Visual Alignment Spec — `{ep_dir.name}`",
        "",
        f"- **Total Shots:** `{len(shots)}` across `{len(sheet_paths)}` labeled QA sheets (`{', '.join(sheet_paths)}`)",
        f"- **Action Progression Sheet:** `qa_action_strips.jpg` (`{len(action_rows)}` key action shots)",
        *prod_spec_section,
        "- **Rule for `visual-inspector`:** Complete your **Blind Pass** on all `qa_sheet_XX.jpg` files BEFORE reading this document!",
        "",
        "## Full Continuous Locked Tagalog Script (With Transcript Timestamps)",
        *(full_script_lines or ["*(No transcript lines found in timings.json)*"]),
        "",
        "## Shot-by-Shot Still Alignment & Story Promises",
        "| Panel # | Sheet | Shot ID | Still @ t | Shot Window (Dur) | Set & Mood | Speaker Lock | Exact Locked Tagalog VO Line | Expected On-Screen Promises |",
        "| :---: | :---: | :---: | :---: | :---: | :--- | :---: | :--- | :--- |",
    ]
    for num, s, _ in panels:
        sh_idx = (num - 1) // per_sheet + 1
        t0, t1 = float(s["start"]), float(s["end"])
        st_t = float(s.get("_still_t", (t0 + t1) * 0.5))
        vo = _extract_vo_for_window(timings, t0, t1).replace("|", "/")
        prom = _describe_promises(s).replace("|", "/")
        mood = s.get("actMood") or s.get("lightingPreset") or ""
        spk = s.get("speaker_id") or "NARRATOR_VO"
        md_lines.append(
            f"| `#{num:02d}` | `qa_sheet_{sh_idx:02d}.jpg` | `{s['id']}` | `{st_t:.1f}s` | `{t0:.1f}-{t1:.1f}s` (`{t1-t0:.1f}s`) | `{s.get('set', '')}` · `{mood}` | `{spk}` | \"{vo}\" | {prom} |"
        )
    (out_dir / "story_promises.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")

    print(json.dumps({
        "qa_pack_dir": str(out_dir),
        "sheets": sheet_paths,
        "action_strips": "qa_action_strips.jpg" if action_rows else None,
        "story_promises_md": str(out_dir / "story_promises.md"),
        "total_shots": len(shots),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
