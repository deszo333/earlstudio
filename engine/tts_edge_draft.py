"""Draft Filipino Edge-TTS generator with exact WordBoundary timestamps and tight pacing."""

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
    "anak": {"voice": "fil-PH-AngeloNeural", "rate": "+12%", "pitch": "-2Hz"},
    "tatay": {"voice": "fil-PH-AngeloNeural", "rate": "+0%", "pitch": "-14Hz"},
    "nanay": {"voice": "fil-PH-BlessicaNeural", "rate": "+4%", "pitch": "+0Hz"},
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
                d = max(chunk["duration"] / 10_000_000.0, 0.05)
                words.append({"word": chunk["text"], "start": s, "end": s + d})
    return words


def _trim_wav(src_mp3: Path, dst_wav: Path) -> tuple[float, float]:
    raw_wav = dst_wav.with_suffix(".raw.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(src_mp3), "-ar", str(SAMPLE_RATE), "-ac", "1", str(raw_wav)],
        check=True,
    )
    data, sr = sf.read(raw_wav, dtype="float32")
    raw_wav.unlink(missing_ok=True)
    active = np.where(np.abs(data) > 0.008)[0]
    if len(active) == 0:
        sf.write(dst_wav, data, sr)
        return 0.0, len(data) / sr
    start_idx = max(0, int(active[0]) - int(0.02 * sr))
    end_idx = min(len(data), int(active[-1]) + int(0.04 * sr))
    trimmed = data[start_idx:end_idx]
    sf.write(dst_wav, trimmed, sr)
    return start_idx / sr, len(trimmed) / sr


def build_voiceover(episode_dir: Path, episode: dict[str, Any]) -> dict[str, Any]:
    out_dir = episode_dir / "out" / "audio"
    lines_dir = out_dir / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)

    segments: list[np.ndarray] = []
    all_words: list[dict[str, Any]] = []
    line_timings: list[dict[str, Any]] = []

    cursor = 0.04  # Frame-0 punchy hook (<= 0.05s per PACING_GUIDE.md)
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
        lead_trim, dur = _trim_wav(mp3_p, wav_p)
        audio, _ = sf.read(wav_p, dtype="float32")

        ls = cursor
        le = ls + dur
        disp_tokens = line.get("display_text", line["tts_text"]).split()

        if raw_words and len(raw_words) == len(disp_tokens):
            pairs = list(zip(raw_words, disp_tokens))
            for rw, dt in pairs:
                ws = max(ls, ls + rw["start"] - lead_trim)
                we = min(le, max(ws + 0.04, ls + rw["end"] - lead_trim))
                all_words.append({
                    "word": dt,
                    "clean": _clean_word(dt).upper(),
                    "start": round(ws, 4),
                    "end": round(we, 4),
                    "line_id": line["id"],
                    "speaker": speaker,
                })
        elif raw_words:
            for rw in raw_words:
                ws = max(ls, ls + rw["start"] - lead_trim)
                we = min(le, max(ws + 0.04, ls + rw["end"] - lead_trim))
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
        gap = float(line.get("gap_after", 0.12))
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

    tail = float(episode.get("tail_hold", 0.8))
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
