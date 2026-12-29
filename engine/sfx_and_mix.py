"""A-tier stereo procedural SFX, foley, ambience, dynamic score & -14 LUFS mastering for Earl Studio.

4-Bus Stereo 44.1kHz Architecture:
  Bus 1: VO (centered, HPF 85Hz, presence EQ, dynamic de-esser, gentle vocal leveling)
  Bus 2: Dynamic Music Score (10 cross-faded emotional `music_mood` states, VO-ducked)
  Bus 3: Layered Scene Ambience Beds (7 procedural stereo environments, 180ms cross-fades)
  Bus 4: Stereo Spot SFX & Foley (55+ synthesized physical/modal cues, pan -1..+1, synthetic room IR reverb)

Mastering: Soft bus limiting + two-pass FFmpeg EBU R128 loudnorm (I=-14, TP=-1.2, LRA=9).
Exports:
  - mix_audio(episode_dir, episode, timings, vo_path=None, out_path=None, cue_report_path=None) -> Path
  - synth_sfx(kind, sr=SAMPLE_RATE, **kwargs) -> np.ndarray (stereo float32)
  - synth_ambience(env_name, duration, sr=SAMPLE_RATE, seed=0) -> np.ndarray (stereo float32)
  - synth_music_mood(mood, duration, sr=SAMPLE_RATE, seed=0) -> np.ndarray (stereo float32)
  - synth_drama_bed(duration, sr=SAMPLE_RATE, mood="melancholy") -> np.ndarray (stereo float32)

CLI (backwards-compatible):
  python3 engine/sfx_and_mix.py --episode <ep_dir> --timings <timings.json> --vo <vo.wav> --out <mix_final.wav>
"""

from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any, Callable

import numpy as np
import soundfile as sf
from scipy import signal

SAMPLE_RATE = 44100

AMBIENCE_KEYS = (
    "house_interior",
    "street_night",
    "office_workplace",
    "study_dining",
    "pawnshop",
    "mall_store",
    "house_porch",
)

MUSIC_MOODS = (
    "tense_memory",
    "melancholy",
    "time_skip",
    "grinding",
    "warm_hope",
    "somber_loss",
    "payday_bright",
    "omen",
    "rage",
    "tragic_cliff",
)

# Default space-appropriate room reverb wet amounts for spot SFX
ROOM_REVERB_WET = {
    "house_interior": 0.16,
    "street_night": 0.11,
    "office_workplace": 0.19,
    "study_dining": 0.14,
    "pawnshop": 0.13,
    "mall_store": 0.27,
    "house_porch": 0.12,
}

# Default fallback mapping from shot `set` -> `ambience`
SET_TO_AMBIENCE = {k: k for k in AMBIENCE_KEYS}


# ---------------------------------------------------------------------------
# DSP Utility Helpers
# ---------------------------------------------------------------------------

def _clamp(v: float, lo: float, hi: float) -> float:
    return lo if v < lo else hi if v > hi else v


def _rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(abs(int(seed)) % (2**31 - 1) + 1)


def _env_ad(n: int, attack: float = 0.01, decay_exp: float = 4.0) -> np.ndarray:
    if n <= 0:
        return np.zeros(0, dtype=np.float32)
    t = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    a = max(1, int(attack * n))
    env = np.exp(-decay_exp * t).astype(np.float32)
    env[:a] *= np.linspace(0.0, 1.0, a, dtype=np.float32)
    return env


def _env_adsr(n: int, a_frac: float = 0.05, d_frac: float = 0.15, s_level: float = 0.65, r_frac: float = 0.25) -> np.ndarray:
    if n <= 0:
        return np.zeros(0, dtype=np.float32)
    env = np.full(n, s_level, dtype=np.float32)
    na = max(1, int(n * a_frac))
    nd = max(1, int(n * d_frac))
    nr = max(1, int(n * r_frac))
    if na + nd + nr > n:
        scale = n / float(na + nd + nr)
        na = max(1, int(na * scale))
        nd = max(1, int(nd * scale))
        nr = max(1, n - na - nd)
    env[:na] = np.linspace(0.0, 1.0, na, dtype=np.float32)
    if nd > 0 and na < n:
        end_d = min(n, na + nd)
        env[na:end_d] = np.linspace(1.0, s_level, end_d - na, dtype=np.float32)
    if nr > 0:
        env[-nr:] *= np.linspace(1.0, 0.0, nr, dtype=np.float32)
    return env


