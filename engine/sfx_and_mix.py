"""Procedural drama/suspense SFX, ducked music bed, and -14 LUFS mastering for Earl Studio."""

import subprocess
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from scipy import signal

SAMPLE_RATE = 44100


def _env_ad(n: int, attack: float = 0.01, decay_exp: float = 4.0) -> np.ndarray:
    t = np.linspace(0, 1, n, endpoint=False)
    a = max(1, int(attack * n))
    env = np.exp(-decay_exp * t)
    env[:a] *= np.linspace(0, 1, a)
    return env.astype(np.float32)


def synth_sfx(kind: str, sr: int = SAMPLE_RATE) -> np.ndarray:
    if kind == "boom":
        dur = 0.72
        n = int(dur * sr)
        t = np.linspace(0, dur, n, endpoint=False)
        freq = 120 * np.exp(-6.2 * t) + 32
        sub = np.sin(2 * np.pi * np.cumsum(freq) / sr) * _env_ad(n, 0.006, 3.6)
        return np.tanh(sub * 1.45).astype(np.float32) * 0.8
    if kind == "whoosh":
        dur = 0.36
        n = int(dur * sr)
        t = np.linspace(0, 1, n, endpoint=False)
        sos = signal.butter(3, [260, 2600], btype="bandpass", fs=sr, output="sos")
        return (signal.sosfilt(sos, np.random.randn(n).astype(np.float32)) * (np.sin(np.pi * t) ** 1.6) * 0.6).astype(np.float32)
    if kind == "chime":
        dur = 0.42
        n = int(dur * sr)
        t = np.linspace(0, dur, n, endpoint=False)
        w = np.sin(2 * np.pi * 1046.5 * t) * 0.5 + np.sin(2 * np.pi * 1567.98 * t) * 0.3
        return (w * _env_ad(n, 0.005, 7.5) * 0.42).astype(np.float32)
    if kind == "slam":
        dur = 0.48
        n = int(dur * sr)
        t = np.linspace(0, dur, n, endpoint=False)
        noise = np.random.randn(n).astype(np.float32) * _env_ad(n, 0.002, 16.0) * 0.6
        thump = np.sin(2 * np.pi * 88 * np.exp(-9 * t) * t) * _env_ad(n, 0.004, 7.0) * 0.7
        sos = signal.butter(3, 680, fs=sr, output="sos")
        return np.tanh(signal.sosfilt(sos, noise) + thump).astype(np.float32) * 0.75
    if kind == "powerdown":
        dur = 0.9
        n = int(dur * sr)
        t = np.linspace(0, dur, n, endpoint=False)
        freq = 220 * np.exp(-3.2 * t) + 26
        hum = np.sin(2 * np.pi * np.cumsum(freq) / sr) * _env_ad(n, 0.01, 2.2)
        return (hum * 0.68).astype(np.float32)
    if kind == "heartbeat":
        dur = 0.75
        n = int(dur * sr)
        out = np.zeros(n, dtype=np.float32)
        for off_s, gain in [(0.0, 0.65), (0.24, 0.45)]:
            st = int(off_s * sr)
            ln = min(int(0.2 * sr), n - st)
            lt = np.linspace(0, ln / sr, ln, endpoint=False)
            beat = np.sin(2 * np.pi * (64 * np.exp(-8 * lt) + 34) * lt) * _env_ad(ln, 0.02, 12.0)
            out[st : st + ln] += beat * gain
        return out
    return np.zeros(int(0.05 * sr), dtype=np.float32)


def synth_drama_bed(duration: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Soft emotional minor-chord drone pad (Am -> F -> C -> G) suitable for Filipino drama POV."""
    n = int(duration * sr)
    bed = np.zeros(n, dtype=np.float32)
    chords = [
        [110.0, 164.81, 220.0, 261.63],  # Am
        [87.31, 130.81, 174.61, 220.0],  # F
        [130.81, 196.0, 261.63, 329.63], # C
        [98.0, 146.83, 196.0, 246.94],   # G
    ]
    bar = 4.0
    for idx in range(int(duration / bar) + 1):
        st = int(idx * bar * sr)
        ln = min(int(bar * sr), n - st)
        if ln <= 0:
            break
        lt = np.linspace(0, ln / sr, ln, endpoint=False)
        env = np.minimum(1.0, lt / 0.35) * np.minimum(1.0, (ln / sr - lt) / 0.35)
        sig = np.zeros(ln, dtype=np.float32)
        for f in chords[idx % len(chords)]:
            sig += np.sin(2 * np.pi * f * lt) * 0.22
        bed[st : st + ln] += sig * env
    sos = signal.butter(3, 520, fs=sr, output="sos")
    return signal.sosfilt(sos, bed).astype(np.float32) * 0.38


def mix_audio(episode_dir: Path, episode: dict[str, Any], timings: dict[str, Any]) -> Path:
    out_dir = episode_dir / "out" / "audio"
    vo, sr = sf.read(out_dir / "voiceover.wav", dtype="float32")
    n = len(vo)
    dur = n / sr

    music = synth_drama_bed(dur, sr)
    win = int(0.18 * sr)
    vo_env = np.convolve(np.abs(vo), np.ones(win, dtype=np.float32) / win, mode="same")
    duck = np.where(vo_env > 0.012, 0.20, 0.48).astype(np.float32)
    duck = np.convolve(duck, np.ones(int(0.12 * sr), dtype=np.float32) / int(0.12 * sr), mode="same")
    music_ducked = music * duck

    sfx_bus = np.zeros(n, dtype=np.float32)
    line_map = {lt["id"]: lt for lt in timings["lines"]}
    for cue in episode.get("sfx_cues", []):
        lt = line_map.get(cue.get("line_id"))
        if not lt:
            continue
        base = lt["start"] if cue.get("at", "start") == "start" else lt["end"]
        st = int(max(0.0, base + float(cue.get("offset", 0.0))) * sr)
        if st >= n:
            continue
        clip = synth_sfx(cue["type"], sr)
        ln = min(len(clip), n - st)
        sfx_bus[st : st + ln] += clip[:ln] * float(cue.get("gain", 0.5))

    raw = vo * 0.96 + music_ducked + sfx_bus
    peak = float(np.max(np.abs(raw))) if n else 1.0
    if peak > 0.98:
        raw = raw / peak * 0.96
    raw_p = out_dir / "mix_raw.wav"
    sf.write(raw_p, raw.astype(np.float32), sr)

    final_p = out_dir / "mix_final.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_p), "-af", "loudnorm=I=-14:TP=-1.2:LRA=9",
         "-ar", str(sr), "-ac", "2", str(final_p)],
        check=True,
    )
    print(f"[MIX] {final_p.name}: {dur:.2f}s (target -14 LUFS)", flush=True)
    return final_p
