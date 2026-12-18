"""Genera una pista ambiental y de efectos de sonido (SFX) cinematograficos del canon y el tren.
Duracion: 10.000 s, 48 kHz estereo, masterizada a -14.5 LUFS (-1.2 dBFS TP).
Sin voz sintetica (cumple GEMINI.md: 7xS87iActkU.mp4 en disco no trae pista de audio).
Usa np.maximum(0.0, ...) y verificacion de finitud (leccion del audio del jarron).
"""
import math
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 10.0
N = int(SR * DUR)
OUT_DIR = Path(__file__).resolve().parents[4] / "kit_v6_prueba/out/copia_rick_tren/audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)
RAW_WAV = OUT_DIR / "tren_sfx_raw.wav"
FINAL_WAV = OUT_DIR / "tren_sfx_master.wav"


def bandpass_fft(x, f_lo, f_hi):
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(len(x), 1.0 / SR)
    lp = 1.0 / (1.0 + (freqs / f_hi) ** 4)
    hp = 1.0 / (1.0 + (f_lo / np.maximum(freqs, 1.0)) ** 4)
    hp[freqs < 20.0] = 0.0
    return np.fft.irfft(spec * lp * hp, n=len(x)).astype(np.float32)


def add_saw_stroke(buf, t0, dur=0.14, gain=0.22):
    i0 = max(0, int(t0 * SR))
    i1 = min(N, int((t0 + dur) * SR))
    if i1 <= i0:
        return
    m = i1 - i0
    t = np.linspace(0.0, 1.0, m, dtype=np.float32)
    env = np.maximum(0.0, np.sin(math.pi * t)) ** 1.4
    rng = np.random.default_rng(int(t0 * 10000) + 5)
    noise = rng.standard_normal(m).astype(np.float32)
    scrape = bandpass_fft(noise, 1400.0, 4200.0)
    scrape /= float(np.max(np.abs(scrape))) + 1e-6
    sig = scrape * env * gain
    buf[i0:i1, 0] += sig * 0.95
    buf[i0:i1, 1] += sig * 0.85


def add_whistle(buf, t0, dur=0.58, gain=0.26):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + int(dur * SR))
    if i1 <= i0:
        return
    t = np.arange(i1 - i0, dtype=np.float32) / SR
    u = t / dur
    env = np.minimum(1.0, t / 0.05) * np.minimum(1.0, (dur - t) / 0.14)
    # Acorde clasico suave de silbato de vapor (3 notas armonicas, leve caida Doppler)
    dop = 1.0 - 0.03 * u
    sig = (
        0.52 * np.sin(2 * math.pi * 440.0 * dop * t)
        + 0.30 * np.sin(2 * math.pi * 554.4 * dop * t)
        + 0.18 * np.sin(2 * math.pi * 659.3 * dop * t)
    )
    sig *= env * gain
    buf[i0:i1, 0] += sig * 0.90
    buf[i0:i1, 1] += sig * 0.96


def add_whoosh(buf, t_center, dur=0.45, gain=0.35, f_lo=160.0, f_hi=780.0, pan=0.0):
    i0 = max(0, int((t_center - dur * 0.5) * SR))
    i1 = min(N, int((t_center + dur * 0.5) * SR))
    if i1 <= i0:
        return
    m = i1 - i0
    t = np.linspace(0.0, 1.0, m, dtype=np.float32)
    s = np.maximum(0.0, np.sin(math.pi * t))
    env = s ** 1.7
    rng = np.random.default_rng(int(t_center * 1000) + 33)
    noise = rng.standard_normal(m).astype(np.float32)
    f_sweep = f_lo + (f_hi - f_lo) * (s ** 1.3)
    y = np.empty(m, dtype=np.float32)
    a1 = 0.0
    a2 = 0.0
    dt = 1.0 / SR
    for i in range(m):
        a = dt / (1.0 / (2.0 * math.pi * float(f_sweep[i])) + dt)
        a1 += a * (float(noise[i]) - a1)
        a2 += a * (a1 - a2)
        y[i] = a2
    y /= float(np.max(np.abs(y))) + 1e-6
    y *= env * gain
    buf[i0:i1, 0] += y * math.sqrt(0.5 * (1.0 - pan))
    buf[i0:i1, 1] += y * math.sqrt(0.5 * (1.0 + pan))


