"""Engine v6 (M2) — Asset-First Hero Art Normalization & Human Approval Pipeline.

Enforces the Stage-Manager Principle:
  - Coding agents NEVER freehand-code organic/horror artwork inline during episode builds.
  - Every organic/horror hero PNG passes through deterministic normalization:
      1. Resolution & cropped-edge / white-fringe auto-rejection check
      2. Morphological edge-defringe + alpha auto-trim
      3. Matte color-envelope normalization (prevents neon/glossy clash with E3 lighting)
      4. Metadata export (`<asset_id>.meta.json`) with `approvedByHuman: false` by default
  - Generated art counts as approved ONLY after the human explicitly approves it (`--approve-human`).

Usage:
    python engine/prep_hero_asset.py <input.png> --id <asset_id> --out-dir modes/2.5d/assets/hero_cards
    python engine/prep_hero_asset.py --approve-human modes/2.5d/assets/hero_cards/<asset_id>.meta.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image


def validate_hero_asset_meta(meta: dict[str, Any]) -> dict[str, Any]:
    """Hard gate: episode builds may ONLY reference human-approved, normalized hero assets."""
    violations: list[dict[str, Any]] = []
    if not meta.get("approvedByHuman", False):
        violations.append({
            "code": "UNAPPROVED_HERO_ASSET",
            "detail": f"asset '{meta.get('id', '?')}' has approvedByHuman=False (must be explicitly picked by human)",
        })
    if meta.get("width", 0) < 256 or meta.get("height", 0) < 256:
        violations.append({
            "code": "HERO_ASSET_LOW_RES",
            "detail": f"resolution {meta.get('width')}x{meta.get('height')} < 256px",
        })
    if meta.get("croppedEdgeWarning"):
        violations.append({
            "code": "HERO_ASSET_CROPPED_EDGE",
            "detail": f"opaque pixels touch canvas edge ({meta.get('croppedEdgeWarning')})",
        })
    return {"pass": len(violations) == 0, "violations": violations}


def normalize_hero_png(
    in_path: Path,
    out_dir: Path,
    asset_id: str,
    source_note: str = "generated_candidate",
    license_note: str = "studio_owned",
    pad_px: int = 8,
) -> dict[str, Any]:
    im = Image.open(in_path).convert("RGBA")
    arr = np.asarray(im, dtype=np.float32)
    h, w, _ = arr.shape
    alpha = arr[:, :, 3]
    opaque = alpha >= 115.0  # matches Three.js alphaTest 0.45

    if int(opaque.sum()) == 0:
        raise ValueError(f"Asset {in_path} has 0 opaque pixels (alpha >= 0.45)")

    # Check if opaque artwork is clipped against original image borders before trimming
    touches_edges = []
    if opaque[0, :].mean() > 0.15:
        touches_edges.append("top")
    if opaque[-1, :].mean() > 0.15:
        touches_edges.append("bottom")
    if opaque[:, 0].mean() > 0.15:
        touches_edges.append("left")
    if opaque[:, -1].mean() > 0.15:
        touches_edges.append("right")

    # Defringe semi-transparent edge halos (darken bright white fringes on alpha in [10..210])
    semi = (alpha > 10.0) & (alpha < 210.0)
    bright_fringe = semi & (arr[:, :, 0] > 220) & (arr[:, :, 1] > 220) & (arr[:, :, 2] > 220)
    arr[bright_fringe, 3] = 0.0

    # Gentle studio matte desaturation (12%) so generated cards sit naturally under E3 PBR lights
    rgb = arr[:, :, :3]
    luma = (0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2])[:, :, None]
    arr[:, :, :3] = np.clip(rgb * 0.88 + luma * 0.12, 0.0, 255.0)

    # Auto-trim transparent margins with clean pad_px border
    opaque2 = arr[:, :, 3] >= 115.0
    ys = np.where(opaque2.any(axis=1))[0]
    xs = np.where(opaque2.any(axis=0))[0]
    y0, y1 = int(ys[0]), int(ys[-1]) + 1
    x0, x1 = int(xs[0]), int(xs[-1]) + 1
    cropped = arr[y0:y1, x0:x1, :]
    padded = np.zeros((cropped.shape[0] + pad_px * 2, cropped.shape[1] + pad_px * 2, 4), dtype=np.uint8)
    padded[pad_px : pad_px + cropped.shape[0], pad_px : pad_px + cropped.shape[1], :] = np.clip(cropped, 0, 255).astype(np.uint8)

    out_dir.mkdir(parents=True, exist_ok=True)
    out_png = out_dir / f"{asset_id}.png"
    Image.fromarray(padded, mode="RGBA").save(out_png)
    sha256 = hashlib.sha256(out_png.read_bytes()).hexdigest()

    meta = {
        "id": asset_id,
        "file": str(out_png.name),
        "sha256": sha256,
        "width": int(padded.shape[1]),
        "height": int(padded.shape[0]),
        "aspect": round(float(padded.shape[1]) / max(1, int(padded.shape[0])), 4),
        "alphaTest": 0.45,
        "material": "MeshStandardMaterial",
        "roughness": 0.88,
        "metalness": 0.0,
        "cardThicknessM": 0.012,
        "croppedEdgeWarning": ",".join(touches_edges) if touches_edges else None,
        "source": source_note,
        "license": license_note,
        "approvedByHuman": False,
    }
    meta_p = out_dir / f"{asset_id}.meta.json"
    meta_p.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    return meta


def main() -> None:
    ap = argparse.ArgumentParser(description="Engine v6 (M2) Hero PNG Normalization & Human Approval Gate.")
    ap.add_argument("input_path", nargs="?", default=None, help="Input PNG to normalize")
    ap.add_argument("--id", dest="asset_id", default="", help="Asset ID")
    ap.add_argument("--out-dir", default="modes/2.5d/assets/hero_cards")
    ap.add_argument("--approve-human", default="", help="Path to <asset_id>.meta.json to mark approvedByHuman=true")
    args = ap.parse_args()

    if args.approve_human:
        mp = Path(args.approve_human).resolve()
        meta = json.loads(mp.read_text(encoding="utf-8"))
        meta["approvedByHuman"] = True
        mp.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
        print(f"[HERO ASSET] Human-approved -> {mp}")
        return

    if not args.input_path or not args.asset_id:
        ap.error("Provide input_path and --id <asset_id>, or --approve-human <meta.json>")

    meta = normalize_hero_png(Path(args.input_path).resolve(), Path(args.out_dir).resolve(), args.asset_id)
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
