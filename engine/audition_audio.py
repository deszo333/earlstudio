"""Engine v6 (M1) — 3x15s Blind Hook Audio Audition Generator.

Generates 3 blind 15-second mixes of an episode's opening (or specified window) through
the exact final mastering chain (VO ducking + linear EBU R128 loudnorm at -14 LUFS):
  - audition_A.mp3 : Approved palette Bed #1 (genre-matched, low-simmer) + room tone + VO
  - audition_B.mp3 : Approved palette Bed #2 (genre-matched, alternate texture) + room tone + VO
  - audition_C.mp3 : Ambience-ONLY (zero music bed — pure grounded room tone + VO)

Writes `audition_key.json` beside the MP3s so the creator can listen blind in ~45 seconds
and lock the winning track before spending any video render time.

Usage:
    python3 engine/audition_audio.py modes/2.5d/stories/ep04-return-to-sender/pt1 \
        --genre psychological_horror --window 0,15 --out-dir <optional>
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

from sfx_and_mix import (  # noqa: E402
    SAMPLE_RATE,
    _fade_edges,
    _get_ffmpeg_exe,
    _load_audio_clip,
    _master_loudnorm,
    _soft_limit,
)


def _load_vo_window(ep_dir: Path, start_s: float, dur_s: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    vo_candidates = [
        ep_dir / "out" / "audio" / "voiceover.wav",
        ep_dir / "voice" / "voiceover.wav",
        ep_dir / "voice" / "voiceover.mp3",
        ep_dir / "voice" / "voiceover.ogg",
        ep_dir / "voice" / "voiceover.flac",
    ]
    vo_path = next((p for p in vo_candidates if p.exists()), None)
    if vo_path is None:
        raise FileNotFoundError(f"No voiceover audio found in {ep_dir}/voice or {ep_dir}/out/audio")

    # Apply voice_lead_s if using raw voice/ file and timings.json specifies a lead
    lead_s = 0.0
    if vo_path.parent.name == "voice":
        tm_p = ep_dir / "voice" / "timings.json"
        if tm_p.exists():
            lead_s = float(json.loads(tm_p.read_text(encoding="utf-8")).get("voice_lead_s", 0.0))

    raw = _load_audio_clip(vo_path, sr=sr, target_dur=None, loop=False, trim_silence=False, fade_in_s=0.0, fade_out_s=0.0)
    if lead_s > 0.0:
        pad = np.zeros((int(round(lead_s * sr)), 2), dtype=np.float32)
        raw = np.concatenate([pad, raw], axis=0)

    i0 = max(0, int(round(start_s * sr)))
    want_n = max(sr, int(round(dur_s * sr)))
    seg = raw[i0 : i0 + want_n]
    if seg.shape[0] < want_n:
        seg = np.concatenate([seg, np.zeros((want_n - seg.shape[0], 2), dtype=np.float32)], axis=0)
    # Normalize VO cleanly to speech reference RMS ~0.16
    rms = float(np.sqrt(np.mean(seg ** 2)))
    if rms > 1e-5:
        seg = seg * min(3.0, max(0.25, 0.16 / rms))
    return seg.astype(np.float32)


def _vo_activity_env(vo_stereo: np.ndarray, sr: int = SAMPLE_RATE) -> np.ndarray:
    mono_abs = np.abs(np.mean(vo_stereo, axis=1))
    win = max(1, int(0.08 * sr))
    env = np.convolve(mono_abs, np.ones(win, dtype=np.float32) / win, mode="same")
    act = np.clip((env - 0.012) / 0.045, 0.0, 1.0)
    smooth_w = max(1, int(0.18 * sr))
    return np.convolve(act, np.ones(smooth_w, dtype=np.float32) / smooth_w, mode="same").astype(np.float32)


def generate_auditions(
    ep_dir: Path,
    genre: str = "psychological_horror",
    start_s: float = 0.0,
    dur_s: float = 15.0,
    out_dir: Path | None = None,
    track_ids: list[str] | None = None,
    ambience_id: str | None = None,
) -> dict[str, Any]:
    pal_p = ROOT_DIR / "assets" / "audio" / "approved_palette.json"
    palette = json.loads(pal_p.read_text(encoding="utf-8"))
    tracks = [t for t in palette.get("tracks", []) if genre in t.get("allowedGenres", [])]
    ambs = [a for a in palette.get("ambience", []) if genre in a.get("allowedGenres", [])]
    if len(tracks) < 2:
        raise ValueError(f"Need >= 2 approved palette tracks for genre='{genre}', found {len(tracks)}")
    if not ambs:
        raise ValueError(f"Need >= 1 approved ambience bed for genre='{genre}'")

    if track_ids:
        by_id = {t["id"]: t for t in palette.get("tracks", [])}
        chosen = []
        for tid in track_ids[:2]:
            if tid not in by_id:
                raise ValueError(f"Track '{tid}' is not in approved_palette.json")
            if genre not in by_id[tid].get("allowedGenres", []):
                raise ValueError(f"AUDIO_GENRE_VIOLATION: track '{tid}' not allowed for genre '{genre}'")
            chosen.append(by_id[tid])
    else:
        # Prefer low-simmer / non-melodic / phone-audible tracks first for horror hooks
        tracks_sorted = sorted(
            tracks,
            key=lambda t: (
                0 if not t.get("hasPercussion", False) else 1,
                0 if t.get("phoneAudible", True) else 1,
                0 if not t.get("hasMelody", False) else 1,
            ),
        )
        chosen = tracks_sorted[:2]

    amb_by_id = {a["id"]: a for a in palette.get("ambience", [])}
    amb_spec = amb_by_id[ambience_id] if (ambience_id and ambience_id in amb_by_id) else ambs[0]

    dst = out_dir or (ep_dir / "out" / "audition")
    dst.mkdir(parents=True, exist_ok=True)

    sr = SAMPLE_RATE
    vo = _load_vo_window(ep_dir, start_s=start_s, dur_s=dur_s, sr=sr)
    n = vo.shape[0]
    vo_act = _vo_activity_env(vo, sr=sr)

    amb_path = ROOT_DIR / amb_spec["file"]
    amb_bed = _load_audio_clip(
        amb_path, sr=sr, target_dur=dur_s, loop=True,
        trim_silence=False, fade_in_s=0.25, fade_out_s=0.45,
        lp_hz=3600, target_rms=0.048,
    )
    if amb_bed.shape[0] != n:
        amb_bed = amb_bed[:n] if amb_bed.shape[0] > n else np.pad(amb_bed, ((0, n - amb_bed.shape[0]), (0, 0)))

    options = [
        ("A", chosen[0]),
        ("B", chosen[1]),
        ("C", None),  # Ambience-only option!
    ]
    ff = _get_ffmpeg_exe()
    results: list[dict[str, Any]] = []

    for label, tr in options:
        if tr is not None:
            tr_path = ROOT_DIR / tr["file"]
            trim_lin = 10.0 ** (float(tr.get("relativeTrimDb", 0.0)) / 20.0)
            mus = _load_audio_clip(
                tr_path, sr=sr, target_dur=dur_s, loop=True,
                trim_silence=False, fade_in_s=0.45, fade_out_s=0.65,
                lp_hz=4800, target_rms=0.14 * trim_lin,
                start_offset_s=float(tr.get("startOffsetSec", 0.0)),
            )
            if mus.shape[0] != n:
                mus = mus[:n] if mus.shape[0] > n else np.pad(mus, ((0, n - mus.shape[0]), (0, 0)))
            # Clearly audible on phone speakers (~-14 dB under speech, ~-9 dB in gaps) without fighting VO
            mus_duck = 0.44 * (1.0 - vo_act) + 0.24 * vo_act
            mus_out = _soft_limit(mus * mus_duck[:, None], ceiling=0.52, knee=0.36)
            amb_duck = 0.28 * (1.0 - vo_act) + 0.16 * vo_act
            amb_out = amb_bed * amb_duck[:, None]
        else:
            mus_out = np.zeros_like(vo)
            amb_duck = 0.56 * (1.0 - vo_act) + 0.30 * vo_act
            amb_out = amb_bed * amb_duck[:, None]

        mix = _soft_limit(vo + mus_out + amb_out, ceiling=0.92, knee=0.70)
        mix = _fade_edges(mix, sr, fade_in_s=0.05, fade_out_s=0.35)

        raw_wav = dst / f"_raw_{label}.wav"
        fin_wav = dst / f"_fin_{label}.wav"
        out_mp3 = dst / f"audition_{label}.mp3"

        sf.write(raw_wav, mix.astype(np.float32), sr, subtype="FLOAT")
        loud = _master_loudnorm(raw_wav, fin_wav, sr, target_i=-14.0, target_tp=-1.2, target_lra=14.0)
        subprocess.run(
            [ff, "-y", "-v", "error", "-i", str(fin_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)],
            check=True,
        )
        fin_data, fin_sr = sf.read(str(fin_wav), dtype="float32")
        actual_dur = round(len(fin_data) / float(fin_sr), 4)
        raw_wav.unlink(missing_ok=True)
        fin_wav.unlink(missing_ok=True)

        results.append({
            "label": label,
            "file": str(out_mp3),
            "track_id": tr["id"] if tr else "AMBIENCE_ONLY",
            "track_file": tr["file"] if tr else None,
            "ambience_id": amb_spec["id"],
            "ambience_file": amb_spec["file"],
            "duration_s": actual_dur,
            "duration_delta_s": round(abs(actual_dur - dur_s), 4),
            "normalization_type": loud.get("normalization_type", "unknown"),
            "target_lra_used": loud.get("target_lra_used"),
        })

    key_p = dst / "audition_key.json"
    summary = {
        "episode_dir": str(ep_dir),
        "genre": genre,
        "window_sec": [start_s, start_s + dur_s],
        "options": results,
    }
    key_p.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate 3x15s blind hook audio auditions (M1).")
    ap.add_argument("episode_dir", help="Episode directory containing voice/voiceover.*")
    ap.add_argument("--genre", default="psychological_horror")
    ap.add_argument("--window", default="0,15", help="start,dur seconds (default 0,15)")
    ap.add_argument("--tracks", default="", help="Optional comma-separated 2 palette track IDs")
    ap.add_argument("--ambience", default="", help="Optional approved ambience ID")
    ap.add_argument("--out-dir", default="", help="Optional output directory")
    args = ap.parse_args()

    parts = [float(x.strip()) for x in args.window.split(",")]
    start_s = parts[0]
    dur_s = parts[1] if len(parts) > 1 else 15.0
    t_ids = [x.strip() for x in args.tracks.split(",") if x.strip()] or None
    out_d = Path(args.out_dir).resolve() if args.out_dir else None

    res = generate_auditions(
        Path(args.episode_dir).resolve(),
        genre=args.genre,
        start_s=start_s,
        dur_s=dur_s,
        out_dir=out_d,
        track_ids=t_ids,
        ambience_id=args.ambience.strip() or None,
    )
    for opt in res["options"]:
        print(
            f"[AUDITION {opt['label']}] {Path(opt['file']).name} | dur={opt['duration_s']}s "
            f"(delta={opt['duration_delta_s']}s) | norm={opt['normalization_type']}",
            flush=True,
        )
    print(f"[AUDITION] Saved blind hooks + key -> {Path(res['options'][0]['file']).parent}", flush=True)


if __name__ == "__main__":
    main()