def add_pickaxe_drop(buf, t0, dur=0.72, gain=0.16):
    # Pequeno golpe de madera + ligero silbido descendente al caer al abismo
    i0 = int(t0 * SR)
    i1 = min(N, i0 + int(dur * SR))
    if i1 <= i0:
        return
    t = np.arange(i1 - i0, dtype=np.float32) / SR
    clink = (
        0.5 * np.sin(2 * math.pi * 680.0 * t) * np.exp(-t * 32.0)
        + 0.35 * np.sin(2 * math.pi * 1120.0 * t) * np.exp(-t * 44.0)
    )
    freq = 920.0 * np.exp(-t * 1.4)
    whist = np.sin(2 * math.pi * np.cumsum(freq) / SR) * np.exp(-t * 3.8) * np.minimum(1.0, t / 0.04) * 0.25
    sig = (clink + whist) * gain
    buf[i0:i1, 0] += sig
    buf[i0:i1, 1] += sig * 0.92


def main():
    rng = np.random.default_rng(707)
    buf = np.zeros((N, 2), dtype=np.float32)
    t = np.arange(N, dtype=np.float32) / SR

    # 1) Viento de canon / altura (mas abierto y amplio en 3.8-10.0 s)
    wind_env = np.where(t < 3.0, 0.35, np.where(t < 4.2, 0.35 + (t - 3.0) * 0.54, np.where(t < 8.5, 1.0, 1.0 + (t - 8.5) * 0.25))).astype(np.float32)
    for ch in range(2):
        w = rng.standard_normal(N).astype(np.float32)
        wind = bandpass_fft(w, 65.0, 420.0)
        wind /= float(np.max(np.abs(wind))) + 1e-6
        buf[:, ch] += wind * wind_env * 0.14

    # 2) Golpes ritmicos de serrucho sobre el riel metalico (0.08 - 1.62 s)
    for k in range(10):
        add_saw_stroke(buf, 0.06 + k * 0.155, dur=0.12, gain=0.24 if k % 2 == 0 else 0.16)

    # 3) Chug-chug de locomotora acercandose (0.0 - 3.8 s)
    tc = 0.08
    while tc < 3.9:
        prox = min(1.0, max(0.15, (tc / 3.4) ** 2.1))
        if tc > 3.55:
            prox *= max(0.1, 1.0 - (tc - 3.55) * 2.4)
        add_whoosh(buf, tc, dur=0.16, gain=0.18 * prox, f_lo=95, f_hi=420, pan=-0.15 if tc > 2.8 else 0.05)
        tc += 0.24 - 0.05 * min(1.0, tc / 3.5)

    # 4) Silbato de vapor lejano (F034 = 1.13 s) + paso atronador Doppler de locomotora (3.35 s)
    add_whistle(buf, 1.10, dur=0.56, gain=0.28)
    add_whoosh(buf, 3.38, dur=0.95, gain=0.58, f_lo=85, f_hi=620, pan=-0.28)
    add_whoosh(buf, 3.68, dur=0.52, gain=0.38, f_lo=160, f_hi=880, pan=0.10)  # subida sobre el humo F110

    # 5) Barridos sutiles en la orbita inicial, llegada al tablon y subida al desierto
    add_whoosh(buf, 2.25, dur=0.55, gain=0.22, f_lo=140, f_hi=520, pan=0.12)  # F068 giro 180
    add_pickaxe_drop(buf, 7.16, dur=0.78, gain=0.24)                          # F215 caida del pico
    add_whoosh(buf, 8.75, dur=0.68, gain=0.32, f_lo=150, f_hi=680, pan=0.0)   # F262 subida al borde del canon
    add_whoosh(buf, 9.45, dur=0.75, gain=0.28, f_lo=180, f_hi=640, pan=0.0)   # carrera al pueblo

    # Fade-in/out de seguridad
    buf *= np.minimum(1.0, t / 0.02)[:, None] * np.minimum(1.0, (DUR - t) / 0.16)[:, None]
    buf = np.clip(buf, -0.95, 0.95)
    assert np.all(np.isfinite(buf)), "Se detectaron NaN/Inf en el audio del tren"

    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(RAW_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(RAW_WAV),
        "-af", "loudnorm=I=-14.5:TP=-1.2:LRA=8",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
        str(FINAL_WAV),
    ], check=True)
    print("TRAIN_AUDIO_OK:", FINAL_WAV)


if __name__ == "__main__":
    main()
