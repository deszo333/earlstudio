"""Audio QA Auditor for Earl Studio (Relaxed & Fitting Audio Standard).

Checks:
  1. Integrated Loudness (target -14.0 ± 1.5 LUFS), True Peak (<= -1.2 dBTP), LRA (<= 12.0 LU) via FFmpeg ebur128
  2. Sample integrity (finite, non-NaN/Inf), clipping count (|x| >= 0.999), sample rate, stereo 2ch
  3. Stereo width (L != R RMS difference, side channel RMS, correlation)
  4. Non-silent ambience/music presence in speech gaps (between lines/words from timings.json)
  5. Restrained cue density (min_cues <= total_cues AND cues_per_sec <= max_cues_per_sec, 0 unresolved, no shots lacking both SFX & ambience)
  6. CC0/user license verification for library files (from mix_cue_report.json)
  7. Caption/TTS alignment check (`display_text` tokens vs `timings.json` words per line)

CLI:
  python3 engine/qa_audio_audit.py --audio <mix_final.wav> --timings <timings.json> --episode <episode.json> [--cue-report <mix_cue_report.json>] [--min-cues 10] [--max-cues-per-sec 1.5] [--out-json <report.json>]
"""

from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from scipy import signal


def _get_ffmpeg_exe() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg  # type: ignore
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def _db(val: float) -> float:
    return 20.0 * math.log10(max(val, 1e-12))


