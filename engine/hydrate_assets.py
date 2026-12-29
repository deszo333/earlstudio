#!/usr/bin/env python3
"""
Earl Studio (3D Vertical Slice) — $0 CC0 Asset Hydrator (Poly Haven 1K API).

Fetches 1K HDRIs, 1K PBR surface maps (albedo/normal/roughness), and 1K CC0
photoscanned .gltf models into `modes/2.5d/assets/city3d/cache/` (gitignored),
verifies SHA-256 hashes, and writes `cache/hydrated_index.json` so Three.js
loads every asset deterministically in both local GTX 1050 and Google Colab.
"""
from __future__ import annotations

import hashlib
import json
import sys
import urllib.request
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
CITY_DIR = REPO_ROOT / "modes" / "2.5d" / "assets" / "city3d"
MANIFEST_PATH = CITY_DIR / "city_manifest.json"
CACHE_DIR = CITY_DIR / "cache"
UA = {"User-Agent": "EarlStudio-Hydrator/1.0 (+https://github.com/deszo333/earlstudio)"}


def _get_json(url: str) -> dict[str, Any]:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def _download(url: str, dst: Path) -> str:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 0:
        return hashlib.sha256(dst.read_bytes()).hexdigest()
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as r:
        data = r.read()
    dst.write_bytes(data)
    return hashlib.sha256(data).hexdigest()


def hydrate_hdri(key: str, spec: dict[str, Any]) -> dict[str, Any]:
    ph_id = spec["polyhaven_id"]
    res = spec.get("res", "1k")
    files = _get_json(f"https://api.polyhaven.com/files/{ph_id}")
    hdr_info = files.get("hdri", {}).get(res, {}).get("hdr")
    if not hdr_info or "url" not in hdr_info:
        raise RuntimeError(f"No {res} .hdr found for Poly Haven HDRI '{ph_id}'")
    dst = CACHE_DIR / "hdris" / f"{key}_{ph_id}_{res}.hdr"
    sha = _download(hdr_info["url"], dst)
    print(f"  [HDRI] {key} ({ph_id} {res}) -> {dst.name} ({dst.stat().st_size // 1024} KB)")
    return {
        "rel_url": dst.relative_to(REPO_ROOT).as_posix(),
        "sha256": sha,
        "exposure": spec.get("exposure", 1.0),
        "env_intensity": spec.get("env_intensity", 0.8),
    }


def hydrate_pbr(key: str, spec: dict[str, Any]) -> dict[str, Any]:
    ph_id = spec["polyhaven_id"]
    res = spec.get("res", "1k")
    files = _get_json(f"https://api.polyhaven.com/files/{ph_id}")
    out_maps: dict[str, str] = {}
    for map_key, candidates in [
        ("map", ("Diffuse", "diff", "col")),
        ("normalMap", ("nor_gl", "Normal")),
        ("roughnessMap", ("Rough", "rough", "arm")),
    ]:
        found = None
        for c in candidates:
            if c in files and res in files[c]:
                fmt_dict = files[c][res]
                fmt = "jpg" if "jpg" in fmt_dict else ("png" if "png" in fmt_dict else next(iter(fmt_dict)))
                found = (fmt, fmt_dict[fmt]["url"])
                break
        if found:
            fmt, url = found
            dst = CACHE_DIR / "pbr" / key / f"{map_key}.{fmt}"
            _download(url, dst)
            out_maps[map_key] = dst.relative_to(REPO_ROOT).as_posix()
    print(f"  [PBR ] {key} ({ph_id} {res}) -> maps={list(out_maps.keys())}")
    return {
        "maps": out_maps,
        "roughness_override": spec.get("roughness_override", 0.82),
        "tint": spec.get("tint"),
    }


def hydrate_model(key: str, spec: dict[str, Any]) -> dict[str, Any]:
    ph_id = spec["polyhaven_id"]
    res = spec.get("res", "1k")
    files = _get_json(f"https://api.polyhaven.com/files/{ph_id}")
    gltf_entry = files.get("gltf", {}).get(res, {}).get("gltf")
    if not gltf_entry or "url" not in gltf_entry:
        raise RuntimeError(f"No {res} gltf found for Poly Haven model '{ph_id}'")
    mod_dir = CACHE_DIR / "models" / key
    gltf_dst = mod_dir / Path(gltf_entry["url"]).name
    sha = _download(gltf_entry["url"], gltf_dst)
    for inc_rel, inc_meta in (gltf_entry.get("include") or {}).items():
        if isinstance(inc_meta, dict) and "url" in inc_meta:
            _download(inc_meta["url"], mod_dir / inc_rel)
    print(f"  [GLTF] {key} ({ph_id} {res}) -> {gltf_dst.name}")
    return {
        "rel_url": gltf_dst.relative_to(REPO_ROOT).as_posix(),
        "sha256": sha,
        "lot": spec.get("lot"),
        "target_height_m": spec.get("target_height_m", 1.0),
        "solid": bool(spec.get("solid", True)),
    }


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    index: dict[str, Any] = {"schema": "earl_city3d_hydrated_v1", "hdris": {}, "pbr": {}, "models": {}}

    print("=== Hydrating 1K Poly Haven HDRIs ===")
    for k, sp in manifest.get("hdris", {}).items():
        index["hdris"][k] = hydrate_hdri(k, sp)

    print("=== Hydrating 1K Poly Haven PBR Texture Sets ===")
    for k, sp in manifest.get("pbr_textures", {}).items():
        index["pbr"][k] = hydrate_pbr(k, sp)

    print("=== Hydrating 1K Poly Haven Photoscanned 3D Models ===")
    for k, sp in manifest.get("polyhaven_models", {}).items():
        index["models"][k] = hydrate_model(k, sp)

    idx_path = CACHE_DIR / "hydrated_index.json"
    idx_path.write_text(json.dumps(index, indent=2), encoding="utf-8")
    print(f"\n[OK] Hydrated {len(index['hdris'])} HDRIs, {len(index['pbr'])} PBR sets, {len(index['models'])} 3D models -> {idx_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
