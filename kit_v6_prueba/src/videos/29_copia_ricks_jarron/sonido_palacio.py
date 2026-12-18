"""Genera una pista ambiental y de efectos de sonido (SFX) sutiles del palacio imperial.
Duracion: 10.000 s, 48 kHz estereo, masterizada a -14.5 LUFS (-1.2 dBFS TP).
Sin voz sintetica (cumple GEMINI.md: el video de referencia local VS1Z_Q-Klt8.mp4 no trae pista de audio).
"""
import math
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 10.0
N = int(SR * DUR)
OUT_DIR = Path(__file__).resolve().parents[4] / "kit_v6_prueba/out/copia_rick_jarron/audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)
RAW_WAV = OUT_DIR / "palacio_sfx_raw.wav"
FINAL_WAV = OUT_DIR / "palacio_sfx_master.wav"


def lowpass_1pole(x, cutoff_hz):
    rc = 1.0 / (2.0 * math.pi * cutoff_hz)
    dt = 1.0 / SR
    a = dt / (rc + dt)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def add_whoosh(buf, t_center, dur=0.34, gain=0.28, f_lo=180.0, f_hi=760.0, pan=0.0):
    i0 = max(0, int((t_center - dur * 0.5) * SR))
    i1 = min(N, int((t_center + dur * 0.5) * SR))
    if i1 <= i0:
        return
    m = i1 - i0
    t = np.linspace(0.0, 1.0, m, dtype=np.float32)
    s = np.maximum(0.0, np.sin(math.pi * t))
    env = s ** 1.8
    rng = np.random.default_rng(int(t_center * 1000) + 17)
    noise = rng.standard_normal(m).astype(np.float32)
    # Filtro pasa-bajos suave con dos pasadas para aire sedoso (cero zumbido metalico)
    f_sweep = f_lo + (f_hi - f_lo) * (s ** 1.4)
    y = np.empty(m, dtype=np.float32)
    acc1 = 0.0
    acc2 = 0.0
    dt = 1.0 / SR
    for i in range(m):
        a = dt / (1.0 / (2.0 * math.pi * float(f_sweep[i])) + dt)
        acc1 += a * (float(noise[i]) - acc1)
        acc2 += a * (acc1 - acc2)
        y[i] = acc2
    peak = float(np.max(np.abs(y))) + 1e-6
    y = (y / peak) * env * gain
    gl = math.sqrt(0.5 * (1.0 - pan))
    gr = math.sqrt(0.5 * (1.0 + pan))
    buf[i0:i1, 0] += y * gl
    buf[i0:i1, 1] += y * gr


def add_bronze_clink(buf, t0, gain=0.42):
    dur = 0.42
    i0 = int(t0 * SR)
    i1 = min(N, i0 + int(dur * SR))
    if i1 <= i0:
        return
    t = np.arange(i1 - i0, dtype=np.float32) / SR
    sig = (
        0.55 * np.sin(2 * math.pi * 1140.0 * t) * np.exp(-t * 14.0)
        + 0.30 * np.sin(2 * math.pi * 1895.0 * t) * np.exp(-t * 21.0)
        + 0.15 * np.sin(2 * math.pi * 2760.0 * t) * np.exp(-t * 32.0)
        + 0.18 * np.sin(2 * math.pi * 240.0 * t) * np.exp(-t * 48.0)
    )
    attack = np.minimum(1.0, t / 0.002)
    sig *= attack * gain
    buf[i0:i1, 0] += sig * 0.92
    buf[i0:i1, 1] += sig * 1.00


def add_soft_thump(buf, t0, freq=78.0, dur=0.28, gain=0.45):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + int(dur * SR))
    if i1 <= i0:
        return
    t = np.arange(i1 - i0, dtype=np.float32) / SR
    f = freq * (1.0 + 0.55 * np.exp(-t * 30.0))
    phase = 2 * math.pi * np.cumsum(f) / SR
    sig = np.sin(phase) * np.exp(-t * 12.0) * np.minimum(1.0, t / 0.006) * gain
    buf[i0:i1, 0] += sig
    buf[i0:i1, 1] += sig


def add_imperial_gong(buf, t0, dur=2.6, gain=0.38):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + int(dur * SR))
    if i1 <= i0:
        return
    t = np.arange(i1 - i0, dtype=np.float32) / SR
    partials = [(110.0, 0.45, 0.9), (164.8, 0.30, 1.3), (221.5, 0.22, 1.7),
                (311.0, 0.14, 2.3), (442.0, 0.08, 3.0), (589.0, 0.04, 3.9)]
    sig = np.zeros_like(t)
    for freq, amp, decay in partials:
        sig += amp * np.sin(2 * math.pi * freq * t) * np.exp(-t * decay)
    attack = np.minimum(1.0, t / 0.045)
    sig *= attack * gain
    buf[i0:i1, 0] += sig * 0.96
    buf[i0:i1, 1] += sig * 1.00


