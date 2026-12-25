"""Fast-paced Filipino Edge-TTS generator with internal silence compression & exact WordBoundary timestamps."""

import asyncio
import json
import re
import subprocess
from pathlib import Path
from typing import Any

import edge_tts
import numpy as np
import soundfile as sf

SAMPLE_RATE = 44100

VOICES = {
    "anak": {"voice": "fil-PH-AngeloNeural", "rate": "+18%", "pitch": "-1Hz"},
    "tatay": {"voice": "fil-PH-AngeloNeural", "rate": "+10%", "pitch": "-15Hz"},
    "nanay": {"voice": "fil-PH-BlessicaNeural", "rate": "+12%", "pitch": "+0Hz"},
}


def _clean_word(token: str) -> str:
    return re.sub(r"^[^\w₱]+|[^\w₱]+$", "", token)


async def _synth(text: str, cfg: dict[str, str], mp3_path: Path) -> list[dict[str, Any]]:
    comm = edge_tts.Communicate(
        text=text,
        voice=cfg["voice"],
        rate=cfg["rate"],
        pitch=cfg["pitch"],
        boundary="WordBoundary",
    )
    words: list[dict[str, Any]] = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 10_000_000.0
                d = max(chunk["duration"] / 10_000_000.0, 0.045)
                words.append({"word": chunk["text"], "start": s, "end": s + d})
    return words


