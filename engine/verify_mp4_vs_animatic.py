"""Engine v6 (M2/M3) — Final MP4 vs. Approved 12fps Animatic Verifier.

Compares `final.mp4` against `animatic_12fps.mp4` at every animatic sample timestamp
(blurred-L1 perceptual diff at 108x192) AND verifies the audio tracks match in duration
and waveform correlation.

Usage:
    python engine/verify_mp4_vs_animatic.py <final.mp4> <animatic_12fps.mp4> --times 1.0,5.0,10.0
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from canary_gate import compute_blurred_l1  # noqa: E402
from sfx_and_mix import _get_ffmpeg_exe  # noqa: E402


def _extract_frame_png(mp4_path: Path, t_sec: float) -> bytes:
    ff = _get_ffmpeg_exe()
    proc = subprocess.run(
        [
            ff, "-v", "error", "-ss", f"{t_sec:.3f}", "-i", str(mp4_path),
            "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    if not proc.stdout:
        raise RuntimeError(f"Failed extracting frame at {t_sec:.3f}s from {mp4_path}")
    return proc.stdout


def _decode_mono_audio(mp4_path: Path, sr: int = 16000) -> np.ndarray:
    ff = _get_ffmpeg_exe()
    proc = subprocess.run(
        [ff, "-v", "error", "-i", str(mp4_path), "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "pipe:1"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def verify_mp4_vs_animatic(
    final_mp4: Path,
    animatic_mp4: Path,
    sample_times: list[float],
    max_blurred_l1: float = 14.0,
    min_audio_corr: float = 0.88,
    max_dur_diff_s: float = 0.15,
) -> dict[str, Any]:
    if not sample_times:
        return {"pass": False, "violations": [{"code": "MP4_VERIFY_ZERO_SAMPLES", "detail": "0 timestamps"}]}

    violations: list[dict[str, Any]] = []
    frame_diffs: list[dict[str, Any]] = []
    for ts in sample_times:
        f_fin = _extract_frame_png(final_mp4, ts)
        f_ani = _extract_frame_png(animatic_mp4, ts)
        l1 = compute_blurred_l1(f_fin, f_ani)
        frame_diffs.append({"t": round(ts, 3), "blurred_l1": l1})
        if l1 > max_blurred_l1:
            violations.append({
                "code": "MP4_ANIMATIC_FRAME_DRIFT",
                "t": round(ts, 3),
                "detail": f"blurred_l1={l1} > {max_blurred_l1}",
            })

    # Audio match verification
    a_fin = _decode_mono_audio(final_mp4)
    a_ani = _decode_mono_audio(animatic_mp4)
    dur_fin = len(a_fin) / 16000.0
    dur_ani = len(a_ani) / 16000.0
    dur_diff = abs(dur_fin - dur_ani)
    n_min = min(len(a_fin), len(a_ani))
    corr = 0.0
    if n_min > 100:
        x, y = a_fin[:n_min], a_ani[:n_min]
        if float(np.std(x)) > 1e-6 and float(np.std(y)) > 1e-6:
            corr = float(np.corrcoef(x, y)[0, 1])

    if dur_diff > max_dur_diff_s or corr < min_audio_corr:
        violations.append({
            "code": "MP4_ANIMATIC_AUDIO_MISMATCH",
            "detail": f"dur_diff={dur_diff:.3f}s (max {max_dur_diff_s}s), corr={corr:.3f} (min {min_audio_corr})",
        })

    return {
        "pass": len(violations) == 0,
        "frames_checked": len(frame_diffs),
        "max_blurred_l1": max((d["blurred_l1"] for d in frame_diffs), default=0.0),
        "frame_diffs": frame_diffs,
        "audio": {
            "final_dur_s": round(dur_fin, 3),
            "animatic_dur_s": round(dur_ani, 3),
            "dur_diff_s": round(dur_diff, 3),
            "correlation": round(corr, 4),
        },
        "violations": violations,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Verify final MP4 frames & audio match approved animatic.")
    ap.add_argument("final_mp4")
    ap.add_argument("animatic_mp4")
    ap.add_argument("--times", required=True, help="Comma-separated timestamps in seconds")
    ap.add_argument("--max-l1", type=float, default=14.0)
    args = ap.parse_args()
    times = [float(x.strip()) for x in args.times.split(",") if x.strip()]
    res = verify_mp4_vs_animatic(Path(args.final_mp4).resolve(), Path(args.animatic_mp4).resolve(), times, max_blurred_l1=args.max_l1)
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 2)


if __name__ == "__main__":
    main()