def main():
    rng = np.random.default_rng(2026)
    buf = np.zeros((N, 2), dtype=np.float32)
    t = np.arange(N, dtype=np.float32) / SR

    # 1) Ambiente suave de salon de piedra (ruido marron muy calido y discreto, sin zumbidos)
    for ch in range(2):
        w = rng.standard_normal(N).astype(np.float32)
        room = np.fft.rfft(w)
        freqs = np.fft.rfftfreq(N, 1.0 / SR)
        filt = 1.0 / (1.0 + (freqs / 160.0) ** 2)
        filt[freqs < 32.0] *= (freqs[freqs < 32.0] / 32.0) ** 2
        bed = np.fft.irfft(room * filt, n=N).astype(np.float32)
        bed /= float(np.max(np.abs(bed))) + 1e-6
        buf[:, ch] += bed * 0.042

    # 2) Crepitar muy sutil del brasero de fuego (mas presente cerca de Zhang 0-5.3 s)
    fire_env = np.where(t < 5.3, 1.0, np.where(t < 7.4, 0.35, 0.55)).astype(np.float32)
    n_pops = 95
    for _ in range(n_pops):
        pos = int(rng.integers(0, N - 400))
        plen = int(rng.integers(120, 340))
        pt = np.arange(plen, dtype=np.float32) / SR
        pop = rng.standard_normal(plen).astype(np.float32) * np.exp(-pt * 95.0)
        amp = float(rng.uniform(0.015, 0.055)) * float(fire_env[pos])
        buf[pos:pos + plen, 0] += pop * amp * 1.15
        buf[pos:pos + plen, 1] += pop * amp * 0.65

    # 3) Clink metalico cuando Zhang deja la bola de bronce en la boca del dragon (F015 = 0.50 s)
    add_bronze_clink(buf, 0.50, gain=0.46)
    add_soft_thump(buf, 0.50, freq=140.0, dur=0.09, gain=0.14)

    # 4) Whooshes suaves en los movimientos rapidos de camara
    add_whoosh(buf, 0.78, dur=0.34, gain=0.30, f_lo=180, f_hi=820, pan=0.10)   # F024 push-in dragon
    add_whoosh(buf, 2.02, dur=0.48, gain=0.32, f_lo=160, f_hi=680, pan=-0.12)  # F061 pullback tapa -> trono
    add_whoosh(buf, 3.07, dur=0.22, gain=0.20, f_lo=220, f_hi=640, pan=-0.18)  # F092 corte a Zhang
    add_whoosh(buf, 4.74, dur=0.30, gain=0.30, f_lo=200, f_hi=880, pan=0.0)    # F142 push-in "run."
    add_soft_thump(buf, 4.78, freq=74.0, dur=0.30, gain=0.42)                  # golpe suave "run."
    add_whoosh(buf, 5.30, dur=0.26, gain=0.28, f_lo=190, f_hi=780, pan=0.15)   # F159 corte a la corte
    add_whoosh(buf, 6.28, dur=0.38, gain=0.26, f_lo=170, f_hi=620, pan=0.0)    # F188 pullback riendo
    add_whoosh(buf, 7.37, dur=0.44, gain=0.24, f_lo=150, f_hi=540, pan=0.0)    # F221 fundido orbita

    # 5) Gong imperial suave y lejano al revelarse los 8 dragones (F223 = 7.43 s)
    add_imperial_gong(buf, 7.43, dur=2.55, gain=0.44)

    # Fade-in/out de seguridad (sin clics)
    fade_in = np.minimum(1.0, t / 0.02)[:, None]
    fade_out = np.minimum(1.0, (DUR - t) / 0.18)[:, None]
    buf *= fade_in * fade_out
    buf = np.clip(buf, -0.95, 0.95)
    assert np.all(np.isfinite(buf)), "Se detectaron NaN/Inf en el audio"
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(RAW_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Masterizar a -14.5 LUFS (-1.2 dBFS TP)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(RAW_WAV),
        "-af", "loudnorm=I=-14.5:TP=-1.2:LRA=9",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
        str(FINAL_WAV),
    ], check=True)
    print("AUDIO_OK:", FINAL_WAV)


if __name__ == "__main__":
    main()
