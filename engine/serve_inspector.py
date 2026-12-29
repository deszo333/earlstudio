"""Launch Earl Studio's local Interactive Free-Walk 3D & Director Deck Inspector.

Usage:
    python engine/serve_inspector.py modes/2.5d/stories/ep05-sir-noel [--port 8766] [--no-browser]
"""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import sys
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent


def main() -> int:
    ap = argparse.ArgumentParser(description="Serve Earl Studio Interactive 3D Inspector")
    ap.add_argument("episode_dir", nargs="?", default="modes/2.5d/stories/ep05-sir-noel")
    ap.add_argument("--port", type=int, default=8766)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()

    ep_dir = (ROOT_DIR / args.episode_dir).resolve()
    ep_json = ep_dir / "episode.json"
    if not ep_json.exists():
        print(f"ERROR: Missing {ep_json}", file=sys.stderr)
        return 1

    ep = json.loads(ep_json.read_text(encoding="utf-8"))
    scene_mod = Path(ep.get("scene_js") or "ep05_sir_noel_scene.js").stem
    ep_slug = ep_dir.name
    url = f"http://127.0.0.1:{args.port}/modes/2.5d/engine/web/inspector_25d.html?scene={scene_mod}&ep={ep_slug}"

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT_DIR))
    srv = http.server.ThreadingHTTPServer(("0.0.0.0", args.port), handler)
    print(f"=== EARL STUDIO INTERACTIVE 3D INSPECTOR ===\nURL: {url}\nControls: WASD Move | Drag Look | [E] Open/Close Door | Press Ctrl+C to stop")
    if not args.no_browser:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
