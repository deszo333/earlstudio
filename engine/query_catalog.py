#!/usr/bin/env python3
"""
Earl Studio (2.5D Mode) — Fast Context-Saving Resource Catalog Query CLI (Engine v4)

Lets agents query themes, props, characters, hairstyles, outfits, poses, hand shapes,
staging recipes, and CC0 audio cues without reading giant source files.

Examples:
  python engine/query_catalog.py --kind prop --search window
  python engine/query_catalog.py --kind character --tag elder
  python engine/query_catalog.py --kind recipe --tag horror
  python engine/query_catalog.py --kind audio --search door
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_JSON = ROOT / "modes" / "2.5d" / "assets" / "catalog.json"


def query_catalog(kind: str = "all", search: str = "", tag: str = "") -> list[dict]:
    if not CATALOG_JSON.exists():
        raise FileNotFoundError(f"Missing {CATALOG_JSON}. Run `python engine/generate_catalog.py` first.")
    cat = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))
    s = search.lower().strip()
    tg = tag.lower().strip()
    hits: list[dict] = []

    def match(text: str, tags: list[str] | None = None) -> bool:
        if s and s not in text.lower():
            return False
        if tg:
            tag_pool = [t.lower() for t in (tags or [])]
            if not any(tg in t for t in tag_pool) and tg not in text.lower():
                return False
        return True

    if kind in ("all", "theme"):
        for tid, t in cat.get("themes", {}).items():
            blob = f"{tid} {t.get('label','')} {t.get('lighting_default','')} {t.get('exports','')}"
            if match(blob, t.get("tags")):
                hits.append({"kind": "theme", "id": tid, "label": t["label"], "usage": t["usage_md"]})

    if kind in ("all", "prop"):
        for ex in cat.get("core_modules", {}).get("props_25d_kit.js", {}).get("exports", []):
            blob = f"{ex['name']} {ex.get('doc','')} {ex.get('params','')}"
            if match(blob):
                hits.append({"kind": "prop", "id": ex["name"], "params": ex.get("params", ""), "doc": ex.get("doc", "")})

    if kind in ("all", "character"):
        for pid, p in cat.get("characters", {}).get("presets", {}).items():
            blob = f"{pid} {p['label']} {p['gender']} {p['ageGroup']} {p['hairStyle']} {p['outfit']}"
            if match(blob, p.get("tags")):
                hits.append({"kind": "character", "id": pid, "label": p["label"], "hair": p["hairStyle"], "outfit": p["outfit"]})

    if kind in ("all", "recipe"):
        for rid, r in cat.get("staging_recipes", {}).get("recipes", {}).items():
            blob = f"{rid} {r['label']} {r['theme']} {r['lighting']} {r['proven_in']}"
            if match(blob, r.get("tags")):
                hits.append({"kind": "recipe", "id": rid, "label": r["label"], "theme": r["theme"], "lighting": r["lighting"]})

    if kind in ("all", "hair"):
        for hid, h in cat.get("characters", {}).get("hair_catalog", {}).items():
            blob = f"{hid} {h['gender']} {h['desc']}"
            if match(blob, [h["gender"]]):
                hits.append({"kind": "hair", "id": hid, "gender": h["gender"], "desc": h["desc"]})

    if kind in ("all", "outfit"):
        for o in cat.get("characters", {}).get("outfits", []):
            if match(o):
                hits.append({"kind": "outfit", "id": o})

    if kind in ("all", "pose"):
        for p in cat.get("characters", {}).get("poses", []):
            if match(p):
                hits.append({"kind": "pose", "id": p})

    if kind in ("all", "audio"):
        for sec, cues in cat.get("audio_cc0", {}).items():
            for cid in cues:
                if match(f"{sec} {cid}", [sec]):
                    hits.append({"kind": f"audio.{sec}", "id": cid, "status": "wired_cue_map"})
        # Also search Kaino.dev beat-indexed CC0 catalog (1,397 sounds)
        kaino_path = ROOT / "assets" / "audio" / "_kaino_sources.json"
        if kaino_path.exists() and (s or tg or kind == "audio"):
            try:
                kd = json.loads(kaino_path.read_text(encoding="utf-8"))
                k_added = 0
                for it in kd.get("items", []):
                    blob = f"{it['id']} {it['title']} {it['category']} {it['description']} {' '.join(it.get('beats', []))} {it.get('mood', '')}"
                    if match(blob, it.get("beats", []) + [it.get("mood", ""), it.get("category_slug", "")]):
                        hits.append({
                            "kind": "audio.kaino",
                            "id": it["id"],
                            "title": it["title"],
                            "dur": f"{it['duration_s']}s",
                            "beats": ",".join(it.get("beats", [])),
                            "status": "local" if it.get("downloaded") else "kaino_fetch",
                            "file": it["file"],
                        })
                        k_added += 1
                        if k_added >= 25 and not s and not tg:
                            break
            except Exception:
                pass

    return hits


def main() -> int:
    parser = argparse.ArgumentParser(description="Query Earl Studio 2.5D Resource Catalog")
    parser.add_argument("--kind", default="all", choices=["all", "theme", "prop", "character", "recipe", "hair", "outfit", "pose", "audio"])
    parser.add_argument("--search", default="", help="Substring search across IDs, labels, docs")
    parser.add_argument("--tag", default="", help="Tag filter (e.g. horror, elder, male, barrio)")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args()

    hits = query_catalog(args.kind, args.search, args.tag)
    if args.json:
        print(json.dumps(hits, indent=2))
    else:
        print(f"Found {len(hits)} match(es):")
        for h in hits:
            extra = " | ".join(f"{k}={v}" for k, v in h.items() if k not in ("kind", "id") and v)
            print(f"  [{h['kind']}] {h['id']}" + (f" — {extra}" if extra else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