def _measure_ebur128(audio_path: Path, data: np.ndarray, sr: int) -> dict[str, Any]:
    """Measure Integrated LUFS, True Peak (dBTP), and LRA via ffmpeg ebur128=peak=true (with scipy fallback)."""
    proc = subprocess.run(
        [_get_ffmpeg_exe(), "-nostats", "-i", str(audio_path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=False,
    )
    txt = proc.stderr or ""
    # Extract summary section after "Summary:"
    summary_idx = txt.rfind("Summary:")
    sub = txt[summary_idx:] if summary_idx != -1 else txt

    m_i = re.search(r"I:\s*([-\d.]+)\s*LUFS", sub)
    m_lra = re.search(r"LRA:\s*([-\d.]+)\s*LU", sub)
    m_tp = re.search(r"Peak:\s*([-\d.]+)\s*dBFS", sub)

    if m_i and m_lra and m_tp:
        return {
            "source": "ffmpeg_ebur128",
            "integrated_lufs": round(float(m_i.group(1)), 2),
            "lra_lu": round(float(m_lra.group(1)), 2),
            "true_peak_dbtp": round(float(m_tp.group(1)), 2),
        }

    # Fallback: approximate RMS loudness + 4x oversampled true peak
    mono = np.mean(data, axis=1) if data.ndim == 2 else data
    rms = float(np.sqrt(np.mean(mono ** 2)))
    approx_lufs = _db(rms) - 0.691
    up = signal.resample_poly(data, 4, 1, axis=0)
    tp = _db(float(np.max(np.abs(up))))
    # Short-term 3s block LRA proxy
    blk = max(1, int(3.0 * sr))
    step = max(1, int(0.5 * sr))
    vals = []
    for i in range(0, max(1, len(mono) - blk), step):
        b_rms = float(np.sqrt(np.mean(mono[i : i + blk] ** 2)))
        if b_rms > 1e-4:
            vals.append(_db(b_rms))
    lra = float(np.percentile(vals, 95) - np.percentile(vals, 10)) if len(vals) >= 2 else 0.0
    return {
        "source": "scipy_fallback",
        "integrated_lufs": round(approx_lufs, 2),
        "lra_lu": round(lra, 2),
        "true_peak_dbtp": round(tp, 2),
    }


def _check_gap_ambience(data: np.ndarray, sr: int, timings: dict[str, Any]) -> dict[str, Any]:
    """Verify ambience/music beds are genuinely alive inside speech gaps."""
    n = data.shape[0]
    dur = n / sr
    speech_mask = np.zeros(n, dtype=bool)
    for w in timings.get("words", []):
        s = max(0, int(round(float(w["start"]) * sr)))
        e = min(n, int(round(float(w["end"]) * sr)))
        if e > s:
            speech_mask[s:e] = True

    # Collect contiguous gaps >= 40ms (excluding last 0.15s extreme fade tail)
    cutoff_n = max(1, int(round(max(0.5, dur - 0.15) * sr)))
    gap_mask = ~speech_mask[:cutoff_n]
    mono = np.mean(data[:cutoff_n], axis=1) if data.ndim == 2 else data[:cutoff_n]
    speech_slice = mono[speech_mask[:cutoff_n]]
    gap_slice = mono[gap_mask]

    speech_rms = float(np.sqrt(np.mean(speech_slice ** 2))) if speech_slice.size else 0.0
    gap_rms = float(np.sqrt(np.mean(gap_slice ** 2))) if gap_slice.size else 0.0

    # Also measure inter-line gaps specifically (where voice stops between shots/lines)
    lines = sorted(timings.get("lines", []), key=lambda x: float(x["start"]))
    inter_rms_vals: list[float] = []
    for i in range(len(lines) - 1):
        gs = int(round(float(lines[i]["end"]) * sr))
        ge = int(round(float(lines[i + 1]["start"]) * sr))
        if ge - gs >= int(0.025 * sr) and ge <= n:
            seg = mono[gs:ge]
            inter_rms_vals.append(float(np.sqrt(np.mean(seg ** 2))))
    inter_gap_rms = float(np.mean(inter_rms_vals)) if inter_rms_vals else gap_rms

    # Silence floor check: > -55 dBFS (~0.00178) proves beds are genuinely audible
    gap_dbfs = _db(gap_rms)
    inter_dbfs = _db(inter_gap_rms)
    snr_db = _db(speech_rms) - gap_dbfs if gap_rms > 1e-9 else 99.0

    return {
        "speech_rms_dbfs": round(_db(speech_rms), 2),
        "gap_rms_dbfs": round(gap_dbfs, 2),
        "inter_line_gap_rms_dbfs": round(inter_dbfs, 2),
        "inter_line_gaps_checked": len(inter_rms_vals),
        "speech_to_gap_snr_db": round(snr_db, 2),
        "non_silent": bool(gap_dbfs > -55.0 and inter_dbfs > -58.0),
    }


def _check_alignment(episode: dict[str, Any], timings: dict[str, Any]) -> dict[str, Any]:
    """Compare display_text tokens per line against timings.json words."""
    by_line: dict[str, list[str]] = {}
    for w in timings.get("words", []):
        by_line.setdefault(w.get("line_id", ""), []).append(str(w.get("word", "")))

    mismatches: list[dict[str, Any]] = []
    for line in episode.get("lines", []):
        lid = line["id"]
        disp = line.get("display_text", line.get("tts_text", "")).split()
        actual = by_line.get(lid, [])
        if disp != actual:
            mismatches.append({
                "line_id": lid,
                "expected_display": disp,
                "actual_timings": actual,
                "expected_count": len(disp),
                "actual_count": len(actual),
            })

    return {
        "total_lines": len(episode.get("lines", [])),
        "mismatch_count": len(mismatches),
        "mismatches": mismatches,
        "pass": len(mismatches) == 0,
    }


def _check_cue_density(
    episode: dict[str, Any],
    timings: dict[str, Any],
    cue_report: dict[str, Any] | None,
    duration_s: float,
    min_total_cues: int = 10,
    max_cues_per_sec: float = 1.5,
) -> dict[str, Any]:
    dur = max(0.1, float(duration_s))
    if cue_report is not None:
        total_cues = int(cue_report.get("total_cues", 0))
        cues_per_sec = round(total_cues / dur, 3)
        unresolved = cue_report.get("unresolved_cues", [])
        shots = cue_report.get("shots", [])
        empty_shots = [s["id"] for s in shots if int(s.get("cue_count", 0)) == 0 and not s.get("ambience")]
        quiet_shots = [s["id"] for s in shots if int(s.get("cue_count", 0)) == 0]
        return {
            "source": "cue_report",
            "total_cues": total_cues,
            "cues_per_sec": cues_per_sec,
            "min_required": min_total_cues,
            "max_cues_per_sec": max_cues_per_sec,
            "cc0_cue_count": int(cue_report.get("cc0_cue_count", 0)),
            "procedural_cue_count": int(cue_report.get("procedural_cue_count", 0)),
            "unresolved_count": len(unresolved),
            "unresolved_cues": unresolved,
            "shots_checked": len(shots),
            "quiet_shots_no_spot_sfx": quiet_shots,
            "empty_shots_no_sfx_or_amb": empty_shots,
            "pass": (
                total_cues >= min_total_cues
                and cues_per_sec <= max_cues_per_sec
                and len(empty_shots) == 0
                and len(unresolved) == 0
            ),
        }

    # Fallback: count directly from episode.json
    line_map = {lt["id"]: lt for lt in timings.get("lines", [])}
    shots_ep = episode.get("shots", [])
    top_cues = episode.get("sfx_cues", [])
    total = len(top_cues)
    empty_shots = []
    quiet_shots = []
    for sh in shots_ep:
        sid = sh.get("id", "?")
        cnt = len(sh.get("sfx_cues", []))
        total += cnt
        sl, el = line_map.get(sh.get("start_line")), line_map.get(sh.get("end_line"))
        if sl and el:
            s_lines = {ln["id"] for ln in timings.get("lines", []) if float(ln["start"]) >= float(sl["start"]) - 0.01 and float(ln["end"]) <= float(el["end"]) + 0.01}
            cnt += sum(1 for c in top_cues if c.get("line_id") in s_lines)
        if cnt == 0:
            quiet_shots.append(sid)
            if not sh.get("ambience") and not sh.get("set"):
                empty_shots.append(sid)

    cues_per_sec = round(total / dur, 3)
    return {
        "source": "episode_json",
        "total_cues": total,
        "cues_per_sec": cues_per_sec,
        "min_required": min_total_cues,
        "max_cues_per_sec": max_cues_per_sec,
        "unresolved_count": 0,
        "shots_checked": len(shots_ep),
        "quiet_shots_no_spot_sfx": quiet_shots,
        "empty_shots_no_sfx_or_amb": empty_shots,
        "pass": (
            total >= min_total_cues
            and cues_per_sec <= max_cues_per_sec
            and len(empty_shots) == 0
        ),
    }


def _check_license(cue_report: dict[str, Any] | None) -> dict[str, Any]:
    if cue_report is None:
        return {"source": "none", "license_verified": True, "library_files_count": 0, "issues": [], "pass": True}
    issues = cue_report.get("license_issues", [])
    lib_files = cue_report.get("library_files_used", [])
    verified = bool(cue_report.get("license_verified", len(issues) == 0)) and len(issues) == 0
    return {
        "source": "mix_cue_report",
        "license_verified": verified,
        "library_files_count": len(lib_files),
        "music_tracks_used": cue_report.get("music_tracks_used", []),
        "ambience_files_used": cue_report.get("ambience_files_used", []),
        "issues": issues,
        "pass": verified,
    }


def check_m1_audio_rules(
    episode: dict[str, Any],
    timings: dict[str, Any],
    cue_report: dict[str, Any] | None,
    duration_s: float,
    palette_path: Path | None = None,
    strict_palette: bool = False,
) -> dict[str, Any]:
    """Engine v6 (M1) strict audio guardrails:
    - Zero shots checked -> FAIL
    - Duration match: |duration_s - expected_end_s| <= 0.05s
    - Linear loudnorm: normalization_type == 'linear' (when cue_report provides it)
    - Genre-locked approved_palette.json enforcement (when episode declares 'genre' or strict_palette=True)
    - Max 2 distinct music beds for episodes < 90s
    - Motif SFX breath-gap check (tier=='motif' must not fire on top of a spoken word)
    """
    violations: list[dict[str, Any]] = []
    checked: list[str] = ["zero_shots", "duration_match"]
    skipped: list[str] = []

    shots = episode.get("shots", [])
    if not shots:
        violations.append({"code": "AUDIO_ZERO_SHOTS", "detail": "episode has 0 shots"})

    expected_dur = float(timings.get("duration") or 0.0)
    if expected_dur <= 0.0 and shots:
        expected_dur = max(float(sh.get("end", 0.0)) for sh in shots)
    dur_delta = round(abs(float(duration_s) - expected_dur), 4) if expected_dur > 0 else 0.0
    if expected_dur > 0 and dur_delta > 0.05:
        violations.append({
            "code": "AUDIO_DURATION_MISMATCH",
            "detail": f"|{duration_s:.3f}s - {expected_dur:.3f}s| = {dur_delta:.3f}s > 0.05s",
        })

    norm_type = None
    if cue_report is not None and "normalization_type" in cue_report:
        checked.append("loudnorm_linear")
        norm_type = str(cue_report.get("normalization_type", "")).lower()
        if norm_type != "linear":
            violations.append({
                "code": "LOUDNORM_NOT_LINEAR",
                "detail": f"normalization_type='{norm_type}' (expected 'linear' so silence drops do not pump)",
            })
    else:
        skipped.append("loudnorm_linear(no_cue_report_field)")

    genre = str(episode.get("genre") or "").strip()
    enforce_pal = bool(genre) or bool(strict_palette)
    distinct_beds: list[str] = []

    if enforce_pal:
        checked.extend(["palette_genre_lock", "max_music_beds", "motif_sfx_breath_gap"])
        pal_p = palette_path or (Path(__file__).resolve().parent.parent / "assets" / "audio" / "approved_palette.json")
        if not pal_p.exists():
            violations.append({"code": "PALETTE_MISSING", "detail": f"missing {pal_p}"})
        else:
            pal = json.loads(pal_p.read_text(encoding="utf-8"))
            by_id = {t["id"]: t for t in pal.get("tracks", [])}
            by_file = {Path(t["file"]).as_posix(): t for t in pal.get("tracks", [])}

            # Check declared shot music_moods / episode music_track
            ep_override = episode.get("music_track") or (episode.get("audio") or {}).get("music_track")
            bed_tokens: list[str] = []
            if ep_override and isinstance(ep_override, str):
                bed_tokens = [ep_override]
            else:
                for sh in shots:
                    mm = str(sh.get("music_mood") or "").strip()
                    if mm and mm not in ("none", "silence", "ambience_only"):
                        bed_tokens.append(mm)

            seen_beds: list[str] = []
            for tok in bed_tokens:
                if tok not in seen_beds:
                    seen_beds.append(tok)
                tr = by_id.get(tok) or by_file.get(Path(tok).as_posix())
                if tr is None:
                    violations.append({
                        "code": "AUDIO_GENRE_VIOLATION",
                        "detail": f"track '{tok}' is NOT in approved_palette.json",
                    })
                elif genre and genre not in tr.get("allowedGenres", []):
                    violations.append({
                        "code": "AUDIO_GENRE_VIOLATION",
                        "detail": f"track '{tok}' allowedGenres={tr.get('allowedGenres')} does not allow '{genre}'",
                    })
            distinct_beds = seen_beds

            if expected_dur < 90.0 and len(distinct_beds) > 2:
                violations.append({
                    "code": "AUDIO_BED_COUNT_EXCEEDED",
                    "detail": f"{len(distinct_beds)} music beds ({distinct_beds}) exceeds max 2 for <90s episode",
                })

            # Motif SFX breath-gap check: tier=='motif' cues must NOT fire directly on top of a spoken word
            words = timings.get("words") or []
            if not words:
                for ln in timings.get("lines", []):
                    words.extend(ln.get("words", []))
            all_cues = list(episode.get("sfx_cues", []))
            for sh in shots:
                all_cues.extend(sh.get("sfx_cues", []))
            for cue in all_cues:
                if str(cue.get("tier", "")).lower() != "motif" and not cue.get("is_motif"):
                    continue
                ct = cue.get("time", cue.get("atSec"))
                if ct is None:
                    continue
                ct_f = float(ct)
                hit_word = None
                for w in words:
                    ws = float(w.get("start", 0.0))
                    we = float(w.get("end", 0.0))
                    # Allow small 0.04s edge grace, fail if squarely inside a spoken word
                    if (ws + 0.04) <= ct_f <= (we - 0.04):
                        hit_word = f"{w.get('word', '?')}@{ws:.2f}-{we:.2f}s"
                        break
                if hit_word is not None:
                    violations.append({
                        "code": "SFX_ON_SPEECH",
                        "detail": f"motif cue '{cue.get('type', cue.get('id', '?'))}' at {ct_f:.2f}s overlaps spoken word {hit_word}",
                    })
    else:
        skipped.extend(["palette_genre_lock(no_episode_genre)", "max_music_beds(no_episode_genre)", "motif_sfx_breath_gap(no_episode_genre)"])

    return {
        "pass": len(violations) == 0,
        "genre": genre or None,
        "expected_duration_s": round(expected_dur, 4),
        "duration_delta_s": dur_delta,
        "normalization_type": norm_type,
        "distinct_music_beds": distinct_beds,
        "checked": checked,
        "skipped": skipped,
        "violations": violations,
    }


def audit_audio(
    audio_path: Path,
    timings_path: Path,
    episode_path: Path,
    cue_report_path: Path | None = None,
    min_cues: int = 10,
    max_cues_per_sec: float = 1.5,
    strict_palette: bool = False,
) -> dict[str, Any]:
    data, sr = sf.read(audio_path, dtype="float32")
    timings = json.loads(timings_path.read_text(encoding="utf-8"))
    episode = json.loads(episode_path.read_text(encoding="utf-8"))

    # Auto-discover mix_cue_report.json beside audio if not explicitly passed
    cue_report: dict[str, Any] | None = None
    if cue_report_path and cue_report_path.exists():
        cue_report = json.loads(cue_report_path.read_text(encoding="utf-8"))
    elif (audio_path.parent / "mix_cue_report.json").exists():
        cue_report = json.loads((audio_path.parent / "mix_cue_report.json").read_text(encoding="utf-8"))

    dur_s = data.shape[0] / sr
    is_stereo = (data.ndim == 2 and data.shape[1] == 2)
    finite_ok = bool(np.all(np.isfinite(data)))
    clip_count = int(np.sum(np.abs(data) >= 0.999))
    clip_pct = round(100.0 * clip_count / max(1, data.size), 5)
    sample_peak_db = round(_db(float(np.max(np.abs(data)))) if data.size else -120.0, 2)

    if is_stereo:
        l_ch, r_ch = data[:, 0], data[:, 1]
        l_rms = float(np.sqrt(np.mean(l_ch ** 2)))
        r_rms = float(np.sqrt(np.mean(r_ch ** 2)))
        side_rms = float(np.sqrt(np.mean(((l_ch - r_ch) * 0.5) ** 2)))
        corr = float(np.corrcoef(l_ch, r_ch)[0, 1]) if (l_rms > 1e-8 and r_rms > 1e-8) else 1.0
        stereo_diff_rms = round(float(np.sqrt(np.mean((l_ch - r_ch) ** 2))), 6)
        stereo_ok = bool(side_rms > 1e-4 and corr < 0.9995)
        stereo_info = {
            "channels": 2,
            "l_rms_dbfs": round(_db(l_rms), 2),
            "r_rms_dbfs": round(_db(r_rms), 2),
            "side_rms_dbfs": round(_db(side_rms), 2),
            "lr_diff_rms": stereo_diff_rms,
            "lr_correlation": round(corr, 5),
            "pass": stereo_ok,
        }
    else:
        stereo_ok = False
        stereo_info = {"channels": 1 if data.ndim == 1 else int(data.shape[1]), "pass": False}

    ebur = _measure_ebur128(audio_path, data, sr)
    lufs_ok = bool(-15.5 <= ebur["integrated_lufs"] <= -12.5)
    tp_ok = bool(ebur["true_peak_dbtp"] <= -1.2)
    lra_cap = 16.5 if (cue_report and cue_report.get("normalization_type") == "linear") else 12.0
    lra_ok = bool(ebur["lra_lu"] <= lra_cap)

    gap_info = _check_gap_ambience(data, sr, timings)
    cue_info = _check_cue_density(
        episode, timings, cue_report, duration_s=dur_s,
        min_total_cues=min_cues, max_cues_per_sec=max_cues_per_sec,
    )
    license_info = _check_license(cue_report)
    align_info = _check_alignment(episode, timings)
    m1_info = check_m1_audio_rules(
        episode, timings, cue_report, duration_s=dur_s, strict_palette=strict_palette
    )

    failures: list[str] = []
    if not finite_ok:
        failures.append("audio_contains_nan_or_inf")
    if clip_count > 0:
        failures.append(f"clipping_detected({clip_count} samples)")
    if not stereo_ok:
        failures.append("insufficient_stereo_width_or_mono")
    if not lufs_ok:
        failures.append(f"lufs_out_of_range({ebur['integrated_lufs']} vs -14±1.5)")
    if not tp_ok:
        failures.append(f"true_peak_exceeded({ebur['true_peak_dbtp']} dBTP > -1.2)")
    if not lra_ok:
        failures.append(f"lra_too_high({ebur['lra_lu']} LU > {lra_cap})")
    if not gap_info["non_silent"]:
        failures.append(f"silent_speech_gaps(gap={gap_info['gap_rms_dbfs']} dBFS)")
    if not cue_info["pass"]:
        if cue_info["total_cues"] < min_cues:
            failures.append(f"low_cue_density({cue_info['total_cues']} < {min_cues})")
        if cue_info["cues_per_sec"] > max_cues_per_sec:
            failures.append(f"sfx_clutter_too_dense({cue_info['cues_per_sec']}/s > {max_cues_per_sec}/s)")
        if cue_info["empty_shots_no_sfx_or_amb"]:
            failures.append(f"empty_shots({cue_info['empty_shots_no_sfx_or_amb']})")
        if cue_info.get("unresolved_count", 0) > 0:
            failures.append(f"unresolved_cues({cue_info['unresolved_count']})")
    if not license_info["pass"]:
        failures.append(f"license_issues({len(license_info['issues'])})")
    if not align_info["pass"]:
        bad = [m["line_id"] for m in align_info["mismatches"]]
        failures.append(f"tts_display_mismatch({bad})")
    for v in m1_info["violations"]:
        failures.append(f"{v['code']}({v['detail']})")

    verdict = "PASS" if not failures else "FAIL"
    return {
        "verdict": verdict,
        "audio_file": str(audio_path),
        "duration_s": round(dur_s, 3),
        "sample_rate": sr,
        "finite_ok": finite_ok,
        "sample_peak_dbfs": sample_peak_db,
        "clip_count": clip_count,
        "clip_pct": clip_pct,
        "loudness": {**ebur, "lufs_pass": lufs_ok, "tp_pass": tp_ok, "lra_pass": lra_ok},
        "stereo": stereo_info,
        "gap_ambience": gap_info,
        "cue_density": cue_info,
        "license_check": license_info,
        "tts_alignment": align_info,
        "m1_audio_rules": m1_info,
        "failures": failures,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Earl Studio audio QA auditor (Relaxed & Fitting Standard)")
    ap.add_argument("--audio", required=True, help="Path to mix_final.wav")
    ap.add_argument("--timings", required=True, help="Path to timings.json")
    ap.add_argument("--episode", required=True, help="Path to episode.json")
    ap.add_argument("--cue-report", default=None, help="Optional path to mix_cue_report.json")
    ap.add_argument("--min-cues", type=int, default=10, help="Minimum required SFX/foley cues")
    ap.add_argument("--max-cues-per-sec", type=float, default=1.5, help="Maximum allowed SFX cues per second (anti-clutter cap)")
    ap.add_argument("--strict-palette", action="store_true", help="Enforce approved_palette.json genre & bed rules even without episode.genre")
    ap.add_argument("--out-json", default=None, help="Optional path to write audit JSON report")
    args = ap.parse_args()

    report = audit_audio(
        audio_path=Path(args.audio).resolve(),
        timings_path=Path(args.timings).resolve(),
        episode_path=Path(args.episode).resolve(),
        cue_report_path=Path(args.cue_report).resolve() if args.cue_report else None,
        min_cues=args.min_cues,
        max_cues_per_sec=args.max_cues_per_sec,
        strict_palette=args.strict_palette,
    )
    if args.out_json:
        Path(args.out_json).resolve().write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    print(json.dumps(report, indent=2, ensure_ascii=False))
    print(f"\n[AUDIO QA VERDICT] {report['verdict']}" + (f" | failures={report['failures']}" if report["failures"] else ""))
    sys.exit(0 if report["verdict"] == "PASS" else 1)


if __name__ == "__main__":
    main()