def _compress_wav_and_remap(
    src_mp3: Path,
    dst_wav: Path,
    raw_words: list[dict[str, Any]],
    max_pause_s: float = 0.085,
    keep_pause_s: float = 0.045,
) -> tuple[float, list[dict[str, Any]]]:
    """Trims lead/tail silence AND squeezes any internal pause > max_pause_s down to keep_pause_s,
    remapping WordBoundary timestamps so captions stay millisecond-synced with ZERO dead air!"""
    raw_wav = dst_wav.with_suffix(".raw.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(src_mp3), "-ar", str(SAMPLE_RATE), "-ac", "1", str(raw_wav)],
        check=True,
    )
    data, sr = sf.read(raw_wav, dtype="float32")
    raw_wav.unlink(missing_ok=True)

    # Compute 10ms RMS frames to detect silence spans cleanly
    hop = int(0.01 * sr)
    n_frames = len(data) // hop
    if n_frames == 0:
        sf.write(dst_wav, data, sr)
        return len(data) / sr, raw_words

    rms = np.sqrt(np.mean(data[: n_frames * hop].reshape(n_frames, hop) ** 2, axis=1))
    voiced = rms > 0.0085
    active = np.where(voiced)[0]
    if len(active) == 0:
        sf.write(dst_wav, data, sr)
        return len(data) / sr, raw_words

    first_f = max(0, int(active[0]) - 2)
    last_f = min(n_frames, int(active[-1]) + 3)

    # Identify silent runs strictly inside [first_f, last_f) longer than max_pause_s
    max_pf = int(round(max_pause_s / 0.01))
    keep_pf = int(round(keep_pause_s / 0.01))

    kept_spans: list[tuple[int, int]] = []  # sample intervals (s0, s1) in original audio
    cur_start = first_f
    i = first_f
    while i < last_f:
        if not voiced[i]:
            j = i
            while j < last_f and not voiced[j]:
                j += 1
            run = j - i
            if run > max_pf:
                # Keep up to i + keep_pf//2, skip middle, resume at j - (keep_pf - keep_pf//2)
                left_k = keep_pf // 2
                right_k = keep_pf - left_k
                kept_spans.append((cur_start * hop, (i + left_k) * hop))
                cur_start = j - right_k
            i = j
        else:
            i += 1
    kept_spans.append((cur_start * hop, min(len(data), last_f * hop)))

    # Stitch compressed audio & build monotonic timestamp mapping
    pieces: list[np.ndarray] = []
    span_map: list[tuple[float, float, float]] = []  # (orig_s, orig_e, new_s)
    new_cursor_samples = 0
    for s0, s1 in kept_spans:
        if s1 <= s0:
            continue
        seg = data[s0:s1].copy()
        # Tiny 3ms edge fade to prevent clicks across pause splices
        fade = min(int(0.003 * sr), len(seg) // 4)
        if fade > 1:
            ramp = np.linspace(0.0, 1.0, fade, dtype="float32")
            seg[:fade] *= ramp
            seg[-fade:] *= ramp[::-1]
        pieces.append(seg)
        span_map.append((s0 / sr, s1 / sr, new_cursor_samples / sr))
        new_cursor_samples += len(seg)

    out = np.concatenate(pieces) if pieces else data
    sf.write(dst_wav, out, sr)
    out_dur = len(out) / sr

    def remap(orig_t: float) -> float:
        for os_, oe_, ns_ in span_map:
            if orig_t <= os_:
                return ns_
            if orig_t <= oe_:
                return ns_ + (orig_t - os_)
        return out_dur

    remapped: list[dict[str, Any]] = []
    for rw in raw_words:
        ns = remap(rw["start"])
        ne = max(ns + 0.04, remap(rw["end"]))
        remapped.append({"word": rw["word"], "start": ns, "end": min(out_dur, ne)})

    return out_dur, remapped


def build_voiceover(episode_dir: Path, episode: dict[str, Any]) -> dict[str, Any]:
    out_dir = episode_dir / "out" / "audio"
    lines_dir = out_dir / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)

    segments: list[np.ndarray] = []
    all_words: list[dict[str, Any]] = []
    line_timings: list[dict[str, Any]] = []

    cursor = 0.03  # Instant frame-0 viral hook!
    segments.append(np.zeros(int(cursor * SAMPLE_RATE), dtype="float32"))

    for idx, line in enumerate(episode["lines"]):
        speaker = line.get("speaker", "anak")
        cfg = VOICES.get(speaker, VOICES["anak"]).copy()
        if "rate" in line:
            cfg["rate"] = line["rate"]
        if "pitch" in line:
            cfg["pitch"] = line["pitch"]

        mp3_p = lines_dir / f"line_{idx:02d}.mp3"
        wav_p = lines_dir / f"line_{idx:02d}.wav"
        raw_words = asyncio.run(_synth(line["tts_text"], cfg, mp3_p))
        dur, mapped_words = _compress_wav_and_remap(mp3_p, wav_p, raw_words)
        audio, _ = sf.read(wav_p, dtype="float32")

        ls = cursor
        le = ls + dur
        disp_tokens = line.get("display_text", line["tts_text"]).split()

        if mapped_words and len(mapped_words) == len(disp_tokens):
            for rw, dt in zip(mapped_words, disp_tokens):
                ws = max(ls, ls + rw["start"])
                we = min(le, max(ws + 0.04, ls + rw["end"]))
                all_words.append({
                    "word": dt,
                    "clean": _clean_word(dt).upper(),
                    "start": round(ws, 4),
                    "end": round(we, 4),
                    "line_id": line["id"],
                    "speaker": speaker,
                })
        elif mapped_words:
            for rw in mapped_words:
                ws = max(ls, ls + rw["start"])
                we = min(le, max(ws + 0.04, ls + rw["end"]))
                all_words.append({
                    "word": rw["word"],
                    "clean": _clean_word(rw["word"]).upper(),
                    "start": round(ws, 4),
                    "end": round(we, 4),
                    "line_id": line["id"],
                    "speaker": speaker,
                })
        else:
            step = dur / max(1, len(disp_tokens))
            for wi, dt in enumerate(disp_tokens):
                ws = ls + wi * step
                all_words.append({
                    "word": dt,
                    "clean": _clean_word(dt).upper(),
                    "start": round(ws, 4),
                    "end": round(ws + step, 4),
                    "line_id": line["id"],
                    "speaker": speaker,
                })

        segments.append(audio)
        gap = float(line.get("gap_after", 0.05))
        segments.append(np.zeros(int(gap * SAMPLE_RATE), dtype="float32"))
        line_timings.append({
            "id": line["id"],
            "speaker": speaker,
            "start": round(ls, 4),
            "end": round(le, 4),
            "duration": round(dur, 4),
            "gap_after": gap,
            "text": line.get("display_text", line["tts_text"]),
        })
        cursor = le + gap

    tail = float(episode.get("tail_hold", 0.45))
    segments.append(np.zeros(int(tail * SAMPLE_RATE), dtype="float32"))
    total_dur = round(cursor + tail, 4)

    vo_wav = out_dir / "voiceover.wav"
    sf.write(vo_wav, np.concatenate(segments), SAMPLE_RATE)

    result = {
        "duration": total_dur,
        "sample_rate": SAMPLE_RATE,
        "word_count": len(all_words),
        "wps": round(len(all_words) / max(0.1, cursor), 2),
        "lines": line_timings,
        "words": all_words,
    }
    (out_dir / "timings.json").write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[TTS] {vo_wav.name}: {total_dur:.2f}s | {len(all_words)} words | {result['wps']} wps", flush=True)
    return result
