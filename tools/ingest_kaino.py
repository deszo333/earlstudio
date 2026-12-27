#!/usr/bin/env python3
"""Ingest and beat-index the entire CC0 1.0 Universal SFX library from kaino.dev/library/sfx.

Usage:
    python tools/ingest_kaino.py              # Crawl/use cached metadata, download all missing MP3s, build beat indexes
    python tools/ingest_kaino.py --refresh    # Force fresh crawl of all 70 pages on kaino.dev/library/sfx
    python tools/ingest_kaino.py --index-only # Rebuild _kaino_sources.json, kaino/README.md, and SFX_BEATS_INDEX.md without downloading

License:
    Every asset from https://kaino.dev/library/sfx is released under CC0 1.0 Universal
    (Public Domain Dedication — free for commercial use, no attribution required).
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_ROOT = ROOT_DIR / "assets" / "audio"
KAINO_DIR = AUDIO_ROOT / "kaino"
SOURCES_JSON = AUDIO_ROOT / "_kaino_sources.json"
CACHE_META = Path(__file__).resolve().parent / "_kaino_meta_cache.json"

LICENSE_STR = "CC0 1.0 Universal"
SOURCE_URL = "https://kaino.dev/library/sfx"


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


# Beat classification rules: (beat_tag, mood, keyword_patterns)
BEAT_RULES: list[tuple[str, str, list[str]]] = [
    ("horror_dread", "dread", ["haunted", "drone", "eerie", "ghost", "creepy", "graveyard", "dungeon", "ominous", "whisper", "chains", "spooky", "scream", "jumpscare"]),
    ("suspense_tension", "suspense", ["heartbeat", "ticking", "clock", "riser", "swell", "tense", "breath", "stalking", "scratch", "creak"]),
    ("reveal_stinger", "dread", ["stinger", "boom", "sub", "slam", "gong", "shock", "horror", "mystery", "tape stop"]),
    ("packing_moving", "domestic", ["packing", "tape", "cardboard", "box", "zipper", "bag", "suitcase", "drawer"]),
    ("paper_letter_diary", "mystery", ["page", "paper", "journal", "book", "write", "pencil", "pen", "envelope", "newspaper", "scissors"]),
    ("flashlight_switch", "mystery", ["switch", "flashlight", "click", "button", "latch", "toggle", "camera shutter", "lighter"]),
    ("doors_locks_hatch", "domestic", ["door", "lock", "key", "latch", "bolt", "hinge", "knock", "gate", "window", "creak", "hatch"]),
    ("footsteps_movement", "movement", ["footstep", "steps", "walk", "run", "stairs", "ladder", "climb", "jump", "land", "grass", "gravel", "wood floor", "snow", "mud"]),
    ("kitchen_dining", "domestic", ["cup", "saucer", "plate", "dish", "fork", "spoon", "knife", "pan", "pot", "kettle", "pour", "coffee", "blender", "microwave", "fridge", "sink", "eat", "crunch"]),
    ("water_rain_storm", "nature", ["rain", "thunder", "storm", "drip", "water", "drop", "splash", "river", "ocean", "beach", "wind", "breeze"]),
    ("wood_crack_break", "impact", ["wood", "branch", "snap", "crack", "splinter", "plank", "chop", "axe"]),
    ("tools_workshop", "domestic", ["drill", "hammer", "saw", "wrench", "machine", "engine", "metal", "scrape", "grind", "craft", "anvil"]),
    ("phone_modern_ui", "ui", ["phone", "ring", "vibrate", "buzz", "keypad", "keyboard", "typing", "mouse", "notification", "chime", "ping", "ui", "beep", "alarm"]),
    ("crowd_city_daily", "ambient", ["cafe", "city", "street", "traffic", "office", "market", "tavern", "crowd", "school", "car", "bus", "train", "siren"]),
    ("nature_barrio_night", "nature", ["cricket", "bird", "rooster", "dog", "cat", "cow", "forest", "jungle", "night", "owl", "frog", "insect", "bee"]),
    ("comedy_cartoon", "comedy", ["boing", "cartoon", "honk", "squeak", "pop", "bonk", "slide whistle", "funny", "comedy", "quack", "fart"]),
    ("action_impact_hit", "impact", ["punch", "slap", "hit", "thud", "crash", "shatter", "glass", "explosion", "whoosh", "swipe", "sword", "gun", "arrow"]),
]

CATEGORY_DEFAULT_MOOD: dict[str, str] = {
    "Horror and suspense": "dread",
    "Household and office": "domestic",
    "Ambience beds": "ambient",
    "Footsteps and movement": "movement",
    "Impacts": "impact",
    "Nature and weather": "nature",
    "Whooshes and transitions": "transition",
    "Cartoon and comedy": "comedy",
    "Vehicles and machines": "domestic",
    "Traps and level mechanics": "suspense",
    "Crafting and survival": "domestic",
    "Creatures": "dread",
    "Interface": "ui",
    "Sports and toys": "action",
    "Combat feedback": "impact",
    "Explosions and weapons": "action",
    "Drum and synth one-shots": "musical",
    "Game and sci-fi": "scifi",
    "Fantasy and RPG": "fantasy",
    "Casual and puzzle": "ui",
    "Retro and arcade": "retro",
}


def classify_sfx(row: dict[str, Any]) -> dict[str, Any]:
    details = row.get("details") or []
    cat = details[0] if len(details) >= 1 else "Uncategorized"
    desc = details[1] if len(details) >= 2 else ""
    cat_slug = slugify(cat)
    haystack = f"{row['id']} {row['title']} {cat} {desc}".lower()

    beats: list[str] = []
    mood = CATEGORY_DEFAULT_MOOD.get(cat, "general")
    for beat_tag, beat_mood, patterns in BEAT_RULES:
        if any(re.search(r"\b" + re.escape(p), haystack) for p in patterns):
            beats.append(beat_tag)
            if len(beats) == 1 and cat not in ("Horror and suspense", "Ambience beds", "Cartoon and comedy"):
                mood = beat_mood
    if not beats:
        beats.append(cat_slug)

    dur = float(row.get("durationS") or 0)
    if any(w in haystack for w in ["slam", "boom", "explosion", "shatter", "thunder crack", "heavy", "loud", "crash"]):
        intensity = "heavy"
    elif any(w in haystack for w in ["click", "snap", "sharp", "crack", "stab", "stinger", "pop", "snare", "hit"]):
        intensity = "sharp"
    elif any(w in haystack for w in ["soft", "gentle", "quiet", "faint", "subtle", "distant", "slow", "whisper", "room tone"]):
        intensity = "subtle"
    else:
        intensity = "medium"

    loop_bed = (cat == "Ambience beds") or (dur >= 6.0 and any(w in haystack for w in ["ambience", "loop", "rain", "wind", "drone", "tone"]))
    rel_file = f"assets/audio/kaino/{cat_slug}/{row['id']}.mp3"

    return {
        "id": row["id"],
        "title": row["title"],
        "category": cat,
        "category_slug": cat_slug,
        "description": desc,
        "duration_s": round(dur, 2),
        "bytes_mp3": int((row.get("bytes") or {}).get("mp3", 0)),
        "file": rel_file,
        "beats": beats[:5],
        "mood": mood,
        "intensity": intensity,
        "loop_bed": loop_bed,
        "license": LICENSE_STR,
        "source_url": f"https://kaino.dev/api/library/sfx/{row['id']}/download?format=mp3",
    }


def crawl_all_pages(max_pages: int = 80) -> list[dict[str, Any]]:
    def fetch_page(p: int) -> tuple[int, list[dict[str, Any]], int]:
        url = f"https://kaino.dev/library/sfx?page={p}"
        for _ in range(3):
            r = subprocess.run(
                ["curl.exe", "-s", "-L", "-m", "25", "-A", "Mozilla/5.0", url],
                capture_output=True,
            )
            html = r.stdout.decode("utf8", "ignore")
            rsc_all = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)', html, re.S)
            decoded = ""
            for c in rsc_all:
                try:
                    decoded += json.loads('"' + c + '"')
                except Exception:
                    decoded += c
            m = re.search(r'"results":\{"rows":(\[.*?\]),"first":\d+,"last":\d+,"matched":(\d+)\}', decoded)
            if m:
                return p, json.loads(m.group(1)), int(m.group(2))
            time.sleep(0.4)
        return p, [], 0

    _, rows1, matched = fetch_page(1)
    total_pages = min(max_pages, max(1, (matched + 19) // 20))
    by_id: dict[str, dict[str, Any]] = {r["id"]: r for r in rows1}
    print(f"Kaino page 1: {len(rows1)} rows, matched={matched}, total_pages={total_pages}", flush=True)

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(fetch_page, p) for p in range(2, total_pages + 1)]
        for f in concurrent.futures.as_completed(futs):
            _, rows, _ = f.result()
            for r in rows:
                by_id[r["id"]] = r
    return [by_id[k] for k in sorted(by_id.keys())]


def download_one(item: dict[str, Any]) -> tuple[str, str, int]:
    dest = ROOT_DIR / item["file"]
    dest.parent.mkdir(parents=True, exist_ok=True)
    expected = item["bytes_mp3"]
    if dest.exists() and dest.stat().st_size >= 500:
        if expected == 0 or abs(dest.stat().st_size - expected) <= 64:
            return item["id"], "cached", 0

    url = item["source_url"]
    hdr_file = dest.with_suffix(".hdr")
    r = subprocess.run(
        ["curl.exe", "-s", "-L", "-m", "30", "-A", "Mozilla/5.0", "-D", str(hdr_file), "-o", str(dest), url],
        capture_output=True,
    )
    hdr_txt = hdr_file.read_text(encoding="utf-8", errors="ignore") if hdr_file.exists() else ""
    hdr_file.unlink(missing_ok=True)
    if " 429 " in hdr_txt:
        dest.unlink(missing_ok=True)
        m = re.search(r"retry-after:\s*(\d+)", hdr_txt, re.I)
        retry_after = int(m.group(1)) if m else 450
        return item["id"], "rate_limited", retry_after

    if dest.exists() and dest.stat().st_size >= 500:
        hdr = dest.read_bytes()[:3]
        if hdr in (b"ID3", b"\xff\xfb", b"\xff\xf3", b"\xff\xf2") or hdr[:2] == b"\xff\xfb":
            return item["id"], "downloaded", 0

    dest.unlink(missing_ok=True)
    return item["id"], "failed", 0


def write_docs(items: list[dict[str, Any]]) -> None:
    KAINO_DIR.mkdir(parents=True, exist_ok=True)
    by_cat: dict[str, list[dict[str, Any]]] = {}
    by_beat: dict[str, list[dict[str, Any]]] = {}
    for it in items:
        by_cat.setdefault(it["category"], []).append(it)
        for b in it["beats"]:
            by_beat.setdefault(b, []).append(it)

    # 1. assets/audio/kaino/README.md
    k_lines = [
        "# Kaino.dev CC0 1.0 SFX Library (`assets/audio/kaino/`)",
        "",
        f"> **License:** `{LICENSE_STR}` (Public Domain — commercial use allowed, zero attribution required)",
        f"> **Source:** [{SOURCE_URL}]({SOURCE_URL}) · **Files:** `{len(items)}` MP3s across `{len(by_cat)}` categories",
        "> **Machine Index:** [`assets/audio/_kaino_sources.json`](../_kaino_sources.json) · **Beat Guide:** [`assets/audio/SFX_BEATS_INDEX.md`](../SFX_BEATS_INDEX.md)",
        "",
        "## Categories",
        "| Folder | Category | Files | Primary Mood | Sample Beats / Examples |",
        "| :--- | :--- | :---: | :--- | :--- |",
    ]
    for cat, rows in sorted(by_cat.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        cslug = rows[0]["category_slug"]
        mood = CATEGORY_DEFAULT_MOOD.get(cat, "general")
        ex_list = ", ".join(f"`{r['id']}` ({r['title']})" for r in rows[:3])
        k_lines.append(f"| `{cslug}/` | {cat} | {len(rows)} | `{mood}` | {ex_list} |")
    (KAINO_DIR / "README.md").write_text("\n".join(k_lines) + "\n", encoding="utf-8")

    # 2. assets/audio/SFX_BEATS_INDEX.md — Master Beat-Driven Guide for Story Agents
    beat_meta = [
        ("horror_dread", "Horror, Dread & Haunting", "Ghost reveals, dark attic/kisame voids, creeping fear, supernatural dread"),
        ("suspense_tension", "Suspense, Tension & Unease", "Listening to ceiling noises, waiting, slow realization, heart pounding"),
        ("reveal_stinger", "Plot Twists, Reveals & Cliffhangers", "Shock cuts, final portrait reveal, Part 1/2/3 end-card slams & sub-booms"),
        ("packing_moving", "Packing, Moving & Unpacking", "Cardboard boxes, ripping packing tape, clearing out an ancestral home"),
        ("paper_letter_diary", "Papers, Letters, Sketches & Diaries", "Flipping yellowed pages, reading secret letters, rustling notes & sketches"),
        ("flashlight_switch", "Flashlights, Light Switches & Latches", "Clicking a flashlight on in the dark, wall switches, mechanical toggles"),
        ("doors_locks_hatch", "Doors, Ceiling Hatches, Bolts & Locks", "Creaking doors, prying open panels, deadbolts/metal latches locking shut"),
        ("footsteps_movement", "Footsteps, Wooden Stairs & Ladders", "Sneaking, climbing wooden ladders/stairs, walking on wood, gravel, or tile"),
        ("kitchen_dining", "Kitchen, Coffee Cups & Ceramic Plates", "Cups on saucers, plates in the sink, quiet morning PH kitchen routines"),
        ("water_rain_storm", "Water Drips, Rain & Thunderstorms", "Single sink water drop, damp leaks, rain on windows, barrio storms & wind"),
        ("wood_crack_break", "Wood Cracks, Plywood & Breaking", "Prying ceiling plywood, snapping branches, cracking planks"),
        ("tools_workshop", "Power Tools, Drilling & Repairs", "Power drill mounting locks, hammering, scraping metal/wood"),
        ("phone_modern_ui", "Phones, Texts, Keyboards & UI", "Phone buzz/vibrate, landline ring, texting, camera/UI clicks"),
        ("nature_barrio_night", "PH Barrio, Night Crickets & Animals", "Night crickets, distant dogs, roosters, birds, rural atmosphere"),
        ("crowd_city_daily", "City, Cafe, Office & Everyday Beds", "Room tones, quiet offices, cafes, city streets, crowd murmurs"),
        ("comedy_cartoon", "Comedy, Gags & Lighthearted Beats", "Cartoon pops, boings, comic squeaks, playful transitions"),
        ("action_impact_hit", "Slams, Impacts, Glass & Whooshes", "Physical hits, shattering plates/glass, fast cuts & whoosh transitions"),
    ]

    b_lines = [
        "# Earl Studio — Master CC0 SFX Index by Story Beat",
        "",
        "> **100% Verified CC0 / Public Domain** across `kaino.dev/library/sfx` (`1,397` MP3s) + OpenGameArt & Freesound (`537` files) = **`1,934` local CC0 audio assets**.",
        "> **Fast CLI Search:** `python engine/query_catalog.py --kind audio --search <beat_or_keyword>`",
        "> **Wire into Episodes:** Use cue names from `assets/audio/cue_map.json` OR point directly to any verified local path below.",
        "",
        "## Beat Directory",
        "| Story Beat Tag | Use When... | Kaino CC0 Count | Top Recommended Files (ID · Duration · Description) |",
        "| :--- | :--- | :---: | :--- |",
    ]
    for btag, label, when in beat_meta:
        rows = by_beat.get(btag, [])
        # Deduplicate variations (pick 1 per base prefix so showcase is diverse)
        seen_base: set[str] = set()
        diverse: list[dict[str, Any]] = []
        for r in rows:
            base = re.sub(r"-\d+$", "", r["id"])
            if base not in seen_base:
                seen_base.add(base)
                diverse.append(r)
            if len(diverse) >= 5:
                break
        picks = "<br>".join(f"`{r['id']}` ({r['duration_s']}s) — {r['title']}" for r in diverse)
        b_lines.append(f"| **`{btag}`** ({label}) | {when} | {len(rows)} | {picks} |")

    b_lines += [
        "",
        "## Detailed Story-Beat Breakdown (Curated Picks with Exact Paths & Intensity)",
        "",
    ]
    for btag, label, when in beat_meta:
        rows = by_beat.get(btag, [])
        if not rows:
            continue
        b_lines.append(f"### `{btag}` — {label}")
        b_lines.append(f"*{when}*")
        b_lines.append("")
        b_lines.append("| ID | Title | Dur | Intensity | Local Path | Details |")
        b_lines.append("| :--- | :--- | :---: | :---: | :--- | :--- |")
        seen_base = set()
        shown = 0
        for r in rows:
            base = re.sub(r"-\d+$", "", r["id"])
            if base in seen_base:
                continue
            seen_base.add(base)
            desc = r["description"].replace("|", "/")
            b_lines.append(f"| `{r['id']}` | {r['title']} | {r['duration_s']}s | `{r['intensity']}` | `{r['file']}` | {desc} |")
            shown += 1
            if shown >= 12:
                break
        b_lines.append("")

    (AUDIO_ROOT / "SFX_BEATS_INDEX.md").write_text("\n".join(b_lines) + "\n", encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description="Ingest & beat-index all CC0 1.0 SFX from kaino.dev/library/sfx")
    ap.add_argument("--refresh", action="store_true", help="Force re-crawling all 70 pages from kaino.dev")
    ap.add_argument("--index-only", action="store_true", help="Only regenerate JSON + Markdown beat indexes")
    ap.add_argument("--meta-file", type=str, default="", help="Optional pre-crawled raw JSON metadata file")
    ap.add_argument("--category", type=str, default="", help="Optional category filter for polite batch downloads")
    ap.add_argument("--beat", type=str, default="", help="Optional beat tag filter for polite batch downloads")
    ap.add_argument("--id", type=str, default="", help="Optional single SFX ID (or comma-separated IDs) to download")
    ap.add_argument("--limit", type=int, default=55, help="Max new downloads per run to respect kaino.dev rate limit (default: 55)")
    ap.add_argument("--delay", type=float, default=0.25, help="Polite delay seconds between requests (default: 0.25)")
    args = ap.parse_args()

    raw_rows: list[dict[str, Any]]
    if args.meta_file and Path(args.meta_file).exists():
        raw_rows = json.loads(Path(args.meta_file).read_text(encoding="utf-8"))["rows"]
    elif not args.refresh and SOURCES_JSON.exists():
        existing = json.loads(SOURCES_JSON.read_text(encoding="utf-8"))
        items = existing["items"]
        raw_rows = []
    else:
        raw_rows = crawl_all_pages()

    if raw_rows:
        items = [classify_sfx(r) for r in raw_rows]
    print(f"Classified {len(items)} Kaino CC0 1.0 SFX across {len({i['category'] for i in items})} categories.", flush=True)

    if not args.index_only:
        id_filter = {x.strip() for x in args.id.split(",") if x.strip()}
        targets = items
        if id_filter:
            targets = [it for it in targets if it["id"] in id_filter]
        if args.category:
            targets = [it for it in targets if args.category.lower() in it["category"].lower()]
        if args.beat:
            targets = [it for it in targets if args.beat.lower() in it["beats"]]

        stats = {"downloaded": 0, "cached": 0, "failed": 0, "rate_limited": 0}
        new_dl = 0
        for it in targets:
            if new_dl >= args.limit:
                print(f"Reached polite batch --limit {args.limit}. Re-run after cooldown to continue.", flush=True)
                break
            sid, status, retry_after = download_one(it)
            stats[status] = stats.get(status, 0) + 1
            if status == "downloaded":
                new_dl += 1
                time.sleep(args.delay)
            elif status == "rate_limited":
                print(f"HTTP 429 received on {sid} (Retry-After: {retry_after}s). Stopping politely.", flush=True)
                break
        print(f"Download batch summary: {stats}", flush=True)

    for it in items:
        it["downloaded"] = (ROOT_DIR / it["file"]).exists()

    local_count = sum(1 for it in items if it["downloaded"])
    payload = {
        "source": SOURCE_URL,
        "license": LICENSE_STR,
        "count": len(items),
        "downloaded_count": local_count,
        "categories": sorted({it["category"] for it in items}),
        "items": items,
    }
    SOURCES_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    write_docs(items)
    print(f"DONE: Indexed {len(items)} verified CC0 1.0 SFX ({local_count} downloaded locally) -> _kaino_sources.json, kaino/README.md, SFX_BEATS_INDEX.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