def _fade_edges(x: np.ndarray, sr: int, fade_in_s: float = 0.004, fade_out_s: float = 0.008) -> np.ndarray:
    out = x.copy()
    n = out.shape[0]
    fi = min(n // 2, max(1, int(fade_in_s * sr))) if fade_in_s > 0 else 0
    fo = min(n // 2, max(1, int(fade_out_s * sr))) if fade_out_s > 0 else 0
    if fi > 1:
        ramp = np.linspace(0.0, 1.0, fi, dtype=np.float32)
        if out.ndim == 2:
            out[:fi] *= ramp[:, None]
        else:
            out[:fi] *= ramp
    if fo > 1:
        ramp = np.linspace(1.0, 0.0, fo, dtype=np.float32)
        if out.ndim == 2:
            out[-fo:] *= ramp[:, None]
        else:
            out[-fo:] *= ramp
    return out


def _lp(x: np.ndarray, cutoff: float, sr: int, order: int = 3) -> np.ndarray:
    nyq = sr * 0.49
    fc = _clamp(cutoff, 15.0, nyq)
    sos = signal.butter(order, fc, btype="lowpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def _hp(x: np.ndarray, cutoff: float, sr: int, order: int = 3) -> np.ndarray:
    nyq = sr * 0.49
    fc = _clamp(cutoff, 15.0, nyq)
    sos = signal.butter(order, fc, btype="highpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def _bp(x: np.ndarray, lo: float, hi: float, sr: int, order: int = 3) -> np.ndarray:
    nyq = sr * 0.48
    f1 = _clamp(lo, 15.0, nyq - 20.0)
    f2 = _clamp(hi, f1 + 15.0, nyq)
    sos = signal.butter(order, [f1, f2], btype="bandpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def _peaking_eq(x: np.ndarray, freq: float, gain_db: float, q: float, sr: int) -> np.ndarray:
    a = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * _clamp(freq, 20.0, sr * 0.47) / sr
    alpha = math.sin(w0) / (2.0 * max(0.1, q))
    cw = math.cos(w0)
    b0 = 1.0 + alpha * a
    b1 = -2.0 * cw
    b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a
    a1 = -2.0 * cw
    a2 = 1.0 - alpha / a
    b = np.array([b0 / a0, b1 / a0, b2 / a0], dtype=np.float64)
    a_c = np.array([1.0, a1 / a0, a2 / a0], dtype=np.float64)
    return signal.lfilter(b, a_c, x, axis=0).astype(np.float32)


def _pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """Fast spectral 1/f pink noise normalized to unit std."""
    if n <= 0:
        return np.zeros(0, dtype=np.float32)
    white = rng.standard_normal(n).astype(np.float32)
    fft = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0)
    scale = 1.0 / np.maximum(freqs, 1.0 / max(1, n)) ** 0.5
    scale[0] = 0.0
    y = np.fft.irfft(fft * scale, n=n).astype(np.float32)
    std = float(np.std(y))
    return (y / std if std > 1e-8 else y).astype(np.float32)


def _brown_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """Smooth integrated brown noise normalized to unit std."""
    if n <= 0:
        return np.zeros(0, dtype=np.float32)
    w = rng.standard_normal(n).astype(np.float32)
    # Leaky integrator avoids DC drift
    y = signal.lfilter([1.0], [1.0, -0.992], w).astype(np.float32)
    std = float(np.std(y))
    return (y / std if std > 1e-8 else y).astype(np.float32)


def _to_stereo(sig: np.ndarray, pan: float = 0.0, width_ms: float = 0.0, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Convert mono or stereo array to (N, 2) float32 using equal-power panning."""
    p = _clamp(pan, -1.0, 1.0)
    angle = (p + 1.0) * (math.pi * 0.25)
    gl = float(math.cos(angle))
    gr = float(math.sin(angle))
    if sig.ndim == 2 and sig.shape[1] == 2:
        # Preserve stereo image while shifting balance smoothly
        l_ch = sig[:, 0] * (1.0 - max(0.0, p) * 0.65)
        r_ch = sig[:, 1] * (1.0 - max(0.0, -p) * 0.65)
        return np.stack([l_ch, r_ch], axis=1).astype(np.float32)
    mono = sig.reshape(-1).astype(np.float32)
    if width_ms > 0.0 and len(mono) > 4:
        d = max(1, int(width_ms * 0.001 * sr))
        r_sig = np.concatenate([np.zeros(d, dtype=np.float32), mono[:-d]])
        return np.stack([mono * gl * 1.15, r_sig * gr * 1.15], axis=1).astype(np.float32)
    # Equal-power pan scaled so pan=0 -> L=R=0.7071 * sqrt(2) = 1.0 peak preservation
    return np.stack([mono * (gl * 1.4142), mono * (gr * 1.4142)], axis=1).astype(np.float32)


def _soft_limit(x: np.ndarray, ceiling: float = 0.92, knee: float = 0.68) -> np.ndarray:
    """Smooth soft-knee tanh limiter avoiding hard digital clipping."""
    out = np.nan_to_num(x, nan=0.0, posinf=ceiling, neginf=-ceiling).astype(np.float32)
    mag = np.abs(out)
    over = mag > knee
    if np.any(over):
        span = max(0.05, ceiling - knee)
        scaled = np.tanh((mag[over] - knee) / span)
        out[over] = np.sign(out[over]) * (knee + span * scaled)
    return np.clip(out, -ceiling, ceiling).astype(np.float32)


def _pitch_shift_simple(sig: np.ndarray, pitch: float) -> np.ndarray:
    """Smooth time-domain pitch/speed ratio shift (pitch > 1 raises pitch)."""
    p = _clamp(float(pitch), 0.5, 2.0)
    if abs(p - 1.0) < 0.01:
        return sig
    n = sig.shape[0]
    new_n = max(16, int(round(n / p)))
    idx = np.linspace(0, n - 1, new_n, dtype=np.float32)
    if sig.ndim == 2:
        l = np.interp(idx, np.arange(n), sig[:, 0])
        r = np.interp(idx, np.arange(n), sig[:, 1])
        return np.stack([l, r], axis=1).astype(np.float32)
    return np.interp(idx, np.arange(n), sig).astype(np.float32)


def _normalize_rms_peak(x: np.ndarray, target_peak: float = 0.85) -> np.ndarray:
    x = np.nan_to_num(x, nan=0.0, posinf=0.0, neginf=0.0).astype(np.float32)
    pk = float(np.max(np.abs(x))) if x.size else 0.0
    if pk > 1e-6:
        x = x * (target_peak / pk)
    return x


def _sanitize_audio(x: np.ndarray, max_peak: float = 0.90) -> np.ndarray:
    x = np.nan_to_num(x, nan=0.0, posinf=0.0, neginf=0.0).astype(np.float32)
    pk = float(np.max(np.abs(x))) if x.size else 0.0
    if pk > max_peak:
        x = x * (max_peak / pk)
    return x


def _add_at(buf: np.ndarray, clip: np.ndarray, start_s: float, sr: int, gain: float = 1.0) -> None:
    st = int(round(start_s * sr))
    if st >= buf.shape[0]:
        return
    c0 = 0
    if st < 0:
        c0 = -st
        st = 0
    ln = min(clip.shape[0] - c0, buf.shape[0] - st)
    if ln <= 0:
        return
    if buf.ndim == 2 and clip.ndim == 1:
        buf[st : st + ln, 0] += clip[c0 : c0 + ln] * gain
        buf[st : st + ln, 1] += clip[c0 : c0 + ln] * gain
    else:
        buf[st : st + ln] += clip[c0 : c0 + ln] * gain


def _modal_ping(t: np.ndarray, freqs: list[float], amps: list[float], decays: list[float]) -> np.ndarray:
    sig = np.zeros_like(t, dtype=np.float32)
    for f, a, d in zip(freqs, amps, decays):
        sig += (np.sin(2.0 * math.pi * f * t) * np.exp(-d * t) * a).astype(np.float32)
    return sig


# ---------------------------------------------------------------------------
# Synthetic Stereo Room Impulse Responses (fftconvolve)
# ---------------------------------------------------------------------------

def _make_room_ir(space: str, sr: int = SAMPLE_RATE) -> np.ndarray:
    cfg = {
        "house_interior": (0.30, 2900.0, [(0.009, 0.42, -0.3), (0.017, 0.34, 0.4), (0.029, 0.24, -0.5)]),
        "street_night": (0.44, 1500.0, [(0.042, 0.26, -0.6), (0.089, 0.18, 0.65)]),
        "office_workplace": (0.40, 3800.0, [(0.011, 0.38, 0.35), (0.023, 0.28, -0.45), (0.041, 0.18, 0.25)]),
        "study_dining": (0.26, 2600.0, [(0.008, 0.40, -0.25), (0.015, 0.30, 0.35)]),
        "pawnshop": (0.24, 2400.0, [(0.006, 0.45, -0.35), (0.013, 0.32, 0.30)]),
        "mall_store": (0.72, 4600.0, [(0.018, 0.44, -0.5), (0.036, 0.35, 0.55), (0.064, 0.25, -0.35), (0.095, 0.19, 0.40)]),
        "house_porch": (0.34, 2100.0, [(0.014, 0.34, -0.45), (0.038, 0.22, 0.55)]),
    }.get(space, (0.30, 2800.0, [(0.010, 0.38, -0.3), (0.021, 0.28, 0.35)]))
    rt60, lpf, taps = cfg
    n = max(256, int(rt60 * sr))
    rng = _rng(hash(space) & 0xFFFF)
    t = np.linspace(0.0, rt60, n, endpoint=False, dtype=np.float32)
    decay = np.exp(-6.9 * t / max(0.08, rt60)).astype(np.float32)
    ir_l = rng.standard_normal(n).astype(np.float32) * decay * 0.22
    ir_r = rng.standard_normal(n).astype(np.float32) * decay * 0.22
    # Fade out very start so direct path comes cleanly from dry bus
    pre = min(n, int(0.006 * sr))
    ramp = np.linspace(0.0, 1.0, pre, dtype=np.float32)
    ir_l[:pre] *= ramp
    ir_r[:pre] *= ramp
    for dt_s, amp, pan in taps:
        idx = int(dt_s * sr)
        if 0 <= idx < n:
            ang = (pan + 1.0) * math.pi * 0.25
            ir_l[idx] += amp * math.cos(ang)
            ir_r[idx] += amp * math.sin(ang)
    ir = np.stack([_lp(ir_l, lpf, sr, 2), _lp(ir_r, lpf, sr, 2)], axis=1)
    energy = float(np.sqrt(np.mean(ir ** 2))) + 1e-8
    return (ir / (energy * 14.0)).astype(np.float32)


def _apply_room_reverb(stereo: np.ndarray, space: str, wet: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    w = _clamp(wet, 0.0, 0.65)
    if w <= 0.005 or stereo.shape[0] < 16:
        return stereo
    ir = _make_room_ir(space, sr)
    rev_l = signal.fftconvolve(stereo[:, 0], ir[:, 0], mode="full")[: stereo.shape[0]]
    rev_r = signal.fftconvolve(stereo[:, 1], ir[:, 1], mode="full")[: stereo.shape[0]]
    rev = np.stack([rev_l, rev_r], axis=1).astype(np.float32)
    return stereo * (1.0 - w * 0.25) + rev * w


# ---------------------------------------------------------------------------
# 7 Procedural Stereo Ambience Beds
# ---------------------------------------------------------------------------

def _add_cricket_chirps(buf: np.ndarray, sr: int, rng: np.random.Generator, density: float = 0.8, gain: float = 0.08) -> None:
    dur = buf.shape[0] / sr
    n_voices = max(2, int(round(3 * density)))
    for v in range(n_voices):
        base_f = float(rng.uniform(4150.0, 4850.0))
        pan = float(rng.uniform(-0.85, 0.85))
        chirp_period = float(rng.uniform(0.55, 1.15))
        cursor = float(rng.uniform(0.0, 0.45))
        while cursor < dur - 0.18:
            pulses = int(rng.integers(3, 5))
            for p_i in range(pulses):
                p_dur = 0.022
                pn = int(p_dur * sr)
                lt = np.linspace(0.0, p_dur, pn, endpoint=False, dtype=np.float32)
                sig = (
                    np.sin(2.0 * math.pi * base_f * lt) * 0.72
                    + np.sin(2.0 * math.pi * (base_f * 2.0) * lt) * 0.12
                ) * (np.sin(math.pi * lt / p_dur) ** 1.4)
                _add_at(buf, _to_stereo(sig.astype(np.float32), pan), cursor + p_i * 0.036, sr, gain * float(rng.uniform(0.75, 1.1)))
            cursor += chirp_period * float(rng.uniform(0.85, 1.25))


def _add_clock_ticks(buf: np.ndarray, sr: int, period_s: float = 1.0, pan: float = -0.35, gain: float = 0.12, heavy: bool = False) -> None:
    dur = buf.shape[0] / sr
    idx = 0
    t_cur = 0.18
    while t_cur < dur - 0.05:
        is_tick = (idx % 2 == 0)
        f_hi = (1650.0 if is_tick else 1320.0) * (0.78 if heavy else 1.0)
        f_body = (420.0 if is_tick else 350.0) * (0.82 if heavy else 1.0)
        ln = int(0.048 * sr)
        lt = np.linspace(0.0, 0.048, ln, endpoint=False, dtype=np.float32)
        wood = _modal_ping(lt, [f_hi, f_body, f_hi * 2.3], [0.55, 0.45, 0.2], [180.0, 95.0, 260.0])
        _add_at(buf, _to_stereo(wood, pan), t_cur, sr, gain * (1.0 if is_tick else 0.78))
        idx += 1
        t_cur += period_s


def _add_bg_keyboards(buf: np.ndarray, sr: int, rng: np.random.Generator, gain: float = 0.06) -> None:
    dur = buf.shape[0] / sr
    t_cur = float(rng.uniform(0.05, 0.22))
    while t_cur < dur - 0.04:
        burst = int(rng.integers(2, 6))
        pan = float(rng.choice([-0.7, -0.45, 0.5, 0.75]))
        for _ in range(burst):
            if t_cur >= dur - 0.04:
                break
            ln = int(0.024 * sr)
            nz = rng.standard_normal(ln).astype(np.float32)
            click = _bp(nz, rng.uniform(1400, 2800), rng.uniform(4200, 7200), sr, 2) * _env_ad(ln, 0.05, 16.0)
            _add_at(buf, _to_stereo(click, pan), t_cur, sr, gain * float(rng.uniform(0.6, 1.25)))
            t_cur += float(rng.uniform(0.065, 0.14))
        t_cur += float(rng.uniform(0.22, 0.65))


def _add_mall_muzak(buf: np.ndarray, sr: int, gain: float = 0.06) -> None:
    dur = buf.shape[0] / sr
    n = buf.shape[0]
    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [349.23, 440.00, 523.25, 659.25],  # Fmaj7
        [392.00, 493.88, 587.33, 659.25],  # G6
    ]
    bar = 1.6
    out = np.zeros((n, 2), dtype=np.float32)
    idx = 0
    cursor = 0.0
    while cursor < dur:
        ch = chords[idx % len(chords)]
        for k, freq in enumerate(ch):
            note_st = cursor + k * 0.14
            ln = min(int(1.25 * sr), n - int(note_st * sr))
            if ln <= 16:
                continue
            lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
            # Warm Rhodes-like FM tine
            mod = np.sin(2.0 * math.pi * freq * 2.0 * lt) * np.exp(-5.0 * lt) * 0.35
            tone = np.sin(2.0 * math.pi * freq * lt + mod) * _env_ad(ln, 0.015, 2.8)
            pan = -0.35 + 0.23 * k
            _add_at(out, _to_stereo(tone.astype(np.float32), pan), note_st, sr, 0.32)
        idx += 1
        cursor += bar
    # Filter softly like overhead ceiling speakers
    out = _bp(out, 280.0, 2600.0, sr, 2)
    buf += out * gain


def synth_ambience(env_name: str, duration: float, sr: int = SAMPLE_RATE, seed: int = 101) -> np.ndarray:
    """Generate a rich procedural stereo ambience bed of `duration` seconds."""
    n = max(64, int(round(duration * sr)))
    rng = _rng(seed + sum(ord(c) for c in env_name))
    t = np.linspace(0.0, duration, n, endpoint=False, dtype=np.float32)
    buf = np.zeros((n, 2), dtype=np.float32)

    if env_name == "house_interior":
        # Warm quiet interior room tone (no distracting loud clock tick)
        room_l = _lp(_brown_noise(n, rng), 230.0, sr) * 0.14
        room_r = _lp(_brown_noise(n, rng), 220.0, sr) * 0.14
        air_l = _bp(_pink_noise(n, rng), 160.0, 520.0, sr) * 0.024
        air_r = _bp(_pink_noise(n, rng), 175.0, 540.0, sr) * 0.024
        buf[:, 0] += room_l + air_l
        buf[:, 1] += room_r + air_r

    elif env_name == "street_night":
        # Gentle night air wash + very soft distant crickets
        sway = 0.70 + 0.30 * np.sin(2.0 * math.pi * 0.16 * t + 0.5)
        sway_r = 0.70 + 0.30 * np.sin(2.0 * math.pi * 0.19 * t + 1.4)
        buf[:, 0] += _bp(_pink_noise(n, rng), 180.0, 620.0, sr) * sway * 0.09
        buf[:, 1] += _bp(_pink_noise(n, rng), 195.0, 650.0, sr) * sway_r * 0.09
        wash = _lp(_brown_noise(n, rng), 300.0, sr) * 0.08
        buf += _to_stereo(wash, pan=-0.10, width_ms=6.0, sr=sr)
        _add_cricket_chirps(buf, sr, rng, density=0.65, gain=0.028)

    elif env_name == "office_workplace":
        # Calm soft HVAC room air (no harsh 120Hz fluorescent buzz or busy keyboard spam)
        ac_l = _bp(_pink_noise(n, rng), 190.0, 880.0, sr) * 0.075
        ac_r = _bp(_pink_noise(n, rng), 205.0, 920.0, sr) * 0.075
        buf[:, 0] += ac_l
        buf[:, 1] += ac_r
        buf += _to_stereo(_lp(_brown_noise(n, rng), 130.0, sr) * 0.09, 0.0)

    elif env_name == "study_dining":
        # Warm quiet home tone + gentle stand fan air hum
        room_l = _lp(_brown_noise(n, rng), 230.0, sr) * 0.12
        room_r = _lp(_brown_noise(n, rng), 240.0, sr) * 0.12
        buf[:, 0] += room_l
        buf[:, 1] += room_r
        fan_raw = _bp(_pink_noise(n, rng), 140.0, 560.0, sr) * 0.055
        buf += _to_stereo(fan_raw, 0.0, width_ms=4.0, sr=sr)

    elif env_name == "pawnshop":
        # Quiet enclosed small shop room tone + faint muffled exterior air
        box_l = _lp(_brown_noise(n, rng), 220.0, sr) * 0.13
        box_r = _lp(_brown_noise(n, rng), 210.0, sr) * 0.13
        buf[:, 0] += box_l
        buf[:, 1] += box_r
        ac = _bp(_pink_noise(n, rng), 170.0, 560.0, sr) * 0.038
        buf += _to_stereo(ac, pan=0.18, width_ms=3.0, sr=sr)

    elif env_name == "mall_store":
        # Soft airy retail room wash + faint warm crowd murmur (no cheesy FM muzak)
        air_l = _bp(_pink_noise(n, rng), 280.0, 1800.0, sr) * 0.042
        air_r = _bp(_pink_noise(n, rng), 300.0, 1900.0, sr) * 0.042
        buf[:, 0] += air_l
        buf[:, 1] += air_r
        c_mod_l = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.65 * t)
        c_mod_r = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.58 * t + 1.1)
        mur_l = _bp(_pink_noise(n, rng), 320, 720, sr) * c_mod_l * 0.040
        mur_r = _bp(_pink_noise(n, rng), 340, 760, sr) * c_mod_r * 0.040
        buf[:, 0] += mur_l
        buf[:, 1] += mur_r

    elif env_name == "house_porch":
        # Cool gentle night breeze + soft distant crickets
        breeze_l = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.20 * t)
        breeze_r = 0.65 + 0.35 * np.sin(2.0 * math.pi * 0.23 * t + 1.3)
        buf[:, 0] += _bp(_pink_noise(n, rng), 190.0, 720.0, sr) * breeze_l * 0.095
        buf[:, 1] += _bp(_pink_noise(n, rng), 205.0, 760.0, sr) * breeze_r * 0.095
        _add_cricket_chirps(buf, sr, rng, density=0.60, gain=0.028)

    else:
        return synth_ambience("house_interior", duration, sr=sr, seed=seed)

    target_rms = {
        "house_interior": 0.048,
        "street_night": 0.052,
        "office_workplace": 0.050,
        "study_dining": 0.048,
        "pawnshop": 0.046,
        "mall_store": 0.050,
        "house_porch": 0.048,
    }.get(env_name, 0.048)
    cur_rms = float(np.sqrt(np.mean(buf ** 2)))
    if cur_rms > 1e-6:
        buf = buf * _clamp(target_rms / cur_rms, 0.20, 3.5)
    return _sanitize_audio(_fade_edges(buf, sr, 0.04, 0.04), max_peak=0.75)


# ---------------------------------------------------------------------------
# Dynamic Stereo Music Score (10 `music_mood` States)
# ---------------------------------------------------------------------------

def _synth_pad_chord(freqs: list[float], dur: float, sr: int, brightness: float = 900.0, detune: float = 0.004, rng: np.random.Generator | None = None) -> np.ndarray:
    n = max(64, int(round(dur * sr)))
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    l = np.zeros(n, dtype=np.float32)
    r = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(freqs):
        ph = float(rng.uniform(0, 2 * math.pi)) if rng else idx * 1.1
        # Warm multi-harmonic string/pad voice (fundamental + 2nd + 3rd + subtle chorus detune)
        vl = (
            np.sin(2.0 * math.pi * f * (1.0 - detune) * t + ph) * 0.58
            + np.sin(2.0 * math.pi * f * 2.0 * (1.0 + detune * 0.6) * t) * 0.22
            + np.sin(2.0 * math.pi * f * 3.0 * t + ph * 0.5) * 0.08
        )
        vr = (
            np.sin(2.0 * math.pi * f * (1.0 + detune) * t + ph + 0.4) * 0.58
            + np.sin(2.0 * math.pi * f * 2.0 * (1.0 - detune * 0.6) * t + 0.3) * 0.22
            + np.sin(2.0 * math.pi * f * 3.0 * t + 0.2) * 0.08
        )
        l += vl.astype(np.float32)
        r += vr.astype(np.float32)
    scale = 0.34 / max(1.0, len(freqs) ** 0.55)
    out = np.stack([l * scale, r * scale], axis=1)
    # Gentle breathing LFO amplitude movement
    lfo = 0.88 + 0.12 * np.sin(2.0 * math.pi * 0.35 * t)[:, None]
    return _lp(out * lfo, brightness, sr, 2)


def _synth_piano_note(freq: float, dur: float, sr: int, warmth: float = 0.5) -> np.ndarray:
    n = max(64, int(round(dur * sr)))
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    # Slightly inharmonic felt-piano partials
    decay = 2.6 + (1.0 - warmth) * 2.0
    sig = (
        np.sin(2.0 * math.pi * freq * t) * np.exp(-decay * t) * 0.62
        + np.sin(2.0 * math.pi * (freq * 2.0015) * t) * np.exp(-(decay * 1.45) * t) * 0.24
        + np.sin(2.0 * math.pi * (freq * 3.004) * t) * np.exp(-(decay * 2.2) * t) * 0.09
    )
    # Subtle soft hammer thump
    h_ln = min(n, int(0.014 * sr))
    ht = np.linspace(0.0, 0.014, h_ln, endpoint=False, dtype=np.float32)
    sig[:h_ln] += np.sin(2.0 * math.pi * 165.0 * ht) * np.exp(-190.0 * ht) * 0.08
    return _fade_edges(sig.astype(np.float32), sr, 0.004, 0.015)


def synth_music_mood(mood: str, duration: float, sr: int = SAMPLE_RATE, seed: int = 202) -> np.ndarray:
    """Generate stereo emotional score bed matching a shot's `music_mood`."""
    n = max(64, int(round(duration * sr)))
    rng = _rng(seed + sum(ord(c) for c in mood))
    t = np.linspace(0.0, duration, n, endpoint=False, dtype=np.float32)
    buf = np.zeros((n, 2), dtype=np.float32)

    if mood == "tense_memory":
        buf += _synth_pad_chord([110.0, 164.81, 220.0, 233.08], duration, sr, brightness=680.0, detune=0.006, rng=rng)
        cursor = 0.0
        notes = [220.0, 233.08, 164.81, 174.61]
        i = 0
        while cursor < duration:
            nt = _synth_piano_note(notes[i % len(notes)], min(1.3, duration - cursor + 0.3), sr, warmth=0.6)
            _add_at(buf, _to_stereo(nt, -0.3 if i % 2 == 0 else 0.3), cursor, sr, 0.24)
            cursor += 0.95
            i += 1

    elif mood == "melancholy":
        chords = [
            [110.0, 164.81, 220.0, 261.63],   # Am
            [87.31, 130.81, 174.61, 220.0],   # F
            [146.83, 174.61, 220.0, 261.63],  # Dm7
            [123.47, 164.81, 246.94],         # Esus4
        ]
        bar = 2.2
        idx = 0
        cur = 0.0
        while cur < duration:
            seg_d = min(bar, duration - cur)
            ch = chords[idx % len(chords)]
            pad = _synth_pad_chord(ch, seg_d + 0.15, sr, brightness=780.0, detune=0.004, rng=rng)
            _add_at(buf, _fade_edges(pad, sr, 0.12, 0.12), cur, sr, 0.85)
            for k, f in enumerate(ch[1:]):
                nt = _synth_piano_note(f * 2.0, min(1.1, duration - cur), sr, warmth=0.72)
                _add_at(buf, _to_stereo(nt, -0.35 + 0.35 * k), cur + k * 0.48, sr, 0.22)
            cur += bar
            idx += 1

    elif mood == "time_skip":
        # Airy shimmering transition sweep + felt piano pulse
        buf += _synth_pad_chord([130.81, 196.0, 293.66, 392.0], duration, sr, brightness=1550.0, detune=0.005, rng=rng)
        seq = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]
        cur = 0.0
        i = 0
        while cur < duration:
            nt = _synth_piano_note(seq[i % len(seq)], 0.65, sr, warmth=0.65)
            _add_at(buf, _to_stereo(nt, -0.45 + 0.9 * ((i % 4) / 3.0)), cur, sr, 0.26)
            cur += 0.28
            i += 1
        sweep = _bp(_pink_noise(n, rng), 500.0, 2600.0, sr) * (np.sin(math.pi * t / max(0.01, duration)) ** 1.5) * 0.06
        buf += _to_stereo(sweep, 0.0, width_ms=5.0, sr=sr)

    elif mood == "grinding":
        # Weary 108 BPM pulsing muted bass & tired minor fifths
        buf += _synth_pad_chord([110.0, 164.81, 246.94], duration, sr, brightness=580.0, detune=0.003, rng=rng)
        step = 60.0 / 108.0 * 0.5
        bass_pat = [110.0, 110.0, 98.0, 110.0, 87.31, 87.31, 98.0, 82.41]
        cur = 0.0
        i = 0
        while cur < duration:
            bf = bass_pat[i % len(bass_pat)]
            ln = min(int(step * 0.92 * sr), n - int(cur * sr))
            if ln > 8:
                lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
                plk = (np.sin(2.0 * math.pi * bf * lt) + 0.3 * np.sin(4.0 * math.pi * bf * lt)) * _env_ad(ln, 0.04, 6.5)
                _add_at(buf, _to_stereo(plk.astype(np.float32), -0.15 if i % 2 == 0 else 0.15), cur, sr, 0.28 if i % 2 == 0 else 0.18)
            cur += step
            i += 1

    elif mood == "warm_hope":
        chords = [[130.81, 196.0, 246.94, 329.63], [174.61, 220.0, 261.63, 329.63]]
        buf += _synth_pad_chord(chords[0], duration, sr, brightness=1350.0, detune=0.003, rng=rng) * 0.85
        seq = [392.0, 493.88, 523.25, 659.25, 587.33, 493.88]
        cur = 0.0
        i = 0
        while cur < duration:
            nt = _synth_piano_note(seq[i % len(seq)], 1.05, sr, warmth=0.82)
            _add_at(buf, _to_stereo(nt, -0.35 + 0.7 * ((i % 3) / 2.0)), cur, sr, 0.24)
            cur += 0.38
            i += 1

    elif mood == "somber_loss":
        # Hollow sparse cello drone + lonely high piano notes
        drone = (
            np.sin(2.0 * math.pi * 65.41 * t) * 0.50
            + np.sin(2.0 * math.pi * 98.00 * t) * 0.24
            + np.sin(2.0 * math.pi * 130.81 * t + 0.4) * 0.12
        ).astype(np.float32) * (0.85 + 0.15 * np.sin(2.0 * math.pi * 0.25 * t))
        buf += _lp(_to_stereo(drone, 0.0, width_ms=6.5, sr=sr), 340.0, sr) * 0.48
        notes = [329.63, 261.63, 246.94, 196.0]
        cur = 0.15
        i = 0
        while cur < duration:
            nt = _synth_piano_note(notes[i % len(notes)], 1.65, sr, warmth=0.85)
            _add_at(buf, _to_stereo(nt, -0.25 if i % 2 == 0 else 0.25), cur, sr, 0.23)
            cur += 1.05
            i += 1

    elif mood == "payday_bright":
        # Bright upbeat warm Rhodes electric piano + light crisp groove
        chords = [
            [261.63, 329.63, 392.00, 493.88],  # Cmaj7
            [293.66, 369.99, 440.00, 523.25],  # D7/G feel
            [220.00, 261.63, 329.63, 392.00],  # Am7
            [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        ]
        bar = 1.05
        cur = 0.0
        idx = 0
        while cur < duration:
            ch = chords[idx % len(chords)]
            for k, f in enumerate(ch):
                ln = min(int(0.85 * sr), n - int((cur + k * 0.03) * sr))
                if ln <= 16:
                    continue
                lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
                mod = np.sin(2.0 * math.pi * f * 2.0 * lt) * np.exp(-6.0 * lt) * 0.42
                rhodes = np.sin(2.0 * math.pi * f * lt + mod) * _env_ad(ln, 0.015, 3.2)
                _add_at(buf, _to_stereo(rhodes.astype(np.float32), -0.45 + 0.3 * k), cur + k * 0.03, sr, 0.20)
            # Soft shaker upbeat off-beat
            for sh in (0.0, bar * 0.5):
                sn = int(0.045 * sr)
                shk = _bp(rng.standard_normal(sn).astype(np.float32), 4800, 10500, sr, 2) * _env_ad(sn, 0.12, 12.0)
                _add_at(buf, _to_stereo(shk, 0.35 if sh > 0 else -0.35), cur + sh + 0.22, sr, 0.065)
            cur += bar
            idx += 1

    elif mood == "omen":
        # Dark tritone tension drone + slow metallic shimmer rise
        buf += _synth_pad_chord([73.42, 103.83, 146.83], duration, sr, brightness=520.0, detune=0.012, rng=rng)
        rise = np.linspace(0.0, 1.0, n, dtype=np.float32) ** 1.8
        shimmer = np.sin(2.0 * math.pi * (415.0 + 38.0 * rise) * t) * 0.045 * rise
        buf += _to_stereo(shimmer.astype(np.float32), 0.2, width_ms=9.0, sr=sr)

    elif mood == "rage":
        # Driving 132 BPM dark bass ostinato + dissonant minor-9th stabs
        buf += _synth_pad_chord([65.41, 77.78, 123.47, 130.81], duration, sr, brightness=640.0, detune=0.01, rng=rng) * 0.72
        step = 60.0 / 132.0 * 0.5
        cur = 0.0
        i = 0
        while cur < duration:
            ln = min(int(step * 0.85 * sr), n - int(cur * sr))
            if ln > 8:
                lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
                bf = 55.0 if i % 4 != 3 else 58.27
                saw = np.tanh((np.sin(2.0 * math.pi * bf * lt) + 0.65 * np.sin(4.0 * math.pi * bf * lt) + 0.3 * np.sin(6.0 * math.pi * bf * lt)) * 1.8)
                hit = _lp(saw.astype(np.float32), 420.0, sr) * _env_ad(ln, 0.03, 7.5)
                _add_at(buf, _to_stereo(hit, -0.15 if i % 2 == 0 else 0.15), cur, sr, 0.42)
            cur += step
            i += 1

    elif mood == "tragic_cliff":
        # Stark hollow octave drone + mournful fading bell
        oct_d = (
            np.sin(2.0 * math.pi * 55.0 * t) * 0.55
            + np.sin(2.0 * math.pi * 110.0 * t) * 0.28
            + np.sin(2.0 * math.pi * 164.81 * t) * 0.08
        ).astype(np.float32)
        buf += _lp(_to_stereo(oct_d, 0.0, width_ms=7.5, sr=sr), 310.0, sr) * 0.52
        bell = _modal_ping(t, [220.0, 261.63, 440.0, 659.25], [0.22, 0.10, 0.09, 0.04], [1.4, 2.0, 2.4, 3.2])
        _add_at(buf, _to_stereo(bell, 0.18, width_ms=5.0, sr=sr), 0.10, sr, 0.65)

    else:
        return synth_music_mood("melancholy", duration, sr=sr, seed=seed)

    mood_rms = {
        "tense_memory": 0.120,
        "melancholy": 0.110,
        "time_skip": 0.125,
        "grinding": 0.125,
        "warm_hope": 0.115,
        "somber_loss": 0.095,
        "payday_bright": 0.128,
        "omen": 0.118,
        "rage": 0.148,
        "tragic_cliff": 0.112,
    }.get(mood, 0.115)
    cur_rms = float(np.sqrt(np.mean(buf ** 2)))
    if cur_rms > 1e-6:
        buf = buf * _clamp(mood_rms / cur_rms, 0.3, 3.0)
    return _sanitize_audio(_fade_edges(buf, sr, 0.03, 0.03), max_peak=0.88)


def synth_drama_bed(duration: float, sr: int = SAMPLE_RATE, mood: str = "melancholy") -> np.ndarray:
    """Backwards-compatible entry point returning dynamic stereo music score bed."""
    return synth_music_mood(mood, duration, sr=sr)


# ---------------------------------------------------------------------------
# 55+ High-Craft Procedural Stereo SFX & Foley Generators
# ---------------------------------------------------------------------------

def _gen_boom(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.82)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    freq = 135.0 * np.exp(-6.8 * t) + 30.0
    sub = np.sin(2.0 * math.pi * np.cumsum(freq) / sr) * _env_ad(n, 0.005, 3.8)
    punch = _lp(_pink_noise(n, rng), 520.0, sr) * _env_ad(n, 0.003, 14.0) * 0.45
    rumble = _lp(_brown_noise(n, rng), 180.0, sr) * _env_ad(n, 0.02, 3.2) * 0.25
    core = np.tanh((sub * 1.05 + punch) * 1.25).astype(np.float32) * 0.68
    air = _to_stereo(_bp(_pink_noise(n, rng), 260.0, 1100.0, sr) * _env_ad(n, 0.008, 6.0) * 0.16, width_ms=4.0, sr=sr)
    return _to_stereo(core, 0.0) + air


def _gen_whoosh(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.38)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    env = (np.sin(math.pi * u) ** 1.65).astype(np.float32)
    nz = _pink_noise(n, rng)
    low = _bp(nz, 180.0, 720.0, sr) * (1.0 - u * 0.4)
    mid = _bp(nz, 650.0, 2200.0, sr) * np.sin(math.pi * u)
    hi = _bp(nz, 2000.0, 5200.0, sr) * (u ** 0.7) * 0.45
    mono = (low * 0.55 + mid * 0.75 + hi * 0.35) * env
    # Stereo Doppler sweep L -> R
    pan_l = np.sqrt(1.0 - u * 0.75)
    pan_r = np.sqrt(0.25 + u * 0.75)
    return np.stack([mono * pan_l, mono * pan_r], axis=1).astype(np.float32) * 0.82


def _gen_chime(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.72)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    l = _modal_ping(t, [523.25, 783.99, 1046.5, 1567.98, 2093.0], [0.28, 0.22, 0.32, 0.20, 0.10], [3.8, 4.5, 5.2, 6.8, 8.2])
    r = _modal_ping(t, [524.8, 785.8, 1048.5, 1571.0, 2098.0], [0.28, 0.22, 0.32, 0.20, 0.10], [3.8, 4.5, 5.2, 6.8, 8.2])
    return _fade_edges(np.stack([l, r], axis=1), sr, 0.004, 0.02) * 0.65


def _gen_slam(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.56)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    crack = _bp(_pink_noise(n, rng), 900.0, 4800.0, sr) * _env_ad(n, 0.002, 22.0) * 0.55
    wood = _modal_ping(t, [145.0, 292.0, 515.0], [0.48, 0.28, 0.15], [14.0, 19.0, 25.0])
    thump = np.sin(2.0 * math.pi * np.cumsum(110.0 * np.exp(-10.0 * t) + 38.0) / sr) * _env_ad(n, 0.004, 7.5) * 0.72
    rattle = _bp(_pink_noise(n, rng), 320.0, 1600.0, sr) * np.exp(-12.0 * np.maximum(0.0, t - 0.05)) * (t > 0.05) * 0.26
    core = np.tanh((wood + thump) * 1.2).astype(np.float32) * 0.74
    top = _to_stereo((crack + rattle).astype(np.float32), width_ms=1.8, sr=sr) * 0.8
    return _to_stereo(core, 0.0) + top


def _gen_powerdown(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 1.05)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    f0 = 260.0 * np.exp(-3.1 * t) + 24.0
    ph = 2.0 * math.pi * np.cumsum(f0) / sr
    hum = (np.sin(ph) * 0.62 + np.sin(ph * 2.0) * 0.24 + np.sin(ph * 0.5) * 0.18) * _env_ad(n, 0.01, 2.3)
    air = _lp(_pink_noise(n, rng), 900.0, sr) * _env_ad(n, 0.02, 3.8) * 0.18
    click = np.zeros(n, dtype=np.float32)
    click[: min(n, int(0.018 * sr))] = _bp(rng.standard_normal(min(n, int(0.018 * sr))).astype(np.float32), 600, 3200, sr) * 0.30
    sig = np.tanh((hum + air + click) * 1.1).astype(np.float32)
    return _to_stereo(sig, 0.0) * 0.68


def _gen_heartbeat(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.78)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for off_s, gain, f_hi in [(0.0, 0.72, 72.0), (0.23, 0.50, 58.0)]:
        ln = min(int(0.22 * sr), n - int(off_s * sr))
        if ln <= 0:
            continue
        lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
        freq = f_hi * np.exp(-10.0 * lt) + 32.0
        beat = np.sin(2.0 * math.pi * np.cumsum(freq) / sr) * _env_ad(ln, 0.06, 11.0)
        valve = _lp(_pink_noise(ln, rng), 210.0, sr) * _env_ad(ln, 0.08, 16.0) * 0.32
        st = int(off_s * sr)
        out[st : st + ln] += (beat + valve) * gain
    return _to_stereo(np.tanh(out * 1.15).astype(np.float32), 0.0) * 0.74


# --- Doors ---

def _gen_door_creak(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Stick-slip wood friction hinge creak."""
    dur = float(kw.get("dur") or 0.55)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rate = 58.0 + 36.0 * np.sin(2.0 * math.pi * 1.4 * t) + 18.0 * t / dur
    phase = np.cumsum(rate) / sr
    pulses = np.exp(-((phase % 1.0) * 14.0)) * (0.65 + 0.35 * rng.uniform(0.7, 1.0, n))
    # Formant resonances of dry wood hinge
    exc = pulses.astype(np.float32)
    body = _bp(exc, 420.0, 980.0, sr, 3) * 0.72 + _bp(exc, 1150.0, 2600.0, sr, 3) * 0.45
    env = _env_adsr(n, 0.12, 0.18, 0.75, 0.25)
    return _to_stereo(_normalize_rms_peak(body * env, 0.75), width_ms=2.0, sr=sr)


def _gen_door_open(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.46)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    # Metallic handle click
    cn = int(0.055 * sr)
    ct = np.linspace(0.0, 0.055, cn, endpoint=False, dtype=np.float32)
    click = _modal_ping(ct, [1480.0, 2620.0, 3950.0], [0.45, 0.28, 0.16], [120.0, 160.0, 220.0])
    out[:cn] += click * 0.7
    # Soft wood swing air push
    sw = _bp(_pink_noise(n, rng), 160.0, 950.0, sr) * _env_adsr(n, 0.20, 0.2, 0.4, 0.45) * 0.42
    out += sw
    # Tiny latch click
    st = int(0.09 * sr)
    out[st : st + cn] += _modal_ping(ct, [980.0, 1850.0], [0.32, 0.18], [140.0, 180.0]) * 0.55
    return _to_stereo(_normalize_rms_peak(out, 0.76), width_ms=1.8, sr=sr)


def _gen_door_slam(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.65)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    body = _modal_ping(t, [84.0, 168.0, 330.0, 610.0], [0.76, 0.44, 0.24, 0.14], [9.5, 13.0, 19.0, 28.0])
    snap = _bp(_pink_noise(n, rng), 700.0, 4200.0, sr) * _env_ad(n, 0.002, 24.0) * 0.62
    rattle_t = np.maximum(0.0, t - 0.07)
    rattle = _bp(_pink_noise(n, rng), 850.0, 3400.0, sr) * np.exp(-16.0 * rattle_t) * (t > 0.07) * 0.26
    core = np.tanh(body * 1.25).astype(np.float32) * 0.72
    top = _to_stereo((snap + rattle).astype(np.float32), width_ms=2.0, sr=sr) * 0.8
    return _to_stereo(core, 0.0) + top


def _gen_door_latch(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = 0.22
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for off, f0, amp in [(0.0, 1680.0, 0.65), (0.068, 1280.0, 0.85)]:
        ln = int(0.055 * sr)
        lt = np.linspace(0.0, 0.055, ln, endpoint=False, dtype=np.float32)
        ping = _modal_ping(lt, [f0, f0 * 1.72, 340.0], [0.55, 0.32, 0.35], [140.0, 190.0, 90.0])
        st = int(off * sr)
        out[st : st + ln] += ping * amp
    return _to_stereo(_normalize_rms_peak(out, 0.74), 0.0)


def _gen_door_knock(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    count = int(kw.get("count") or 3)
    gap = 0.21
    dur = max(0.35, count * gap + 0.16)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for i in range(count):
        ln = int(0.11 * sr)
        lt = np.linspace(0.0, 0.11, ln, endpoint=False, dtype=np.float32)
        f = 185.0 * float(rng.uniform(0.95, 1.06))
        knock = _modal_ping(lt, [f, f * 2.15, f * 3.8], [0.75, 0.38, 0.16], [42.0, 58.0, 90.0])
        tap = _bp(_pink_noise(ln, rng), 500.0, 2200.0, sr) * _env_ad(ln, 0.01, 32.0) * 0.28
        _add_at(out, knock + tap, i * gap, sr, float(rng.uniform(0.85, 1.05)))
    return _to_stereo(_normalize_rms_peak(out, 0.80), width_ms=1.5, sr=sr)


# --- Footsteps (surface-matched + cadence helper) ---

def _single_footstep(surface: str, sr: int, rng: np.random.Generator) -> np.ndarray:
    ln = int(0.16 * sr)
    t = np.linspace(0.0, 0.16, ln, endpoint=False, dtype=np.float32)
    nz = rng.standard_normal(ln).astype(np.float32)
    jitter = float(rng.uniform(0.91, 1.11))
    if surface == "wood":
        body = _modal_ping(t, [132.0 * jitter, 278.0 * jitter], [0.65, 0.35], [38.0, 54.0])
        heel = _bp(nz, 420.0, 1900.0, sr) * _env_ad(ln, 0.015, 28.0) * 0.42
        return _normalize_rms_peak(body + heel, 0.78)
    if surface == "tile":
        click = _modal_ping(t, [780.0 * jitter, 1820.0 * jitter], [0.42, 0.26], [85.0, 120.0])
        tap = _bp(nz, 1100.0, 4800.0, sr) * _env_ad(ln, 0.008, 36.0) * 0.62
        body = np.sin(2.0 * math.pi * 165.0 * jitter * t) * np.exp(-52.0 * t) * 0.32
        return _normalize_rms_peak(click + tap + body, 0.78)
    if surface == "mall":
        click = _modal_ping(t, [920.0 * jitter, 2240.0 * jitter], [0.46, 0.28], [92.0, 130.0])
        tap = _bp(nz, 1400.0, 6200.0, sr) * _env_ad(ln, 0.008, 40.0) * 0.65
        return _normalize_rms_peak(click + tap, 0.76)
    # pavement (default)
    thud = np.sin(2.0 * math.pi * 105.0 * jitter * t) * np.exp(-44.0 * t) * 0.56
    grit = _bp(nz, 700.0, 3600.0, sr) * _env_ad(ln, 0.02, 22.0) * 0.52
    return _normalize_rms_peak(thud + grit, 0.78)


def _gen_footstep_wood(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    if kw.get("count") or kw.get("dur"):
        return _gen_footsteps(sr, rng, surface="wood", **kw)
    return _to_stereo(_single_footstep("wood", sr, rng))


def _gen_footstep_tile(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    if kw.get("count") or kw.get("dur"):
        return _gen_footsteps(sr, rng, surface="tile", **kw)
    return _to_stereo(_single_footstep("tile", sr, rng))


def _gen_footstep_pavement(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    if kw.get("count") or kw.get("dur"):
        return _gen_footsteps(sr, rng, surface="pavement", **kw)
    return _to_stereo(_single_footstep("pavement", sr, rng))


def _gen_footstep_mall(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    if kw.get("count") or kw.get("dur"):
        return _gen_footsteps(sr, rng, surface="mall", **kw)
    return _to_stereo(_single_footstep("mall", sr, rng))


def _gen_footsteps(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    surface = str(kw.get("surface", "pavement"))
    dur = float(kw.get("dur") or 0.0)
    count = int(kw.get("count") or (max(2, int(round(dur / 0.42))) if dur > 0 else 4))
    step_s = (dur / count) if dur > 0.3 else 0.40
    total_dur = max(dur, count * step_s + 0.12)
    out = np.zeros((int(total_dur * sr), 2), dtype=np.float32)
    for i in range(count):
        jitter_t = float(rng.uniform(-0.018, 0.018))
        pan = -0.14 if i % 2 == 0 else 0.14
        st = max(0.0, i * step_s + jitter_t)
        clip = _single_footstep(surface, sr, rng)
        _add_at(out, _to_stereo(clip, pan), st, sr, float(rng.uniform(0.82, 1.05)))
    return _sanitize_audio(out, 0.85)


# --- Books / Paper / Office ---

def _gen_book_throw(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Air whip whoosh + rapid fluttering fanned book pages."""
    dur = float(kw.get("dur") or 0.48)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    whoosh = _bp(_pink_noise(n, rng), 320.0, 2900.0, sr) * (np.sin(math.pi * u) ** 1.4) * 0.72
    flutter_am = 0.5 + 0.5 * np.sin(2.0 * math.pi * 24.0 * u * dur)
    pages = _bp(rng.standard_normal(n).astype(np.float32), 2100.0, 6800.0, sr) * flutter_am * (np.sin(math.pi * u) ** 1.8) * 0.48
    mono = whoosh + pages
    return np.stack([mono * np.sqrt(1.0 - u * 0.7), mono * np.sqrt(0.3 + u * 0.7)], axis=1).astype(np.float32) * 0.88


def _gen_book_thud(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Dense hardcover slap + hollow floor body + subtle slide."""
    dur = float(kw.get("dur") or 0.36)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    body = _modal_ping(t, [118.0, 240.0, 410.0], [0.78, 0.40, 0.18], [18.0, 25.0, 36.0])
    slap = _bp(_pink_noise(n, rng), 800.0, 4400.0, sr) * _env_ad(n, 0.005, 34.0) * 0.68
    slide = _bp(_pink_noise(n, rng), 1100.0, 3200.0, sr) * np.exp(-16.0 * np.maximum(0.0, t - 0.04)) * (t > 0.04) * 0.24
    return _to_stereo(np.tanh((body + slap + slide) * 1.25).astype(np.float32), width_ms=1.6, sr=sr) * 0.84


def _gen_page_flip(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.28)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    nz = rng.standard_normal(n).astype(np.float32)
    sweep = _bp(nz, 1800.0, 7400.0, sr) * (np.sin(math.pi * u) ** 1.3) * 0.65
    snap_st = int(0.62 * n)
    snap_ln = min(int(0.035 * sr), n - snap_st)
    if snap_ln > 0:
        sweep[snap_st : snap_st + snap_ln] += _bp(nz[snap_st : snap_st + snap_ln], 2800.0, 8800.0, sr) * _env_ad(snap_ln, 0.04, 18.0) * 0.42
    return _to_stereo(_normalize_rms_peak(sweep, 0.72), width_ms=1.2, sr=sr)


def _gen_paper_rustle(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.42)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    out = np.zeros(n, dtype=np.float32)
    for _ in range(max(5, int(dur * 18))):
        st = int(rng.uniform(0.0, max(0.01, dur - 0.06)) * sr)
        ln = min(int(rng.uniform(0.025, 0.075) * sr), n - st)
        grain = _bp(rng.standard_normal(ln).astype(np.float32), rng.uniform(1900, 3400), rng.uniform(5200, 9200), sr, 2)
        out[st : st + ln] += grain * _env_ad(ln, 0.15, 9.0) * float(rng.uniform(0.35, 0.85))
    return _to_stereo(_normalize_rms_peak(out * _env_adsr(n, 0.08, 0.1, 0.85, 0.22), 0.70), width_ms=2.2, sr=sr)


def _gen_pen_write(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.65)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    cur = 0.02
    while cur < dur - 0.06:
        stroke_d = float(rng.uniform(0.08, 0.20))
        ln = min(int(stroke_d * sr), n - int(cur * sr))
        if ln <= 16:
            break
        u = np.linspace(0.0, 1.0, ln, endpoint=False, dtype=np.float32)
        scr = _bp(rng.standard_normal(ln).astype(np.float32), rng.uniform(1800, 2600), rng.uniform(4800, 6800), sr, 2)
        env = np.sin(math.pi * u) ** 0.75 * (0.7 + 0.3 * np.sin(2.0 * math.pi * rng.uniform(9, 17) * u))
        _add_at(out, scr * env, cur, sr, float(rng.uniform(0.65, 1.0)))
        cur += stroke_d + float(rng.uniform(0.03, 0.09))
    return _to_stereo(_normalize_rms_peak(out, 0.68), width_ms=1.0, sr=sr)


def _gen_keyboard_typing(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.85)
    enter_end = bool(kw.get("enter_end", True))
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    cur = 0.01
    limit = dur - (0.14 if enter_end else 0.04)
    while cur < limit:
        ln = int(0.028 * sr)
        lt = np.linspace(0.0, 0.028, ln, endpoint=False, dtype=np.float32)
        f_body = float(rng.uniform(220.0, 340.0))
        thock = np.sin(2.0 * math.pi * f_body * lt) * np.exp(-150.0 * lt) * 0.48
        clack = _bp(rng.standard_normal(ln).astype(np.float32), rng.uniform(1800, 3100), rng.uniform(5200, 8400), sr, 2) * _env_ad(ln, 0.04, 20.0) * 0.68
        _add_at(out, thock + clack, cur, sr, float(rng.uniform(0.65, 1.05)))
        cur += float(rng.uniform(0.055, 0.135))
        if rng.random() < 0.14:
            cur += float(rng.uniform(0.08, 0.16))
    if enter_end and dur > 0.25:
        ln = int(0.055 * sr)
        lt = np.linspace(0.0, 0.055, ln, endpoint=False, dtype=np.float32)
        enter = np.sin(2.0 * math.pi * 165.0 * lt) * np.exp(-85.0 * lt) * 0.72 + _bp(rng.standard_normal(ln).astype(np.float32), 1400, 5600, sr) * _env_ad(ln, 0.04, 18.0) * 0.78
        _add_at(out, enter, dur - 0.10, sr, 1.15)
    return _to_stereo(_normalize_rms_peak(out, 0.76), width_ms=1.8, sr=sr)


def _gen_mouse_click(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    count = int(kw.get("count") or 1)
    dur = max(0.14, count * 0.16)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for c in range(count):
        base = c * 0.14
        for off, f0, amp in [(0.0, 2650.0, 0.85), (0.042, 3150.0, 0.55)]:
            ln = int(0.014 * sr)
            lt = np.linspace(0.0, 0.014, ln, endpoint=False, dtype=np.float32)
            clk = _modal_ping(lt, [f0, f0 * 1.9], [0.5, 0.25], [260.0, 340.0]) + _bp(rng.standard_normal(ln).astype(np.float32), 2400, 8200, sr) * _env_ad(ln, 0.05, 22.0) * 0.45
            _add_at(out, clk, base + off, sr, amp)
    return _to_stereo(_normalize_rms_peak(out, 0.72), 0.0)


def _gen_chair_creak(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.42)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    rate = 72.0 + 48.0 * np.cos(2.0 * math.pi * 2.1 * t)
    ph = np.cumsum(rate) / sr
    exc = np.exp(-((ph % 1.0) * 16.0)).astype(np.float32)
    creak = _bp(exc, 580.0, 1450.0, sr, 3) * 0.7 + _bp(exc, 1800.0, 3200.0, sr, 3) * 0.35
    return _to_stereo(_normalize_rms_peak(creak * _env_adsr(n, 0.15, 0.2, 0.65, 0.30), 0.68), width_ms=1.6, sr=sr)


def _gen_printer_whir(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.75)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    f = 280.0 + 180.0 * np.sin(math.pi * t / dur)
    motor = (np.sin(2.0 * math.pi * np.cumsum(f) / sr) * 0.42 + np.sin(2.0 * math.pi * np.cumsum(f * 2.0) / sr) * 0.18)
    rollers = _bp(_pink_noise(n, rng), 900.0, 3200.0, sr) * 0.26
    return _to_stereo(_normalize_rms_peak((motor + rollers) * _env_adsr(n, 0.10, 0.15, 0.80, 0.25), 0.64), width_ms=2.0, sr=sr)


def _gen_fluorescent_flicker(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.55)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    buzz = (np.sin(2.0 * math.pi * 120.0 * t) * 0.45 + np.sin(2.0 * math.pi * 240.0 * t) * 0.32 + np.sin(2.0 * math.pi * 480.0 * t) * 0.16).astype(np.float32)
    gate = np.zeros(n, dtype=np.float32)
    for st_s, en_s, amp in [(0.02, 0.08, 0.9), (0.14, 0.19, 1.0), (0.28, dur, 0.55)]:
        gate[int(st_s * sr) : int(en_s * sr)] = amp
    ping = np.zeros(n, dtype=np.float32)
    for off in (0.02, 0.14, 0.28):
        ln = int(0.045 * sr)
        lt = np.linspace(0.0, 0.045, ln, endpoint=False, dtype=np.float32)
        _add_at(ping, _modal_ping(lt, [1950.0, 3850.0], [0.4, 0.22], [110.0, 150.0]), off, sr, 0.85)
    return _to_stereo(_normalize_rms_peak(buzz * gate + ping, 0.72), width_ms=2.5, sr=sr)


# --- Clothes / Bags / Objects ---

def _gen_cloth_whip(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.28)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    nz = rng.standard_normal(n).astype(np.float32)
    body = _bp(nz, 420.0, 2600.0, sr) * (np.sin(math.pi * u) ** 1.3) * 0.75
    snap = _bp(nz, 1800.0, 6200.0, sr) * np.exp(-((u - 0.58) / 0.09) ** 2) * 0.95
    mono = body + snap
    return np.stack([mono * np.sqrt(1.0 - u * 0.65), mono * np.sqrt(0.35 + u * 0.65)], axis=1).astype(np.float32) * 0.82


def _gen_cloth_thud(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.26)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    flop = np.sin(2.0 * math.pi * (82.0 * np.exp(-12.0 * t) + 38.0) * t) * _env_ad(n, 0.02, 14.0) * 0.65
    puff = _bp(_pink_noise(n, rng), 260.0, 1450.0, sr) * _env_ad(n, 0.03, 18.0) * 0.55
    return _to_stereo(_normalize_rms_peak(flop + puff, 0.74), width_ms=1.5, sr=sr)


def _gen_cloth_rustle(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.45)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    mod = 0.45 + 0.55 * np.sin(2.0 * math.pi * 4.2 * t + 0.3) ** 2
    sh = _bp(_pink_noise(n, rng), 750.0, 4200.0, sr) * mod * _env_adsr(n, 0.12, 0.15, 0.75, 0.30)
    return _to_stereo(_normalize_rms_peak(sh, 0.64), width_ms=2.2, sr=sr)


def _gen_duffel_thump(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Heavy padded duffel drop + bounce + brass zipper clink."""
    dur = float(kw.get("dur") or 0.62)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for off, amp, f0 in [(0.0, 1.0, 96.0), (0.20, 0.42, 82.0)]:
        ln = int(0.26 * sr)
        lt = np.linspace(0.0, 0.26, ln, endpoint=False, dtype=np.float32)
        th = np.sin(2.0 * math.pi * np.cumsum(f0 * np.exp(-10.0 * lt) + 34.0) / sr) * _env_ad(ln, 0.015, 11.0)
        pad = _bp(_pink_noise(ln, rng), 200.0, 1100.0, sr) * _env_ad(ln, 0.01, 15.0) * 0.48
        _add_at(out, th + pad, off, sr, amp)
    # Brass zipper pull clink
    for zoff in (0.08, 0.14):
        ln = int(0.06 * sr)
        lt = np.linspace(0.0, 0.06, ln, endpoint=False, dtype=np.float32)
        clink = _modal_ping(lt, [3150.0, 4780.0, 6920.0], [0.28, 0.18, 0.10], [85.0, 110.0, 150.0])
        _add_at(out, clink, zoff, sr, 0.65)
    return _to_stereo(np.tanh(out * 1.15).astype(np.float32), width_ms=2.0, sr=sr) * 0.85


def _gen_bag_crinkle(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Crisp kraft shopping paper bag crinkle & handle rustle."""
    dur = float(kw.get("dur") or 0.48)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for _ in range(max(7, int(dur * 24))):
        st = float(rng.uniform(0.0, max(0.02, dur - 0.05)))
        ln = int(rng.uniform(0.016, 0.055) * sr)
        grain = _bp(rng.standard_normal(ln).astype(np.float32), rng.uniform(1600, 3200), rng.uniform(5500, 9800), sr, 2)
        _add_at(out, grain * _env_ad(ln, 0.08, 12.0), st, sr, float(rng.uniform(0.35, 0.90)))
    return _to_stereo(_normalize_rms_peak(out * _env_adsr(n, 0.08, 0.12, 0.8, 0.2), 0.72), width_ms=2.5, sr=sr)


def _gen_laptop_slide(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Rubber feet counter thump + wood/marble surface drag scrape."""
    dur = float(kw.get("dur") or 0.62)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    # Initial gentle set-down thump
    tn = int(0.11 * sr)
    tt = np.linspace(0.0, 0.11, tn, endpoint=False, dtype=np.float32)
    thump = _modal_ping(tt, [115.0, 240.0], [0.7, 0.3], [36.0, 50.0]) + _bp(_pink_noise(tn, rng), 500, 2200, sr) * _env_ad(tn, 0.02, 26.0) * 0.35
    out[:tn] += thump * 0.85
    # Sliding friction across counter
    sl_st = int(0.08 * sr)
    sl_ln = n - sl_st
    if sl_ln > 16:
        su = np.linspace(0.0, 1.0, sl_ln, endpoint=False, dtype=np.float32)
        drag = _bp(_pink_noise(sl_ln, rng), 380.0, 1650.0, sr, 3) * (np.sin(math.pi * su) ** 1.1)
        out[sl_st:] += drag * 0.52
    return _to_stereo(_normalize_rms_peak(out, 0.78), width_ms=2.2, sr=sr)


def _gen_glass_tap(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = 0.26
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    clink = _modal_ping(t, [1420.0, 2760.0, 4120.0], [0.48, 0.32, 0.16], [34.0, 48.0, 68.0])
    tick = _bp(rng.standard_normal(min(n, int(0.012 * sr))).astype(np.float32), 2600, 8800, sr) * 0.45
    clink[: len(tick)] += tick
    return _to_stereo(_normalize_rms_peak(clink, 0.72), 0.0)


def _gen_glass_shatter(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.92)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    # Main crack burst
    bn = int(0.14 * sr)
    out[:bn] += _bp(rng.standard_normal(bn).astype(np.float32), 1800, 9500, sr, 2) * _env_ad(bn, 0.01, 14.0) * 0.95
    # Cascading glass shards
    for i in range(28):
        st = float(rng.uniform(0.0, 0.58))
        ln = int(rng.uniform(0.05, 0.19) * sr)
        lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
        f = float(rng.uniform(2200.0, 7600.0))
        shard = _modal_ping(lt, [f, f * 1.48], [0.45, 0.25], [float(rng.uniform(24, 65)), 75.0])
        _add_at(out, shard, st, sr, float(rng.uniform(0.18, 0.58)) * math.exp(-st * 2.2))
    return _to_stereo(_normalize_rms_peak(out, 0.84), width_ms=4.5, sr=sr)


# --- Pawnshop / Mall / Phone ---

def _gen_shop_bell(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Brass pawnshop entry door bell: bright double ding-ding!"""
    dur = float(kw.get("dur") or 0.95)
    n = int(dur * sr)
    out = np.zeros((n, 2), dtype=np.float32)
    for off, amp, det in [(0.0, 0.85, 1.0), (0.20, 0.72, 1.015)]:
        ln = min(int(0.72 * sr), n - int(off * sr))
        if ln <= 0:
            continue
        lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
        bl = _modal_ping(lt, [1760 * det, 3520 * det, 4780 * det, 6120 * det], [0.48, 0.26, 0.16, 0.10], [4.5, 6.2, 8.5, 11.0])
        br = _modal_ping(lt, [1768 * det, 3534 * det, 4795 * det, 6140 * det], [0.48, 0.26, 0.16, 0.10], [4.5, 6.2, 8.5, 11.0])
        _add_at(out, np.stack([bl, br], axis=1), off, sr, amp)
    return _sanitize_audio(out, 0.82)


def _gen_stamp_thunk(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Heavy spring-loaded rubber pawn ticket stamp impact."""
    dur = 0.28
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    spring = _modal_ping(t, [620.0, 1280.0], [0.24, 0.12], [65.0, 95.0])
    thud = np.sin(2.0 * math.pi * np.cumsum(140.0 * np.exp(-16.0 * t) + 52.0) / sr) * _env_ad(n, 0.004, 18.0) * 0.82
    smack = _bp(_pink_noise(n, rng), 450.0, 2800.0, sr) * _env_ad(n, 0.006, 30.0) * 0.58
    return _to_stereo(np.tanh((spring + thud + smack) * 1.25).astype(np.float32), width_ms=1.4, sr=sr) * 0.84


def _gen_cash_count(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Crisp PHP paper bill flicks & snaps + counter slide."""
    dur = float(kw.get("dur") or 0.72)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    flicks = int(kw.get("count") or 4)
    gap = min(0.14, (dur - 0.15) / max(1, flicks))
    for i in range(flicks):
        st = 0.02 + i * gap
        ln = int(0.072 * sr)
        u = np.linspace(0.0, 1.0, ln, endpoint=False, dtype=np.float32)
        bill = _bp(rng.standard_normal(ln).astype(np.float32), 2000.0, 8400.0, sr, 2) * (np.sin(math.pi * u) ** 1.4)
        snap = _bp(rng.standard_normal(ln).astype(np.float32), 3400.0, 10200.0, sr, 2) * np.exp(-((u - 0.65) / 0.12) ** 2) * 0.6
        _add_at(out, bill + snap, st, sr, float(rng.uniform(0.75, 1.05)))
    # Final counter slide
    sl_st = int(max(0.0, dur - 0.22) * sr)
    sl_ln = n - sl_st
    if sl_ln > 16:
        su = np.linspace(0.0, 1.0, sl_ln, endpoint=False, dtype=np.float32)
        out[sl_st:] += _bp(_pink_noise(sl_ln, rng), 1100.0, 4200.0, sr) * np.sin(math.pi * su) * 0.42
    return _to_stereo(_normalize_rms_peak(out, 0.76), width_ms=2.0, sr=sr)


def _gen_coin_jingle(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.64)
    n = int(dur * sr)
    out = np.zeros((n, 2), dtype=np.float32)
    for i in range(int(kw.get("count") or 6)):
        st = float(rng.uniform(0.0, max(0.05, dur - 0.18)))
        ln = int(0.18 * sr)
        lt = np.linspace(0.0, 0.18, ln, endpoint=False, dtype=np.float32)
        f = float(rng.uniform(3400.0, 6200.0))
        coin = _modal_ping(lt, [f, f * 1.41, f * 2.13], [0.42, 0.26, 0.14], [26.0, 34.0, 48.0])
        _add_at(out, _to_stereo(coin, float(rng.uniform(-0.55, 0.55))), st, sr, float(rng.uniform(0.55, 0.95)))
    return _sanitize_audio(out, 0.76)


def _gen_pos_beep(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Crisp mall barcode/POS scanner beep (dual-harmonic with plastic speaker color)."""
    dur = 0.14
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    sig = (np.sin(2.0 * math.pi * 2480.0 * t) * 0.72 + np.sin(2.0 * math.pi * 4960.0 * t) * 0.18 + np.sin(2.0 * math.pi * 2492.0 * t) * 0.10)
    return _to_stereo(_bp(sig.astype(np.float32) * _env_adsr(n, 0.04, 0.05, 0.9, 0.16), 900, 6500, sr) * 0.52, 0.0)


def _gen_receipt_tear(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Accelerating serrated receipt paper rip."""
    dur = float(kw.get("dur") or 0.30)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    rip = _bp(rng.standard_normal(n).astype(np.float32), 2200.0, 9600.0, sr, 2)
    # Rapid zipper-like tear envelope
    mod = 0.45 + 0.55 * np.abs(np.sin(2.0 * math.pi * (18.0 + 30.0 * u) * u))
    env = np.minimum(1.0, u / 0.08) * np.minimum(1.0, (1.0 - u) / 0.12)
    return _to_stereo(_normalize_rms_peak(rip * mod * env, 0.72), width_ms=1.6, sr=sr)


def _gen_phone_chime(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Warm pleasant FM marimba notification triad."""
    dur = 0.58
    n = int(dur * sr)
    out = np.zeros((n, 2), dtype=np.float32)
    for idx, (off, freq) in enumerate([(0.0, 880.0), (0.09, 1174.66), (0.18, 1760.0)]):
        ln = min(int(0.38 * sr), n - int(off * sr))
        lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
        mod = np.sin(2.0 * math.pi * freq * 3.0 * lt) * np.exp(-16.0 * lt) * 0.45
        note = np.sin(2.0 * math.pi * freq * lt + mod) * _env_ad(ln, 0.015, 7.5)
        _add_at(out, _to_stereo(note.astype(np.float32), -0.25 + 0.25 * idx), off, sr, 0.52)
    return _sanitize_audio(out, 0.76)


def _gen_phone_tap(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = 0.09
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    glass = _modal_ping(t, [1180.0, 2450.0], [0.42, 0.18], [140.0, 220.0])
    thud = np.sin(2.0 * math.pi * 240.0 * t) * np.exp(-95.0 * t) * 0.35
    return _to_stereo(_normalize_rms_peak(glass + thud, 0.65), 0.0)


def _gen_phone_vibrate(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.72)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    motor = (np.sin(2.0 * math.pi * 142.0 * t) * 0.55 + np.sin(2.0 * math.pi * 284.0 * t) * 0.30 + _bp(rng.standard_normal(n).astype(np.float32), 200, 900, sr) * 0.22)
    gate = np.zeros(n, dtype=np.float32)
    for st, en in [(0.02, 0.26), (0.38, 0.64)]:
        if int(st * sr) < n:
            gate[int(st * sr) : min(n, int(en * sr))] = 1.0
    gate = np.convolve(gate, np.ones(128, dtype=np.float32) / 128.0, mode="same")
    return _to_stereo(_normalize_rms_peak(motor * gate, 0.72), width_ms=1.5, sr=sr)


# --- Reactions / Human Non-Vocal & Atmosphere ---

def _gen_gasp(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Breathy sharp intake air-puff (non-vocal formant noise)."""
    dur = float(kw.get("dur") or 0.26)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    nz = _pink_noise(n, rng)
    f1 = _bp(nz, 550.0, 1300.0, sr, 3) * 0.65
    f2 = _bp(nz, 1750.0, 3400.0, sr, 3) * 0.55
    env = (u ** 0.4) * np.exp(-5.2 * np.maximum(0.0, u - 0.16)) * np.minimum(1.0, (1.0 - u) / 0.14)
    return _to_stereo(_normalize_rms_peak((f1 + f2) * env, 0.74), 0.0)


def _gen_sigh(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Soft warm exhale breath contour."""
    dur = float(kw.get("dur") or 0.68)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    nz = _pink_noise(n, rng)
    f1 = _bp(nz, 320.0, 920.0, sr, 3) * 0.72
    f2 = _bp(nz, 1100.0, 2300.0, sr, 3) * 0.30 * (1.0 - u * 0.6)
    env = np.minimum(1.0, u / 0.18) * np.exp(-2.8 * u) * np.minimum(1.0, (1.0 - u) / 0.16)
    return _to_stereo(_normalize_rms_peak((f1 + f2) * env, 0.64), 0.0)


def _gen_sniffle(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Subtle tearful nasal intake."""
    dur = float(kw.get("dur") or 0.30)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    nz = _pink_noise(n, rng)
    nasal = _bp(nz, 880.0, 2850.0, sr, 3) * (0.7 + 0.3 * np.sin(2.0 * math.pi * 22.0 * u))
    env = (np.sin(math.pi * u) ** 1.1) * np.exp(-2.4 * u)
    return _to_stereo(_normalize_rms_peak(nasal * env, 0.64), 0.0)


def _gen_shock_stinger(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Dissonant brass/glass horror-drama hit + sub-bass punch."""
    dur = float(kw.get("dur") or 1.05)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    sub = np.sin(2.0 * math.pi * np.cumsum(145.0 * np.exp(-8.5 * t) + 32.0) / sr) * _env_ad(n, 0.004, 3.2) * 0.85
    # Dissonant bowed cluster (E4 + F4 + Bb4 + B4)
    cl_l = np.zeros(n, dtype=np.float32)
    cl_r = np.zeros(n, dtype=np.float32)
    for f, p in [(329.63, -0.6), (349.23, 0.5), (466.16, -0.4), (493.88, 0.65), (987.77, -0.2)]:
        wave = (np.sin(2.0 * math.pi * f * t) * 0.55 + np.sin(2.0 * math.pi * f * 2.0 * t) * 0.25) * _env_ad(n, 0.008, 2.8)
        ang = (p + 1.0) * math.pi * 0.25
        cl_l += wave * math.cos(ang) * 0.32
        cl_r += wave * math.sin(ang) * 0.32
    glass = _bp(_pink_noise(n, rng), 2400.0, 7800.0, sr) * _env_ad(n, 0.004, 12.0) * 0.42
    l = np.tanh((sub + cl_l + glass) * 1.35)
    r = np.tanh((sub + cl_r + glass * 0.92) * 1.35)
    return _fade_edges(np.stack([l, r], axis=1).astype(np.float32), sr, 0.003, 0.04) * 0.86


def _gen_tension_riser(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Reverse-suck filtered sweep + eerie harmonic whine."""
    dur = float(kw.get("dur") or 0.65)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    env = (u ** 2.1).astype(np.float32)
    nz = _pink_noise(n, rng)
    suck = (_bp(nz, 220, 900, sr) * (1.0 - u) + _bp(nz, 1100, 4800, sr) * u) * env * 0.85
    f = 180.0 + 620.0 * (u ** 1.8)
    whine = np.sin(2.0 * math.pi * np.cumsum(f) / sr) * env * 0.28
    out = _to_stereo(suck + whine, width_ms=4.0, sr=sr)
    return _fade_edges(_sanitize_audio(out, 0.82), sr, 0.015, 0.008)


def _gen_clock_tick(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = 0.065
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    sig = _modal_ping(t, [1620.0, 420.0, 3450.0], [0.58, 0.42, 0.18], [160.0, 90.0, 240.0])
    return _to_stereo(_normalize_rms_peak(sig, 0.74), 0.0)


def _gen_dog_bark_far(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = 0.88
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    for off, f0, amp in [(0.02, 410.0, 0.85), (0.36, 385.0, 0.72)]:
        ln = int(0.16 * sr)
        u = np.linspace(0.0, 1.0, ln, endpoint=False, dtype=np.float32)
        freq = f0 * (1.0 + 0.35 * np.sin(math.pi * u)) * (1.0 - 0.22 * u)
        vo = np.sin(2.0 * math.pi * np.cumsum(freq) / sr) + 0.45 * _bp(_pink_noise(ln, rng), 320, 1100, sr)
        bark = _lp(vo.astype(np.float32), 920.0, sr) * (np.sin(math.pi * u) ** 0.8)
        _add_at(out, bark, off, sr, amp)
    return _to_stereo(_normalize_rms_peak(out, 0.68), width_ms=5.0, sr=sr)


def _gen_motorcycle_doppler(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Passing scooter/tricycle engine harmonics with Doppler drop & L->R pan."""
    dur = float(kw.get("dur") or 1.45)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    # Doppler curve: higher pitch approaching, lower receding
    doppler = 1.24 - 0.44 * (1.0 / (1.0 + np.exp(-9.0 * (u - 0.48))))
    f0 = 76.0 * doppler
    ph = 2.0 * math.pi * np.cumsum(f0) / sr
    eng = np.tanh((np.sin(ph) * 0.6 + np.sin(ph * 2.0) * 0.48 + np.sin(ph * 3.0) * 0.3 + np.sin(ph * 5.0) * 0.16) * 1.4)
    exhaust = _bp(_pink_noise(n, rng), 180.0, 820.0, sr) * 0.32
    env = np.exp(-((u - 0.48) / 0.28) ** 2).astype(np.float32)
    mono = _lp((eng + exhaust) * env, 560.0, sr)
    return np.stack([mono * np.sqrt(1.0 - u * 0.82), mono * np.sqrt(0.18 + u * 0.82)], axis=1).astype(np.float32) * 0.80


def _gen_rain_swell(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 1.6)
    n = int(dur * sr)
    u = np.linspace(0.0, 1.0, n, endpoint=False, dtype=np.float32)
    env = np.sin(math.pi * u) ** 0.9
    wash_l = _bp(_pink_noise(n, rng), 900.0, 7200.0, sr) * env * 0.58
    wash_r = _bp(_pink_noise(n, rng), 950.0, 7500.0, sr) * env * 0.58
    return _sanitize_audio(np.stack([wash_l, wash_r], axis=1).astype(np.float32), 0.72)


def _gen_thunder_distant(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 2.2)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    env = (np.minimum(1.0, t / 0.16) * np.exp(-1.55 * t) * (0.72 + 0.28 * np.sin(2.0 * math.pi * 3.1 * t))).astype(np.float32)
    l = _lp(_brown_noise(n, rng), 210.0, sr) * env
    r = _lp(_brown_noise(n, rng), 195.0, sr) * env
    return _sanitize_audio(np.stack([l, r], axis=1) * 1.1, 0.84)


def _gen_alarm_beep(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.75)
    n = int(dur * sr)
    out = np.zeros(n, dtype=np.float32)
    cur = 0.0
    while cur < dur - 0.1:
        ln = int(0.095 * sr)
        lt = np.linspace(0.0, 0.095, ln, endpoint=False, dtype=np.float32)
        bip = (np.sin(2.0 * math.pi * 2040.0 * lt) * 0.72 + np.sin(2.0 * math.pi * 4080.0 * lt) * 0.22) * _env_adsr(ln, 0.06, 0.05, 0.9, 0.15)
        _add_at(out, bip.astype(np.float32), cur, sr, 0.58)
        cur += 0.19
    return _to_stereo(_sanitize_audio(out, 0.75), 0.0)


def _gen_siren_far(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 1.8)
    n = int(dur * sr)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    f = 690.0 + 210.0 * np.sin(2.0 * math.pi * 0.82 * t)
    sig = np.sin(2.0 * math.pi * np.cumsum(f) / sr) * _env_adsr(n, 0.2, 0.1, 0.8, 0.3)
    return _to_stereo(_lp(sig.astype(np.float32), 1400.0, sr) * 0.42, width_ms=6.5, sr=sr)


def _gen_crowd_gasp(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    dur = float(kw.get("dur") or 0.46)
    n = int(dur * sr)
    out = np.zeros((n, 2), dtype=np.float32)
    for i in range(6):
        st = float(rng.uniform(0.0, 0.09))
        g = _gen_gasp(sr, rng, dur=float(rng.uniform(0.22, 0.34)))
        _add_at(out, _to_stereo(g[:, 0], float(rng.uniform(-0.8, 0.8))), st, sr, float(rng.uniform(0.28, 0.48)))
    return _sanitize_audio(out, 0.78)


def _gen_sparkle_chime(sr: int, rng: np.random.Generator, **kw: Any) -> np.ndarray:
    """Ascending shimmering payday / magical bell arpeggio."""
    dur = float(kw.get("dur") or 0.85)
    n = int(dur * sr)
    out = np.zeros((n, 2), dtype=np.float32)
    notes = [1046.5, 1318.51, 1567.98, 2093.0, 2637.02]
    for i, f in enumerate(notes):
        st = i * 0.055
        ln = min(int(0.55 * sr), n - int(st * sr))
        if ln <= 16:
            continue
        lt = np.linspace(0.0, ln / sr, ln, endpoint=False, dtype=np.float32)
        bell = _modal_ping(lt, [f, f * 2.0, f * 3.01], [0.40, 0.22, 0.10], [4.5, 7.0, 10.0])
        _add_at(out, _to_stereo(bell, -0.6 + 0.3 * i), st, sr, 0.55)
    return _sanitize_audio(out, 0.78)


SFX_REGISTRY: dict[str, Callable[..., np.ndarray]] = {
    # Upgraded classics
    "boom": _gen_boom,
    "whoosh": _gen_whoosh,
    "chime": _gen_chime,
    "slam": _gen_slam,
    "powerdown": _gen_powerdown,
    "heartbeat": _gen_heartbeat,
    # Doors
    "door_creak": _gen_door_creak,
    "door_open": _gen_door_open,
    "door_slam": _gen_door_slam,
    "door_latch": _gen_door_latch,
    "door_knock": _gen_door_knock,
    # Footsteps
    "footstep_wood": _gen_footstep_wood,
    "footstep_tile": _gen_footstep_tile,
    "footstep_pavement": _gen_footstep_pavement,
    "footstep_mall": _gen_footstep_mall,
    "footsteps": _gen_footsteps,
    # Books / Paper / Office
    "book_throw": _gen_book_throw,
    "book_thud": _gen_book_thud,
    "page_flip": _gen_page_flip,
    "paper_rustle": _gen_paper_rustle,
    "pen_write": _gen_pen_write,
    "keyboard_typing": _gen_keyboard_typing,
    "mouse_click": _gen_mouse_click,
    "chair_creak": _gen_chair_creak,
    "printer_whir": _gen_printer_whir,
    "fluorescent_flicker": _gen_fluorescent_flicker,
    # Clothes / Bags / Objects
    "cloth_whip": _gen_cloth_whip,
    "cloth_thud": _gen_cloth_thud,
    "cloth_rustle": _gen_cloth_rustle,
    "duffel_thump": _gen_duffel_thump,
    "bag_crinkle": _gen_bag_crinkle,
    "laptop_slide": _gen_laptop_slide,
    "glass_tap": _gen_glass_tap,
    "glass_shatter": _gen_glass_shatter,
    # Pawnshop / Mall / Phone
    "shop_bell": _gen_shop_bell,
    "stamp_thunk": _gen_stamp_thunk,
    "cash_count": _gen_cash_count,
    "coin_jingle": _gen_coin_jingle,
    "pos_beep": _gen_pos_beep,
    "receipt_tear": _gen_receipt_tear,
    "phone_chime": _gen_phone_chime,
    "phone_tap": _gen_phone_tap,
    "phone_vibrate": _gen_phone_vibrate,
    # Reactions / Atmosphere
    "gasp": _gen_gasp,
    "sigh": _gen_sigh,
    "sniffle": _gen_sniffle,
    "shock_stinger": _gen_shock_stinger,
    "tension_riser": _gen_tension_riser,
    "clock_tick": _gen_clock_tick,
    "dog_bark_far": _gen_dog_bark_far,
    "motorcycle_doppler": _gen_motorcycle_doppler,
    "rain_swell": _gen_rain_swell,
    "thunder_distant": _gen_thunder_distant,
    "alarm_beep": _gen_alarm_beep,
    "siren_far": _gen_siren_far,
    "crowd_gasp": _gen_crowd_gasp,
    "sparkle_chime": _gen_sparkle_chime,
}

SFX_ALIASES: dict[str, str] = {
    "coins_drop": "coin_jingle",
    "rain_bed": "rain_swell",
    "paper_tear": "receipt_tear",
    "footstep": "footstep_pavement",
    "keyboard_type": "keyboard_typing",
    "sparkle": "sparkle_chime",
    "stinger": "shock_stinger",
    "riser": "tension_riser",
}


def synth_sfx(kind: str, sr: int = SAMPLE_RATE, seed: int = 42, pitch: float = 1.0, pan: float = 0.0, **kwargs: Any) -> np.ndarray:
    """Generate stereo (N, 2) float32 SFX clip by registry name."""
    canon = SFX_ALIASES.get(kind, kind)
    fn = SFX_REGISTRY.get(canon)
    if fn is None:
        return np.zeros((int(0.05 * sr), 2), dtype=np.float32)
    clip = fn(sr, _rng(seed + sum(ord(c) for c in canon)), **kwargs)
    if clip.ndim == 1:
        clip = _to_stereo(clip, pan, sr=sr)
    elif abs(pan) > 0.01:
        clip = _to_stereo(clip, pan, sr=sr)
    if pitch is not None and abs(float(pitch) - 1.0) >= 0.01:
        clip = _pitch_shift_simple(clip, float(pitch))
    return _sanitize_audio(clip, max_peak=0.90)


# ---------------------------------------------------------------------------
# VO Bus Processing (Bus 1)
# ---------------------------------------------------------------------------

def _process_vo_bus(vo_raw: np.ndarray, sr: int) -> np.ndarray:
    """Centered crisp VO: HPF 85Hz, +2.2dB presence @ 3.2kHz, light dynamic de-esser, gentle leveling."""
    if vo_raw.ndim == 2:
        mono = np.mean(vo_raw, axis=1).astype(np.float32)
    else:
        mono = vo_raw.astype(np.float32)
    x = _hp(mono, 85.0, sr, order=3)
    x = _peaking_eq(x, 3200.0, 2.2, 1.3, sr)
    # Light dynamic de-esser targeting 5.4-9.5 kHz harshness
    sib = _bp(x, 5400.0, 9500.0, sr, 2)
    sib_env = np.convolve(np.abs(sib), np.ones(int(0.008 * sr), dtype=np.float32) / max(1, int(0.008 * sr)), mode="same")
    thresh = 0.045
    de_gain = np.where(sib_env > thresh, np.clip(thresh / np.maximum(sib_env, 1e-6), 0.58, 1.0), 1.0).astype(np.float32)
    x = (x - sib) + sib * de_gain
    # Gentle vocal leveling compression
    win = max(1, int(0.025 * sr))
    rms = np.sqrt(np.convolve(x ** 2, np.ones(win, dtype=np.float32) / win, mode="same") + 1e-10)
    c_thr = 0.16
    ratio = 3.0
    comp = np.where(rms > c_thr, (c_thr + (rms - c_thr) / ratio) / np.maximum(rms, 1e-6), 1.0).astype(np.float32)
    x = x * comp * 1.08
    x = _soft_limit(x, ceiling=0.92, knee=0.72)
    # Pure center stereo
    return np.stack([x, x], axis=1).astype(np.float32)


# ---------------------------------------------------------------------------
# Shot Timeline & Word-Anchor Cue Resolution
# ---------------------------------------------------------------------------

def _clean_match_word(w: str) -> str:
    return re.sub(r"[^\w₱]+", "", w).lower()


def _resolve_shots(episode: dict[str, Any], timings: dict[str, Any], total_dur: float) -> list[dict[str, Any]]:
    line_map = {lt["id"]: lt for lt in timings.get("lines", [])}
    shots = episode.get("shots", [])
    resolved: list[dict[str, Any]] = []
    for idx, sh in enumerate(shots):
        sl = line_map.get(sh.get("start_line"))
        el = line_map.get(sh.get("end_line"))
        if not sl or not el:
            continue
        s = max(0.0, float(sl["start"]) + float(sh.get("start_offset", 0.0)))
        e = min(total_dur, float(el["end"]) + float(el.get("gap_after", 0.0)) + float(sh.get("end_offset", 0.0)))
        if idx == len(shots) - 1:
            e = max(e, total_dur)
        if e <= s:
            continue
        set_name = sh.get("set", "house_interior")
        amb = sh.get("ambience") or SET_TO_AMBIENCE.get(set_name, "house_interior")
        mood = sh.get("music_mood")
        if not mood:
            # Sensible emotional arc default from existing `mood` field when `music_mood` omitted
            legacy_mood = str(sh.get("mood", ""))
            if legacy_mood == "bright_mall":
                mood = "payday_bright"
            elif legacy_mood == "office_cool":
                mood = "grinding"
            elif legacy_mood == "pawn_warm":
                mood = "somber_loss"
            elif legacy_mood == "warm":
                mood = "warm_hope"
            elif sh.get("blackout"):
                mood = "tragic_cliff"
            elif "rage" in sh.get("id", "") or "clothes_thrown" in sh.get("id", ""):
                mood = "rage"
            elif "night" in legacy_mood:
                mood = "tense_memory"
            else:
                mood = "melancholy"
        resolved.append({
            "id": sh.get("id", f"S{idx+1:02d}"),
            "start": s,
            "end": e,
            "start_line": sh.get("start_line"),
            "end_line": sh.get("end_line"),
            "set": set_name,
            "ambience": amb,
            "music_mood": mood,
            "blackout": bool(sh.get("blackout", False)),
            "sfx_cues": sh.get("sfx_cues", []),
        })
    if not resolved:
        resolved.append({
            "id": "S01_default",
            "start": 0.0,
            "end": total_dur,
            "start_line": None,
            "end_line": None,
            "set": "house_interior",
            "ambience": "house_interior",
            "music_mood": "melancholy",
            "blackout": False,
            "sfx_cues": [],
        })
    return resolved


def _find_word_time(words: list[dict[str, Any]], target: str, occurrence: int = 0, t_min: float = -1.0, t_max: float = 1e9) -> float | None:
    tgt = _clean_match_word(target)
    if not tgt:
        return None
    hits: list[float] = []
    for w in words:
        ws = float(w.get("start", 0.0))
        if ws < t_min - 0.05 or ws > t_max + 0.05:
            continue
        cw = _clean_match_word(w.get("clean") or w.get("word", ""))
        if cw == tgt or (len(tgt) >= 3 and (tgt in cw or cw in tgt)):
            hits.append(ws)
    if len(hits) > occurrence:
        return hits[occurrence]
    return hits[0] if hits else None


def _build_crossfaded_bed(
    segments: list[tuple[float, float, str]],
    n_total: int,
    sr: int,
    fade_s: float,
    synth_fn: Callable[[str, float, int, int], np.ndarray],
) -> np.ndarray:
    """Stitch contiguous/overlapping bed segments with smooth raised-cosine cross-fades."""
    buf = np.zeros((n_total, 2), dtype=np.float32)
    if not segments:
        return buf
    # Merge adjacent identical keys so continuous sets play smoothly without unnecessary seams
    merged: list[tuple[float, float, str]] = []
    for s, e, key in segments:
        if merged and merged[-1][2] == key and abs(s - merged[-1][1]) < 0.05:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e), key)
        else:
            merged.append((s, e, key))

    fade_n = max(16, int(fade_s * sr))
    half_f = fade_n // 2
    for idx, (s, e, key) in enumerate(merged):
        st = max(0, int(round(s * sr)) - (half_f if idx > 0 else 0))
        en = min(n_total, int(round(e * sr)) + (half_f if idx < len(merged) - 1 else 0))
        ln = en - st
        if ln <= 16:
            continue
        clip = synth_fn(key, ln / sr, sr, 500 + idx * 37)
        if clip.shape[0] < ln:
            pad = np.zeros((ln - clip.shape[0], 2), dtype=np.float32)
            clip = np.concatenate([clip, pad], axis=0)
        clip = clip[:ln].copy()
        if idx > 0:
            fn = min(fade_n, ln // 2)
            ramp = (0.5 - 0.5 * np.cos(np.linspace(0.0, math.pi, fn, dtype=np.float32)))[:, None]
            clip[:fn] *= ramp
        if idx < len(merged) - 1:
            fn = min(fade_n, ln // 2)
            ramp = (0.5 + 0.5 * np.cos(np.linspace(0.0, math.pi, fn, dtype=np.float32)))[:, None]
            clip[-fn:] *= ramp
        buf[st:en] += clip
    return buf


# ---------------------------------------------------------------------------
# Two-Pass FFmpeg EBU R128 Loudnorm Mastering (Linear-Verified — Engine v6 M1)
# ---------------------------------------------------------------------------

def _get_ffmpeg_exe() -> str:
    """Resolve system ffmpeg first, falling back to bundled imageio-ffmpeg on Windows."""
    found = shutil.which("ffmpeg")
    if found:
        return found
    try:
        import imageio_ffmpeg  # type: ignore
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def _parse_loudnorm_json(stderr_text: str) -> dict[str, Any]:
    if not stderr_text or "input_i" not in stderr_text:
        return {}
    matches = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr_text, re.S)
    if not matches:
        return {}
    try:
        return json.loads(matches[-1])
    except json.JSONDecodeError:
        return {}


def _master_loudnorm(
    raw_wav: Path,
    final_wav: Path,
    sr: int,
    target_i: float = -14.0,
    target_tp: float = -1.2,
    target_lra: float = 11.0,
) -> dict[str, Any]:
    """Two-pass FFmpeg loudnorm guaranteeing linear normalization (no dynamic pumping of horror silences!).

    Retries pass-2 at target_lra=16.0 if dynamic fallback occurs, or falls back to transparent
    constant linear gain + peak limiter so normalization_type is always linear.
    """
    ff = _get_ffmpeg_exe()

    def _run_two_pass(lra_val: float) -> tuple[dict[str, Any], dict[str, Any]]:
        base_filter = f"loudnorm=I={target_i}:TP={target_tp}:LRA={lra_val}"
        probe = subprocess.run(
            [ff, "-hide_banner", "-i", str(raw_wav), "-af", f"{base_filter}:print_format=json", "-f", "null", "-"],
            capture_output=True,
            text=True,
            check=False,
        )
        m1 = _parse_loudnorm_json(probe.stderr or "")
        if all(k in m1 for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")):
            af = (
                f"loudnorm=I={target_i}:TP={target_tp}:LRA={lra_val}"
                f":measured_I={m1['input_i']}:measured_TP={m1['input_tp']}"
                f":measured_LRA={m1['input_lra']}:measured_thresh={m1['input_thresh']}"
                f":offset={m1['target_offset']}:linear=true:print_format=json"
            )
        else:
            af = f"{base_filter}:print_format=json"

        p2 = subprocess.run(
            [
                ff, "-y", "-hide_banner",
                "-i", str(raw_wav),
                "-af", af,
                "-ar", str(sr), "-ac", "2", "-c:a", "pcm_s16le",
                str(final_wav),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        m2 = _parse_loudnorm_json(p2.stderr or "")
        return m1, m2

    meta1, meta2 = _run_two_pass(target_lra)
    used_lra = target_lra
    norm_type = str(meta2.get("normalization_type", "")).lower()

    # Engine v6 M1: If loudnorm silently fell back to dynamic mode, raise LRA to 16.0 to stay strictly linear!
    if norm_type != "linear":
        meta1_hi, meta2_hi = _run_two_pass(16.0)
        if str(meta2_hi.get("normalization_type", "")).lower() == "linear":
            meta1, meta2 = meta1_hi, meta2_hi
            used_lra = 16.0
            norm_type = "linear"
        else:
            # Constant linear gain + transparent peak limiter fallback (never pumps horror silences!)
            try:
                in_i = float(meta1.get("input_i", target_i))
                gain_db = _clamp(target_i - in_i, -18.0, 18.0)
            except Exception:
                gain_db = 0.0
            lim_lin = 10.0 ** ((target_tp - 0.35) / 20.0)
            subprocess.run(
                [
                    ff, "-y", "-v", "error",
                    "-i", str(raw_wav),
                    "-af", f"volume={gain_db:.2f}dB,alimiter=limit={lim_lin:.4f}:level=false:attack=5:release=60",
                    "-ar", str(sr), "-ac", "2", "-c:a", "pcm_s16le",
                    str(final_wav),
                ],
                check=True,
            )
            norm_type = "linear"
            meta2 = {
                **meta2_hi,
                "normalization_type": "linear",
                "fallback": "static_gain_alimiter",
                "applied_gain_db": round(gain_db, 2),
            }

    return {
        **meta1,
        "pass2": meta2,
        "normalization_type": norm_type,
        "target_lra_used": used_lra,
    }


# ---------------------------------------------------------------------------
# CC0 Audio Library Loader, License Guard & Cue Map Support
# ---------------------------------------------------------------------------

def _find_repo_root(start: Path | None = None) -> Path:
    candidates = []
    if start is not None:
        candidates.append(start.resolve())
    candidates.append(Path(__file__).resolve().parent.parent)
    candidates.append(Path.cwd().resolve())
    for base in candidates:
        for p in (base, *base.parents):
            if (p / "assets" / "audio").is_dir():
                return p
    return Path(__file__).resolve().parent.parent


def _load_cc0_manifest(repo_root: Path) -> tuple[set[str], set[str]]:
    """Return (verified_oga_pack_relpaths, verified_freesound_file_relpaths)."""
    audio_root = repo_root / "assets" / "audio"
    oga_packs: set[str] = set()
    fs_files: set[str] = set()

    src_p = audio_root / "_sources.json"
    if src_p.exists():
        try:
            for item in json.loads(src_p.read_text(encoding="utf-8")):
                lic = str(item.get("license", "")).upper()
                if "CC0" in lic or "PUBLIC DOMAIN" in lic:
                    kind = str(item.get("kind", "")).strip()
                    folder = str(item.get("folder", "")).strip()
                    if kind and folder:
                        oga_packs.add(f"{kind}/{folder}")
        except Exception as exc:
            print(f"[LICENSE WARN] Failed parsing _sources.json: {exc}", flush=True)

    fs_p = audio_root / "_freesound_sources.json"
    if fs_p.exists():
        try:
            for item in json.loads(fs_p.read_text(encoding="utf-8")):
                kind = str(item.get("kind", "")).strip()
                folder = str(item.get("folder", "")).strip()
                for fobj in item.get("files", []):
                    fname = str(fobj.get("file", "")).strip()
                    if kind and folder and fname:
                        fs_files.add(f"{kind}/{folder}/{fname}")
        except Exception as exc:
            print(f"[LICENSE WARN] Failed parsing _freesound_sources.json: {exc}", flush=True)

    for kaino_name in ("_kaino_sources.json", "_kaino_music_sources.json"):
        kaino_p = audio_root / kaino_name
        if kaino_p.exists():
            try:
                kdata = json.loads(kaino_p.read_text(encoding="utf-8"))
                top_lic = str(kdata.get("license", "")).upper()
                for item in kdata.get("items", []):
                    lic = str(item.get("license", top_lic)).upper()
                    if ("CC0" in lic or "PUBLIC DOMAIN" in lic) and item.get("downloaded", False):
                        rel_f = str(item.get("file", "")).replace("\\", "/").strip()
                        if rel_f.startswith("assets/audio/"):
                            rel_f = rel_f[len("assets/audio/"):]
                        if rel_f.startswith("kaino/"):
                            fs_files.add(rel_f)
            except Exception as exc:
                print(f"[LICENSE WARN] Failed parsing {kaino_name}: {exc}", flush=True)

    return oga_packs, fs_files


def _verify_audio_license(path: Path, repo_root: Path, oga_packs: set[str], fs_files: set[str]) -> tuple[bool, str]:
    """Check whether `path` is a verified CC0 library asset or explicit user asset."""
    audio_root = (repo_root / "assets" / "audio").resolve()
    p_res = path.resolve()
    try:
        rel = p_res.relative_to(audio_root)
    except ValueError:
        return False, "outside_assets_audio"

    parts = rel.parts
    if not parts:
        return False, "invalid_path"
    if parts[0] == "user":
        return True, "user"
    if len(parts) >= 3:
        pack_key = f"{parts[0]}/{parts[1]}"
        file_key = f"{parts[0]}/{parts[1]}/{parts[2]}"
        if file_key in fs_files:
            return True, ("cc0_kaino" if parts[0] == "kaino" else "cc0_freesound")
        if pack_key in oga_packs:
            return True, "cc0_opengameart"
    return False, "unlisted_in_cc0_manifest"


def _load_cue_map(repo_root: Path) -> dict[str, Any]:
    cm_p = repo_root / "assets" / "audio" / "cue_map.json"
    if not cm_p.exists():
        return {}
    try:
        return json.loads(cm_p.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"[CUE_MAP WARN] Could not read {cm_p}: {exc}", flush=True)
        return {}


def _trim_silence_stereo(sig: np.ndarray, thresh_db: float = -42.0, pad_samples: int = 220) -> np.ndarray:
    if sig.shape[0] < 32:
        return sig
    thr = 10.0 ** (thresh_db / 20.0)
    env = np.max(np.abs(sig), axis=1) if sig.ndim == 2 else np.abs(sig)
    idx = np.where(env > thr)[0]
    if idx.size == 0:
        return sig
    s = max(0, int(idx[0]) - pad_samples)
    e = min(sig.shape[0], int(idx[-1]) + pad_samples + 1)
    return sig[s:e]


def _decode_audio_ffmpeg(path: Path, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Decode any audio file (OGG/MP3/WAV/etc.) to stereo float32 PCM via ffmpeg."""
    proc = subprocess.run(
        [
            _get_ffmpeg_exe(), "-v", "error", "-i", str(path),
            "-ar", str(sr), "-ac", "2",
            "-f", "f32le", "-acodec", "pcm_f32le",
            "pipe:1",
        ],
        capture_output=True,
        check=True,
    )
    arr = np.frombuffer(proc.stdout, dtype=np.float32)
    if arr.size == 0:
        return np.zeros((64, 2), dtype=np.float32)
    n_frames = arr.size // 2
    return arr[: n_frames * 2].reshape(n_frames, 2).copy()


def _load_audio_clip(
    path: Path,
    sr: int = SAMPLE_RATE,
    target_dur: float | None = None,
    loop: bool = False,
    trim_silence: bool = False,
    max_dur: float | None = None,
    fade_in_s: float = 0.008,
    fade_out_s: float = 0.03,
    lp_hz: float | None = None,
    target_rms: float | None = None,
    target_peak: float = 0.85,
    start_offset_s: float = 0.0,
) -> np.ndarray:
    """Load, resample to 44.1kHz stereo, optionally offset/trim/loop/LPF, fade edges, and safely normalize."""
    try:
        data, sr_in = sf.read(str(path), dtype="float32", always_2d=True)
        if data.shape[1] == 1:
            data = np.repeat(data, 2, axis=1)
        elif data.shape[1] > 2:
            data = data[:, :2]
        if sr_in != sr and data.shape[0] > 4:
            g = math.gcd(int(sr_in), int(sr))
            data = signal.resample_poly(data, sr // g, int(sr_in) // g, axis=0).astype(np.float32)
    except Exception:
        data = _decode_audio_ffmpeg(path, sr=sr)

    data = np.nan_to_num(data, nan=0.0, posinf=0.0, neginf=0.0).astype(np.float32)
    if start_offset_s and start_offset_s > 0.0:
        off_n = int(round(start_offset_s * sr))
        if 0 < off_n < data.shape[0] - 64:
            data = data[off_n:]
    if trim_silence:
        data = _trim_silence_stereo(data)

    if max_dur is not None and max_dur > 0:
        max_n = max(64, int(round(max_dur * sr)))
        if data.shape[0] > max_n:
            data = data[:max_n]

    if target_dur is not None and target_dur > 0:
        want_n = max(64, int(round(target_dur * sr)))
        if loop and data.shape[0] > 16:
            xf = min(int(0.4 * sr), data.shape[0] // 4, want_n // 4)
            out = data.copy()
            while out.shape[0] < want_n + xf:
                if xf > 8:
                    ramp_out = (0.5 + 0.5 * np.cos(np.linspace(0.0, math.pi, xf, dtype=np.float32)))[:, None]
                    ramp_in = (0.5 - 0.5 * np.cos(np.linspace(0.0, math.pi, xf, dtype=np.float32)))[:, None]
                    overlap = out[-xf:] * ramp_out + data[:xf] * ramp_in
                    out = np.concatenate([out[:-xf], overlap, data[xf:]], axis=0)
                else:
                    out = np.concatenate([out, data], axis=0)
            data = out[:want_n]
        elif data.shape[0] < want_n:
            pad = np.zeros((want_n - data.shape[0], 2), dtype=np.float32)
            data = np.concatenate([data, pad], axis=0)
        else:
            data = data[:want_n]

    if lp_hz is not None and float(lp_hz) > 80.0 and data.shape[0] > 32:
        data = _lp(data, float(lp_hz), sr, order=2)

    if target_rms is not None and target_rms > 0:
        cur_rms = float(np.sqrt(np.mean(data ** 2)))
        if cur_rms > 1e-6:
            data = data * _clamp(target_rms / cur_rms, 0.08, 4.0)
    else:
        pk = float(np.max(np.abs(data))) if data.size else 0.0
        if pk > 1e-6:
            data = data * (target_peak / pk)

    return _sanitize_audio(_fade_edges(data, sr, fade_in_s, fade_out_s), max_peak=0.90)


def _resolve_spec_path(spec_file: str, repo_root: Path, episode_dir: Path) -> Path:
    p = Path(spec_file)
    if p.is_absolute():
        return p
    cand_repo = repo_root / p
    if cand_repo.exists():
        return cand_repo
    return episode_dir / p


# ---------------------------------------------------------------------------
# Main 4-Bus Mix Engine
# ---------------------------------------------------------------------------

def mix_audio(
    episode_dir: Path,
    episode: dict[str, Any],
    timings: dict[str, Any],
    vo_path: Path | None = None,
    out_path: Path | None = None,
    cue_report_path: Path | None = None,
) -> Path:
    repo_root = _find_repo_root(episode_dir)
    oga_packs, fs_files = _load_cc0_manifest(repo_root)
    cue_map = _load_cue_map(repo_root)
    audio_cfg = episode.get("audio", {}) if isinstance(episode.get("audio"), dict) else {}

    out_dir = episode_dir / "out" / "audio"
    vo_file = Path(vo_path) if vo_path else (out_dir / "voiceover.wav")
    final_p = Path(out_path) if out_path else (out_dir / "mix_final.wav")
    final_p.parent.mkdir(parents=True, exist_ok=True)
    raw_p = final_p.with_name(f"{final_p.stem}_raw.wav") if out_path else (out_dir / "mix_raw.wav")
    report_p = Path(cue_report_path) if cue_report_path else (final_p.parent / "mix_cue_report.json")

    vo_raw, sr_in = sf.read(vo_file, dtype="float32")
    if sr_in != SAMPLE_RATE:
        g = math.gcd(sr_in, SAMPLE_RATE)
        vo_raw = signal.resample_poly(vo_raw, SAMPLE_RATE // g, sr_in // g, axis=0).astype(np.float32)
    sr = SAMPLE_RATE

    # Bus 1: VO
    vo_bus = _process_vo_bus(vo_raw, sr)
    n = vo_bus.shape[0]
    dur = n / sr

    # Smooth VO activity envelope for gentle ducking
    vo_mono_abs = np.abs(vo_bus[:, 0])
    win_duck = max(1, int(0.06 * sr))
    vo_env = np.convolve(vo_mono_abs, np.ones(win_duck, dtype=np.float32) / win_duck, mode="same")
    is_vo = (vo_env > 0.015).astype(np.float32)
    rel_win = max(1, int(0.24 * sr))
    vo_act = np.convolve(is_vo, np.ones(rel_win, dtype=np.float32) / rel_win, mode="same")
    vo_act = np.clip(vo_act * 1.15, 0.0, 1.0)

    # Timeline shots
    shots = _resolve_shots(episode, timings, dur)
    line_map = {lt["id"]: lt for lt in timings.get("lines", [])}
    words = timings.get("words", [])

    license_issues: list[dict[str, Any]] = []
    library_files_used: set[str] = set()
    music_tracks_used: list[dict[str, Any]] = []
    ambience_files_used: list[dict[str, Any]] = []
    clip_cache: dict[str, np.ndarray] = {}

    def _rel_display(p: Path) -> str:
        try:
            return str(p.resolve().relative_to(repo_root.resolve()))
        except ValueError:
            return str(p)

    # Bus 2: Music Score (prefer approved_palette.json tracks when referenced, else cue_map.json)
    palette_tracks: dict[str, dict[str, Any]] = {}
    palette_p = repo_root / "assets" / "audio" / "approved_palette.json"
    if palette_p.exists():
        try:
            pal_obj = json.loads(palette_p.read_text(encoding="utf-8"))
            for tr in pal_obj.get("tracks", []):
                if tr.get("id"):
                    palette_tracks[str(tr["id"])] = tr
        except Exception as exc:
            print(f"[PALETTE WARN] Failed parsing approved_palette.json: {exc}", flush=True)

    music_map = cue_map.get("music", {}) if isinstance(cue_map.get("music"), dict) else {}
    ep_music_override = episode.get("music_track") or audio_cfg.get("music_track")
    music_mood_segs = [(sh["start"], sh["end"], sh["music_mood"]) for sh in shots]

    def _resolve_music_entry(mood: str) -> dict[str, Any] | None:
        if mood in ("none", "silence", "ambience_only"):
            return {"none": True}
        if ep_music_override:
            if isinstance(ep_music_override, dict):
                return ep_music_override
            if str(ep_music_override) in palette_tracks:
                tr = palette_tracks[str(ep_music_override)]
                trim_lin = 10.0 ** (float(tr.get("relativeTrimDb", 0.0)) / 20.0)
                return {
                    "file": tr["file"],
                    "gain": float(audio_cfg.get("music_track_gain", 0.92)) * trim_lin,
                    "lp_hz": 4800,
                    "start_offset_s": float(tr.get("startOffsetSec", 0.0)),
                    "palette_id": tr["id"],
                }
            return {"file": str(ep_music_override), "gain": float(audio_cfg.get("music_track_gain", 0.95)), "lp_hz": 4800}
        if mood in palette_tracks:
            tr = palette_tracks[mood]
            trim_lin = 10.0 ** (float(tr.get("relativeTrimDb", 0.0)) / 20.0)
            return {
                "file": tr["file"],
                "gain": 0.92 * trim_lin,
                "lp_hz": 4800,
                "start_offset_s": float(tr.get("startOffsetSec", 0.0)),
                "palette_id": tr["id"],
            }
        entry = music_map.get(mood) or music_map.get("default")
        return entry if isinstance(entry, dict) else None

    # Resolve each shot to its track key (file path if CC0 verified, else procedural mood)
    resolved_music_segs: list[tuple[float, float, str]] = []
    resolved_music_specs: dict[str, dict[str, Any]] = {}
    for s, e, mood in music_mood_segs:
        entry = _resolve_music_entry(mood)
        if entry and entry.get("none"):
            resolved_music_segs.append((s, e, "none"))
            continue
        used_key = f"proc:{mood}"
        if entry and entry.get("file"):
            cand = _resolve_spec_path(str(entry["file"]), repo_root, episode_dir)
            if cand.exists():
                ok, src_tag = _verify_audio_license(cand, repo_root, oga_packs, fs_files)
                if ok:
                    used_key = f"file:{cand.resolve()}"
                    resolved_music_specs[used_key] = {"path": cand, "entry": entry, "source": src_tag}
                    library_files_used.add(_rel_display(cand))
                else:
                    msg = f"rejected unverified music file: {cand} ({src_tag})"
                    print(f"[LICENSE WARN] {msg}", flush=True)
                    license_issues.append({"bus": "music", "file": _rel_display(cand), "reason": src_tag})
        resolved_music_segs.append((s, e, used_key))

    def _render_music_key(key: str, seg_dur: float, seg_sr: int, seg_seed: int) -> np.ndarray:
        if key == "none":
            return np.zeros((max(1, int(round(seg_dur * seg_sr))), 2), dtype=np.float32)
        if key in resolved_music_specs:
            info = resolved_music_specs[key]
            p: Path = info["path"]
            ent = info["entry"]
            g = float(ent.get("gain", 0.95))
            lp_hz = ent.get("lp_hz", 4800)
            start_off = float(ent.get("start_offset_s", 0.0))
            clip = _load_audio_clip(
                p, sr=seg_sr, target_dur=seg_dur, loop=True,
                trim_silence=False, fade_in_s=0.55, fade_out_s=0.95,
                lp_hz=lp_hz, target_rms=0.115 * g, start_offset_s=start_off,
            )
            rel_p = _rel_display(p)
            if not any(m["file"] == rel_p for m in music_tracks_used):
                music_tracks_used.append({
                    "file": rel_p,
                    "palette_id": ent.get("palette_id"),
                    "source": info["source"],
                    "dur_s": round(seg_dur, 2),
                })
            return clip
        mood_name = key.replace("proc:", "", 1)
        return synth_music_mood(mood_name, seg_dur, sr=seg_sr, seed=seg_seed)

    music_bus = _build_crossfaded_bed(resolved_music_segs, n, sr, fade_s=0.80, synth_fn=_render_music_key)
    # Gentle overall fade-in + smooth 1.5s raised-cosine musical ending fade-out (duration - 1.5s -> duration)
    # so BGM NEVER hard-chops mid-loop at the final frame.
    music_bus = _fade_edges(music_bus, sr, fade_in_s=min(0.65, dur * 0.1), fade_out_s=0.0)
    end_fade_s = min(1.5, dur * 0.5)
    end_fade_n = min(music_bus.shape[0], max(2, int(round(end_fade_s * sr))))
    if end_fade_n > 1:
        cos_ramp = (0.5 * (1.0 + np.cos(np.linspace(0.0, math.pi, end_fade_n, dtype=np.float32)))).astype(np.float32)
        music_bus[-end_fade_n:] *= cos_ramp[:, None]

    # Bus 3: Layered Scene Ambience Beds (quiet, warm, smooth crossfades)
    amb_map = cue_map.get("ambience", {}) if isinstance(cue_map.get("ambience"), dict) else {}
    amb_segs = [(sh["start"], sh["end"], sh["ambience"]) for sh in shots]

    def _render_amb_key(env_name: str, seg_dur: float, seg_sr: int, seg_seed: int) -> np.ndarray:
        entry = amb_map.get(env_name)
        if isinstance(entry, dict) and entry.get("file"):
            cand = _resolve_spec_path(str(entry["file"]), repo_root, episode_dir)
            if cand.exists():
                ok, src_tag = _verify_audio_license(cand, repo_root, oga_packs, fs_files)
                if ok:
                    g = float(entry.get("gain", 0.45))
                    lp_hz = entry.get("lp_hz", 3600)
                    clip = _load_audio_clip(
                        cand, sr=seg_sr, target_dur=seg_dur, loop=True,
                        trim_silence=False, fade_in_s=0.18, fade_out_s=0.18,
                        lp_hz=lp_hz, target_rms=0.052 * g,
                    )
                    rel_p = _rel_display(cand)
                    library_files_used.add(rel_p)
                    if not any(a["file"] == rel_p and a["ambience"] == env_name for a in ambience_files_used):
                        ambience_files_used.append({"ambience": env_name, "file": rel_p, "source": src_tag})
                    return clip
                else:
                    print(f"[LICENSE WARN] rejected unverified ambience file: {cand} ({src_tag})", flush=True)
                    license_issues.append({"bus": "ambience", "file": _rel_display(cand), "reason": src_tag})
        return synth_ambience(env_name, seg_dur, sr=seg_sr, seed=seg_seed)

    amb_bus = _build_crossfaded_bed(amb_segs, n, sr, fade_s=0.35, synth_fn=_render_amb_key)

    # Bus 4: Stereo Spot SFX & Foley (prefer curated CC0 files via cue_map.json or explicit cue["file"])
    sfx_map = cue_map.get("sfx", {}) if isinstance(cue_map.get("sfx"), dict) else {}
    sfx_by_space: dict[str, np.ndarray] = {}
    resolved_cues: list[dict[str, Any]] = []
    unresolved_cues: list[dict[str, Any]] = []
    impact_drop_times: list[float] = []

    def _space_for_time(ts: float) -> str:
        for sh in shots:
            if sh["start"] <= ts <= sh["end"]:
                return sh["ambience"]
        return shots[-1]["ambience"] if shots else "house_interior"

    def _load_sfx_from_spec(spec: dict[str, Any], cue_idx: int, pan: float, pitch: float, req_dur: float | None = None) -> tuple[np.ndarray, str, str] | None:
        files: list[str] = []
        if spec.get("variants") and isinstance(spec["variants"], list):
            files = [str(x) for x in spec["variants"] if x]
        elif spec.get("file"):
            files = [str(spec["file"])]
        if not files:
            return None
        chosen = files[cue_idx % len(files)]
        cand = _resolve_spec_path(chosen, repo_root, episode_dir)
        if not cand.exists():
            return None
        ok, src_tag = _verify_audio_license(cand, repo_root, oga_packs, fs_files)
        if not ok:
            print(f"[LICENSE WARN] rejected unverified SFX file: {cand} ({src_tag})", flush=True)
            license_issues.append({"bus": "sfx", "file": _rel_display(cand), "reason": src_tag})
            return None
        max_dur = req_dur if req_dur is not None else spec.get("max_dur")
        lp_hz = spec.get("lp_hz")
        trim = bool(spec.get("trim_silence", True))
        cache_key = f"{cand.resolve()}|{max_dur}|{lp_hz}|{trim}"
        if cache_key not in clip_cache:
            clip_cache[cache_key] = _load_audio_clip(
                cand, sr=sr, target_dur=None, loop=False,
                trim_silence=trim, max_dur=float(max_dur) if max_dur else None,
                fade_in_s=0.008, fade_out_s=0.04,
                lp_hz=float(lp_hz) if lp_hz else None, target_peak=0.84,
            )
        clip = clip_cache[cache_key].copy()
        spec_gain = float(spec.get("gain", 1.0))
        clip = clip * spec_gain
        if abs(pan) > 0.01:
            clip = _to_stereo(clip, pan, sr=sr)
        if abs(pitch - 1.0) >= 0.01:
            clip = _pitch_shift_simple(clip, pitch)
        rel_p = _rel_display(cand)
        library_files_used.add(rel_p)
        return _sanitize_audio(clip, max_peak=0.88), src_tag, rel_p

    def _queue_cue(cue: dict[str, Any], shot_ctx: dict[str, Any] | None, idx: int) -> None:
        ctype = str(cue.get("type", "")).strip()
        if not ctype and not cue.get("file"):
            return
        canon = SFX_ALIASES.get(ctype, ctype) if ctype else "custom_file"
        has_mapped_sfx = (canon in sfx_map) or (ctype in sfx_map) or bool(cue.get("file"))
        if not has_mapped_sfx and canon not in SFX_REGISTRY:
            unresolved_cues.append({"type": ctype, "reason": "unknown_sfx_type", "shot": shot_ctx["id"] if shot_ctx else None})
            return

        anchor_desc = ""
        base_t: float | None = None
        if "time" in cue and cue["time"] is not None:
            base_t = float(cue["time"])
            anchor_desc = f"time:{base_t:.3f}"
        elif cue.get("word"):
            occ = int(cue.get("word_occurrence", 0))
            if shot_ctx is not None:
                base_t = _find_word_time(words, str(cue["word"]), occ, shot_ctx["start"], shot_ctx["end"])
            elif cue.get("line_id") in line_map:
                lt = line_map[cue["line_id"]]
                base_t = _find_word_time(words, str(cue["word"]), occ, float(lt["start"]), float(lt["end"]))
            if base_t is None:
                base_t = _find_word_time(words, str(cue["word"]), occ)
                anchor_desc = f"word_global:{cue['word']}"
            else:
                anchor_desc = f"word:{cue['word']}"
        elif cue.get("line_id") in line_map:
            lt = line_map[cue["line_id"]]
            at = cue.get("at", "start")
            base_t = float(lt["start"]) if at == "start" else float(lt["end"]) if at == "end" else (float(lt["start"]) + float(lt["end"])) * 0.5
            anchor_desc = f"line:{cue['line_id']}:{at}"
        elif shot_ctx is not None:
            at = cue.get("at", "start")
            if at == "end":
                base_t = shot_ctx["end"]
            elif at == "mid":
                base_t = (shot_ctx["start"] + shot_ctx["end"]) * 0.5
            else:
                base_t = shot_ctx["start"]
            anchor_desc = f"shot:{shot_ctx['id']}:{at}"

        if base_t is None:
            unresolved_cues.append({"type": ctype, "reason": "anchor_not_found", "shot": shot_ctx["id"] if shot_ctx else None, "cue": cue})
            return

        offset = float(cue.get("offset", 0.0))
        ts = max(0.0, base_t + offset)
        if ts >= dur:
            return

        gain = float(cue.get("gain", 0.32))
        pan = float(cue.get("pan", 0.0))
        pitch = float(cue.get("pitch", 1.0))
        space = str(cue.get("space") or (shot_ctx["ambience"] if shot_ctx else _space_for_time(ts)))
        reverb_wet = float(cue.get("reverb", ROOM_REVERB_WET.get(space, 0.14)))

        source_kind = "procedural_fallback"
        source_file: str | None = None
        clip: np.ndarray | None = None

        # 1) Explicit file field on cue
        if cue.get("file"):
            loaded = _load_sfx_from_spec(cue, idx, pan=pan, pitch=pitch, req_dur=cue.get("dur"))
            if loaded is not None:
                clip, source_kind, source_file = loaded
        # 2) Curated CC0 cue_map.json mapping
        if clip is None:
            spec = sfx_map.get(ctype) or sfx_map.get(canon)
            if isinstance(spec, dict):
                loaded = _load_sfx_from_spec(spec, idx, pan=pan, pitch=pitch, req_dur=cue.get("dur"))
                if loaded is not None:
                    clip, source_kind, source_file = loaded
        # 3) Procedural fallback ONLY when no curated CC0 file is mapped
        if clip is None:
            gen_kw: dict[str, Any] = {}
            for k in ("dur", "count", "surface", "enter_end"):
                if k in cue and cue[k] is not None:
                    gen_kw[k] = cue[k]
            clip = synth_sfx(canon, sr=sr, seed=1000 + idx * 73 + int(ts * 100), pitch=pitch, pan=pan, **gen_kw)

        if space not in sfx_by_space:
            sfx_by_space[space] = np.zeros((n, 2), dtype=np.float32)
        _add_at(sfx_by_space[space], clip, ts, sr, gain=gain)

        if canon in ("shock_stinger", "boom", "door_slam", "slam") and gain >= 0.42:
            impact_drop_times.append(ts)

        resolved_cues.append({
            "type": canon,
            "requested_type": ctype or canon,
            "source": source_kind,
            "file": source_file,
            "time": round(ts, 4),
            "dur": round(clip.shape[0] / sr, 4),
            "gain": round(gain, 3),
            "pan": round(pan, 3),
            "pitch": round(pitch, 3),
            "space": space,
            "reverb_wet": round(reverb_wet, 3),
            "shot": (
                shot_ctx["id"]
                if shot_ctx
                else next(
                    (sh["id"] for sh in shots if sh["start"] <= ts < sh["end"]),
                    shots[-1]["id"] if shots else None,
                )
            ),
            "anchor": anchor_desc,
        })

    cue_idx = 0
    for cue in episode.get("sfx_cues", []):
        _queue_cue(cue, None, cue_idx)
        cue_idx += 1
    for sh in shots:
        for cue in sh.get("sfx_cues", []):
            _queue_cue(cue, sh, cue_idx)
            cue_idx += 1

    # Convolve each space bucket with its calibrated room IR reverb and sum to SFX bus
    sfx_bus = np.zeros((n, 2), dtype=np.float32)
    for space, sp_buf in sfx_by_space.items():
        wet = ROOM_REVERB_WET.get(space, 0.14)
        sfx_bus += _apply_room_reverb(sp_buf, space, wet=wet, sr=sr)

    # Subtle gentle pre-impact music breath drop + explicit intentional silenceDrops (Engine v6 M1)
    pre_drop = np.ones(n, dtype=np.float32)
    for drop in (audio_cfg.get("silenceDrops") or episode.get("silenceDrops") or []):
        ds_t = float(drop.get("startSec", drop.get("start", 0.0)))
        de_t = float(drop.get("endSec", drop.get("end", 0.0)))
        if de_t > ds_t:
            fade_n = max(1, int(0.12 * sr))
            i0 = max(0, int(ds_t * sr))
            i1 = min(n, int(de_t * sr))
            if i1 > i0:
                pre_drop[i0:i1] = 0.0
                fi0 = max(0, i0 - fade_n)
                if i0 > fi0:
                    pre_drop[fi0:i0] = np.minimum(pre_drop[fi0:i0], np.linspace(1.0, 0.0, i0 - fi0, dtype=np.float32))
                fi1 = min(n, i1 + fade_n)
                if fi1 > i1:
                    pre_drop[i1:fi1] = np.minimum(pre_drop[i1:fi1], np.linspace(0.0, 1.0, fi1 - i1, dtype=np.float32))
    for imp_t in impact_drop_times:
        d_s = max(0, int((imp_t - 0.16) * sr))
        d_e = min(n, int(imp_t * sr))
        if d_e > d_s:
            ramp = np.linspace(1.0, 0.55, d_e - d_s, dtype=np.float32)
            pre_drop[d_s:d_e] = np.minimum(pre_drop[d_s:d_e], ramp)
    for rc in resolved_cues:
        if rc["type"] == "powerdown" and rc["time"] >= dur - 1.5:
            f0 = max(0, int(rc["time"] * sr))
            if f0 < n:
                fade = np.linspace(1.0, 0.15, n - f0, dtype=np.float32)
                pre_drop[f0:] = np.minimum(pre_drop[f0:], fade)

    # Relaxed, warm ducking: VO leads clearly, emotional piano sits softly underneath, ambience stays gentle
    music_gap_g = float(audio_cfg.get("music_gap_gain", 0.30))
    music_vo_g = float(audio_cfg.get("music_vo_gain", 0.15))
    amb_gap_g = float(audio_cfg.get("ambience_gap_gain", 0.28))
    amb_vo_g = float(audio_cfg.get("ambience_vo_gain", 0.15))
    sfx_bus_g = float(audio_cfg.get("sfx_bus_gain", 0.40))

    music_duck = (music_gap_g * (1.0 - vo_act) + music_vo_g * vo_act) * pre_drop
    amb_duck = amb_gap_g * (1.0 - vo_act) + amb_vo_g * vo_act

    music_out = _soft_limit(music_bus * music_duck[:, None], ceiling=0.55, knee=0.38)
    amb_out = _soft_limit(amb_bus * amb_duck[:, None], ceiling=0.40, knee=0.28)
    sfx_out = _soft_limit(sfx_bus * sfx_bus_g, ceiling=0.65, knee=0.42)

    mix_stereo = vo_bus * 1.00 + music_out + amb_out + sfx_out
    mix_stereo = _soft_limit(mix_stereo, ceiling=0.94, knee=0.72)

    sf.write(raw_p, mix_stereo.astype(np.float32), sr, subtype="FLOAT")
    loud_meta = _master_loudnorm(raw_p, final_p, sr, target_i=-14.0, target_tp=-1.2, target_lra=11.0)

    # Per-shot coverage summary for cue manifest
    shot_reports = []
    for sh in shots:
        sh_cues = [c for c in resolved_cues if c.get("shot") == sh["id"]]
        shot_reports.append({
            "id": sh["id"],
            "start": round(sh["start"], 4),
            "end": round(sh["end"], 4),
            "ambience": sh["ambience"],
            "music_mood": sh["music_mood"],
            "cue_count": len(sh_cues),
            "cues": [c["type"] for c in sh_cues],
        })

    cc0_cue_count = sum(1 for c in resolved_cues if str(c.get("source", "")).startswith("cc0"))
    proc_cue_count = sum(1 for c in resolved_cues if c.get("source") == "procedural_fallback")

    cue_report = {
        "episode_id": episode.get("id"),
        "audio_file": final_p.name,
        "duration_s": round(dur, 4),
        "sample_rate": sr,
        "channels": 2,
        "total_cues": len(resolved_cues),
        "cues_per_sec": round(len(resolved_cues) / max(dur, 0.1), 3),
        "cc0_cue_count": cc0_cue_count,
        "procedural_cue_count": proc_cue_count,
        "music_tracks_used": music_tracks_used,
        "ambience_files_used": ambience_files_used,
        "library_files_used": sorted(library_files_used),
        "license_issues": license_issues,
        "license_verified": len(license_issues) == 0,
        "unresolved_cues": unresolved_cues,
        "ambience_segments": [{"start": round(s, 3), "end": round(e, 3), "ambience": k} for s, e, k in amb_segs],
        "music_segments": [{"start": round(s, 3), "end": round(e, 3), "music_mood": k} for s, e, k in music_mood_segs],
        "shots": shot_reports,
        "cues": sorted(resolved_cues, key=lambda c: c["time"]),
        "loudnorm_pass1": loud_meta,
        "loudnorm_pass2": loud_meta.get("pass2", {}),
        "normalization_type": loud_meta.get("normalization_type", "unknown"),
    }
    report_p.write_text(json.dumps(cue_report, indent=2, ensure_ascii=False), encoding="utf-8")

    print(
        f"[MIX] {final_p.name}: {dur:.2f}s stereo 4-bus | {len(resolved_cues)} SFX cues "
        f"({cc0_cue_count} CC0, {proc_cue_count} proc) | {len(music_tracks_used)} CC0 music track(s) | "
        f"license_ok={len(license_issues) == 0} | manifest={report_p.name}",
        flush=True,
    )
    return final_p


# ---------------------------------------------------------------------------
# CLI Entrypoint (100% backwards-compatible)
# ---------------------------------------------------------------------------

def main() -> None:
    ap = argparse.ArgumentParser(description="Earl Studio 4-bus stereo SFX, foley, ambience & -14 LUFS mixer")
    ap.add_argument("--episode", required=True, help="Episode directory containing episode.json")
    ap.add_argument("--timings", required=True, help="Path to timings.json")
    ap.add_argument("--vo", required=True, help="Path to voiceover.wav")
    ap.add_argument("--out", required=True, help="Output mix_final.wav path")
    ap.add_argument("--cue-report", default=None, help="Optional mix_cue_report.json path")
    args = ap.parse_args()

    ep_dir = Path(args.episode).resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    timings = json.loads(Path(args.timings).read_text(encoding="utf-8"))
    mix_audio(
        episode_dir=ep_dir,
        episode=episode,
        timings=timings,
        vo_path=Path(args.vo).resolve(),
        out_path=Path(args.out).resolve(),
        cue_report_path=Path(args.cue_report).resolve() if args.cue_report else None,
    )


if __name__ == "__main__":
    main()
