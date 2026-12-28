"""Engine v6 (M1) — Per-Preset Luma Canary Gate & Blurred-L1 Parity Evaluator.

Pure numpy/PIL evaluation module shared by `engine/build_episode.py` and `tests/test_m1_gates.py`.
Zero-trust reporting: 0 frames checked or any skipped shot is an automatic FAIL.
"""

from __future__ import annotations

from io import BytesIO
from typing import Any

import numpy as np
from PIL import Image, ImageFilter

PRESET_ENVELOPES: dict[str, dict[str, float]] = {
    "daylight": {
        "min_mean": 45.0,
        "max_mean": 225.0,
        "max_white_pct": 15.0,
        "max_black_pct": 28.0,
        "min_std": 3.0,
    },
    "dusk_noir": {
        "min_mean": 15.0,
        "max_mean": 145.0,
        "max_white_pct": 8.0,
        "max_black_pct": 65.0,
        "min_std": 3.0,
    },
    "dark_horror": {
        "min_mean": 4.0,
        "max_mean": 95.0,
        "max_white_pct": 5.0,
        "max_black_pct": 88.0,
        "min_std": 2.5,
    },
}

_PRESET_TO_BUCKET = {
    "sunny_morning": "daylight",
    "golden_afternoon": "daylight",
    "dusk_amber_indigo": "dusk_noir",
    "warm_interior": "dusk_noir",
    "dark_attic": "dark_horror",
    "moonlit_night": "dark_horror",
}


def resolve_envelope_bucket(shot: dict[str, Any]) -> str:
    if shot.get("darkRoom"):
        return "dark_horror"
    lp = str(shot.get("lightingPreset") or "").strip().lower()
    if lp in _PRESET_TO_BUCKET:
        return _PRESET_TO_BUCKET[lp]
    if lp in PRESET_ENVELOPES:
        return lp
    return "dusk_noir"


def decode_rgb_array(img_or_bytes: np.ndarray | bytes | Image.Image) -> np.ndarray:
    if isinstance(img_or_bytes, np.ndarray):
        return img_or_bytes.astype(np.float32)
    if isinstance(img_or_bytes, bytes):
        im = Image.open(BytesIO(img_or_bytes)).convert("RGB")
    else:
        im = img_or_bytes.convert("RGB")
    return np.asarray(im, dtype=np.float32)


def compute_blurred_l1(
    cand_rgb: np.ndarray | bytes | Image.Image,
    ref_rgb: np.ndarray | bytes | Image.Image,
    size: tuple[int, int] = (108, 192),
) -> float:
    """Perceptual/blurred-L1 delta (0..255 scale) tolerant of minor SwiftShader-vs-GPU AA edge diffs."""
    def _prep(x: np.ndarray | bytes | Image.Image) -> np.ndarray:
        if isinstance(x, bytes):
            im = Image.open(BytesIO(x)).convert("RGB")
        elif isinstance(x, np.ndarray):
            im = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8), mode="RGB")
        else:
            im = x.convert("RGB")
        im = im.resize(size, Image.Resampling.BILINEAR).filter(ImageFilter.BoxBlur(1.2))
        return np.asarray(im, dtype=np.float32)

    a = _prep(cand_rgb)
    b = _prep(ref_rgb)
    return round(float(np.mean(np.abs(a - b))), 3)


def evaluate_canary_frame(
    img: np.ndarray | bytes | Image.Image,
    shot: dict[str, Any],
    sample_u: float = 0.5,
    ref_img: np.ndarray | bytes | Image.Image | None = None,
    max_blurred_l1: float = 12.0,
) -> dict[str, Any]:
    arr = decode_rgb_array(img)
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]

    mean_l = round(float(luma.mean()), 2)
    std_l = round(float(luma.std()), 2)
    pct_white = round(float((luma > 250.0).mean() * 100.0), 2)
    pct_black = round(float((luma < 8.0).mean() * 100.0), 2)

    bucket = resolve_envelope_bucket(shot)
    env = dict(PRESET_ENVELOPES[bucket])
    # Allow explicit shot-level expectedLuma [min, max] override
    if isinstance(shot.get("expectedLuma"), (list, tuple)) and len(shot["expectedLuma"]) == 2:
        env["min_mean"] = float(shot["expectedLuma"][0])
        env["max_mean"] = float(shot["expectedLuma"][1])

    cut_at = shot.get("cutToBlackAtU")
    is_cut_black = (cut_at is not None and float(sample_u) >= float(cut_at))
    allow_flash = bool(shot.get("allowFlash", False))

    violations: list[dict[str, Any]] = []
    if not is_cut_black:
        if not allow_flash and (pct_white > env["max_white_pct"] or mean_l > env["max_mean"]):
            violations.append({
                "code": "CANARY_WHITEOUT",
                "shot_id": shot.get("id", "?"),
                "detail": f"mean={mean_l} (max {env['max_mean']}), white>250={pct_white}% (max {env['max_white_pct']}%)",
            })
        if mean_l < env["min_mean"] or pct_black > env["max_black_pct"]:
            violations.append({
                "code": "CANARY_BLACKOUT",
                "shot_id": shot.get("id", "?"),
                "detail": f"bucket={bucket} mean={mean_l} (min {env['min_mean']}), black<8={pct_black}% (max {env['max_black_pct']}%)",
            })
        if std_l < env["min_std"]:
            violations.append({
                "code": "CANARY_FLAT_FRAME",
                "shot_id": shot.get("id", "?"),
                "detail": f"std={std_l} < {env['min_std']} (possible NaN/blank/context-lost frame)",
            })

    parity_l1: float | None = None
    if ref_img is not None:
        parity_l1 = compute_blurred_l1(arr, ref_img)
        if parity_l1 > max_blurred_l1:
            violations.append({
                "code": "CANARY_PARITY_DIVERGENCE",
                "shot_id": shot.get("id", "?"),
                "detail": f"blurred_L1={parity_l1} > {max_blurred_l1}",
            })

    return {
        "shot_id": shot.get("id", "?"),
        "sample_u": round(float(sample_u), 3),
        "bucket": bucket,
        "is_cut_black": is_cut_black,
        "stats": {
            "mean": mean_l,
            "std": std_l,
            "pct_white_gt250": pct_white,
            "pct_black_lt8": pct_black,
            "blurred_l1_vs_ref": parity_l1,
        },
        "pass": len(violations) == 0,
        "violations": violations,
    }


def evaluate_canary_suite(
    frame_results: list[dict[str, Any]],
    expected_shot_count: int | None = None,
) -> dict[str, Any]:
    violations: list[dict[str, Any]] = []
    if not frame_results:
        violations.append({"code": "CANARY_ZERO_SHOTS", "detail": "0 canary frames evaluated"})
    if expected_shot_count is not None and expected_shot_count > 0:
        unique_shots = {r.get("shot_id") for r in frame_results}
        if len(unique_shots) < expected_shot_count:
            violations.append({
                "code": "CANARY_INCOMPLETE",
                "detail": f"checked {len(unique_shots)}/{expected_shot_count} shots",
            })
    for r in frame_results:
        violations.extend(r.get("violations", []))

    return {
        "pass": len(violations) == 0,
        "frames_checked": len(frame_results),
        "unique_shots_checked": len({r.get("shot_id") for r in frame_results}),
        "violation_count": len(violations),
        "violations": violations,
        "frames": frame_results,
    }
