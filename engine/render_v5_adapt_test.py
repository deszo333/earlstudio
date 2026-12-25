"""Render v5 Adaptability & Detail Showcase for Earl Studio."""

import functools
import http.server
import socketserver
import threading
from pathlib import Path
from typing import Any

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


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = _start_server()
    url = f"http://127.0.0.1:{port}/engine/web/v5_showcase.html"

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
        page = browser.new_page(viewport={"width": 960, "height": 960}, device_scale_factor=1)
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        page.goto(url, wait_until="networkidle")

        for fn, out_name in [
            ("showFireSwordHero", "v5_fire_sword_hero.png"),
            ("showFantasyHorrorStreet", "v5_fantasy_horror_street.png"),
            ("showCityGiantScale", "v5_city_giant_scale.png"),
        ]:
            page.evaluate(f"() => window.{fn}()")
            page.screenshot(path=str(OUT_DIR / out_name), type="png")
            print(f"[OK] {out_name}")

        print(f"[DONE] Console errors: {len(errors)}", errors[:3] if errors else "")
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
