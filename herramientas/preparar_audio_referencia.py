# PLANTILLA DE REFERENCIA MITOSIS (EN / ES) — Copiar y adaptar por episodio.
# Cambia RAW_WAV, SCRIPT_TEXT, OUT_WAV y TIMELINE_TS.
# En WhisperModel.transcribe(..., language="en") para Mitosis English o language="es" para Mitosis Español.
"""Procesa audios/cajero_zorro/mama.wav (voz maestra Enzo, Google TTS) para 05_cajero_zorro:
1) Recorta aire inicial a 0.000s y comprime silencios internos largos (>0.29s -> 0.22s) para ritmo frenetico.
2) Alinea 1:1 las 183 palabras exactas del guion con faster-whisper sobre la voz ya editada.
3) Limpieza vocal profesional (atenuacion anti-clip, highpass 95Hz, presencia +2.8dB @ 3.2kHz, compresion).
4) Sintetiza banda sonora original (funk/synth travieso a 126 BPM con silencios dramaticos pre-climax)
   y SFX caoticos sincronizados (zarpazo + cascada de monedas/billetes, error de senal, cha-ching,
   motor deportivo + jet + corcho, TIC-TAC de reloj acelerado en pijama, desplome rojo,
   rafaga de flashes de TV, SIRENA policial, brindis en bar y guino final del zorro).
5) Masteriza EBU R128 2-pass loudnorm (-14.0 LUFS / -1.2 dBFS TP) hacia:
   kit_v6_prueba/public/cajero/voice.wav
6) Genera kit_v6_prueba/src/videos/05_cajero_zorro/timeline.ts listo para Remotion.
"""
from __future__ import annotations

import json
import math
import re
import subprocess
import unicodedata
import wave
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[1]
RAW_WAV = ROOT / "audios" / "cajero_zorro" / "mama.wav"
OUT_WAV = ROOT / "kit_v6_prueba" / "public" / "cajero" / "voice.wav"
TIMELINE_TS = ROOT / "kit_v6_prueba" / "src" / "videos" / "05_cajero_zorro" / "timeline.ts"
TEMP_DIR = ROOT / "herramientas" / "_tmp_cajero"
TEMP_DIR.mkdir(parents=True, exist_ok=True)
OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
TIMELINE_TS.parent.mkdir(parents=True, exist_ok=True)

SCRIPT_TEXT = (
    '¡Un zarpazo en este cajero a las dos de la mañana hizo llover más de un millón de dólares de la nada! '
    'Solo tenía tres dólares en su cuenta. '
    'Pero cada madrugada, el cajero perdía señal con el banco, marcaba "error"... ¡y aun así soltaba los billetes! '
    '"¿Dinero infinito?" — rió, sacando cientos cada noche. '
    'Durante cuatro meses vivió como estrella: autos deportivos, jets privados con champán y bolsas de dinero volando mientras su zorro celebraba con gafas oscuras. '
    'Pero había una trampa brutal: al amanecer, el sistema despertaba en rojo. '
    'Para no caer, tenía que correr cada noche en pijama contra el reloj antes de las tres... y tapar la deuda con otro retiro falso. '
    'Hasta que el miedo lo quebró y dejó de ir. '
    'Su cuenta se desplomó a menos un millón seiscientos mil... ¡pero el banco ocultó el fallo por vergüenza y ni llamó a la policía! '
    'Desesperado, confesó todo frente a las cámaras de televisión. '
    'Ahí sí explotaron las sirenas: pasó un año preso... y al salir volvió a servir tragos, mientras el zorro sigue buscando otro cajero sin señal.'
)

SCRIPT_WORDS = [w for w in SCRIPT_TEXT.split() if w != "—"]

SHOT_CUES = [
    ("Un", 1, "calle"),         # ¡Un zarpazo en este cajero...
    ("Solo", 1, "truco"),       # Solo tenía tres dólares... ¿Dinero infinito?
    ("Durante", 1, "lujo"),     # Durante cuatro meses vivió como estrella...
    ("Pero", 2, "reloj"),       # Pero (#1 "Pero cada...", #2 "Pero había una trampa...")
    ("Hasta", 1, "quiebra"),    # Hasta que el miedo lo quebró... ni llamó a la policía!
    ("Desesperado,", 1, "tv"),  # Desesperado, confesó todo frente a las cámaras...
    ("Ahí", 1, "sirenas"),      # Ahí sí explotaron las sirenas: pasó un año preso...
    ("salir", 1, "bar"),        # retrocede 1 palabra a "al" ("al salir volvió a servir tragos...")
]
SHOT_OFFSETS = {"bar": -1}


def norm_tok(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s)


def read_wav_mono(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return data, sr


def write_wav_mono(path: Path, mono: np.ndarray, sr: int) -> None:
    arr = np.clip(mono, -0.999, 0.999)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((arr * 32767.0).astype(np.int16).tobytes())


def write_wav_stereo(path: Path, stereo: np.ndarray, sr: int) -> None:
    arr = np.clip(stereo, -0.999, 0.999)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((arr * 32767.0).astype(np.int16).tobytes())


def compress_pauses(pcm: np.ndarray, sr: int, max_gap: float = 0.24, min_silence: float = 0.30, tail_pad: float = 0.36) -> np.ndarray:
    """Recorta aire inicial a 0.00s y comprime silencios internos para ritmo ágil sin acelerar voz."""
    win = max(1, int(sr * 0.02))
    env = np.sqrt(np.convolve(pcm ** 2, np.ones(win) / win, mode="same"))
    active = env > 0.011
    nz = np.where(active)[0]
    if len(nz) == 0:
        return pcm
    start = max(0, int(nz[0]) - int(sr * 0.006))
    end = min(len(pcm), int(nz[-1]) + int(sr * 0.08))
    pcm = pcm[start:end]
    active = active[start:end]

    out_chunks: list[np.ndarray] = []
    n, i = len(pcm), 0
    keep_edge = int(sr * 0.048)
    target_gap = int(sr * max_gap)
    min_len = int(sr * min_silence)
    fade_n = max(8, int(sr * 0.012))

    while i < n:
        if not active[i]:
            j = i
            while j < n and not active[j]:
                j += 1
            if (j - i) >= min_len and i > 0 and j < n:
                mid_sil = np.zeros(max(1, target_gap - 2 * keep_edge), dtype=np.float32)
                seg_a = pcm[i : min(j, i + keep_edge)].copy()
                seg_b = pcm[max(i, j - keep_edge) : j].copy()
                seg_a[-min(fade_n, len(seg_a)):] *= np.linspace(1.0, 0.0, min(fade_n, len(seg_a)))
                seg_b[:min(fade_n, len(seg_b))] *= np.linspace(0.0, 1.0, min(fade_n, len(seg_b)))
                out_chunks.extend([seg_a, mid_sil, seg_b])
            else:
                out_chunks.append(pcm[i:j])
            i = j
        else:
            j = i
            while j < n and active[j]:
                j += 1
            out_chunks.append(pcm[i:j])
            i = j

    out_chunks.append(np.zeros(int(sr * tail_pad), dtype=np.float32))
    return np.concatenate(out_chunks)


def align_script_words(wav_path: Path) -> list[tuple[str, float, float]]:
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(str(wav_path), language="es", word_timestamps=True)
    raw = []
    for s in segs:
        for wd in (s.words or []):
            t = wd.word.strip()
            if t:
                raw.append((t, float(wd.start), float(wd.end)))

    exp: list[tuple[str, float, float]] = []
    for tok, a, b in raw:
        nt = norm_tok(tok)
        if tok.strip() == "2":
            exp.append(("dos", a, b))
        elif nt == "sarpaso":
            exp.append(("zarpazo", a, b))
        elif nt == "reyo":
            exp.append(("rio", a, b))
        else:
            exp.append((tok.strip(), a, b))

    src_n = [norm_tok(w) for w in SCRIPT_WORDS]
    hyp_n = [norm_tok(w[0]) for w in exp]
    sm = SequenceMatcher(None, src_n, hyp_n, autojunk=False)
    anchors: list[tuple[int, float, float]] = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                anchors.append((i1 + k, exp[j1 + k][1], exp[j1 + k][2]))
        elif tag == "replace" and (i2 - i1) > 0 and (j2 - j1) > 0:
            t0, t1, cnt = exp[j1][1], exp[j2 - 1][2], i2 - i1
            for k in range(cnt):
                anchors.append((i1 + k, t0 + (t1 - t0) * k / cnt, t0 + (t1 - t0) * (k + 1) / cnt))

    mapped: list[list[float] | None] = [None] * len(SCRIPT_WORDS)
    for idx, a, b in anchors:
        mapped[idx] = [a, b]

    n = len(SCRIPT_WORDS)
    for i in range(n):
        if mapped[i] is None:
            pi = max([k for k in range(i) if mapped[k] is not None], default=-1)
            ni = min([k for k in range(i + 1, n) if mapped[k] is not None], default=-1)
            t0 = mapped[pi][1] if pi >= 0 else 0.0
            t1 = mapped[ni][0] if ni >= 0 else (t0 + 0.32)
            cnt = (ni - pi - 1) if ni >= 0 else 1
            pos = (i - pi - 1) if pi >= 0 else i
            dt = max(0.08, (t1 - t0) / max(1, cnt))
            mapped[i] = [t0 + pos * dt, t0 + (pos + 1) * dt]

    result: list[tuple[str, float, float]] = []
    prev_end = 0.0
    for i, w in enumerate(SCRIPT_WORDS):
        a, b = mapped[i]  # type: ignore
        a = 0.0 if i == 0 else max(prev_end, a)
        b = max(a + 0.06, b)
        prev_end = b
        result.append((w, round(a, 3), round(b, 3)))
    return result


def build_captions(words: list[tuple[str, float, float]]) -> list[list[int]]:
    caps: list[list[int]] = []
    i, n = 0, len(words)
    while i < n:
        end = i
        while end + 1 < n and (end - i + 1) < 3:
            cw = words[end][0]
            if cw.endswith((".", "!", "?", ":", ";", "...", ",")):
                break
            if words[end + 1][1] - words[end][2] > 0.20:
                break
            if len(words[i][0]) + len(words[end + 1][0]) > 15 and (end - i + 1) >= 2:
                break
            end += 1
        caps.append([i, end])
        i = end + 1
    return caps


def synth_music(dur: float, sr: int, silence_windows: list[tuple[float, float]]) -> np.ndarray:
    """Groove dinamico nocturno-funk (126 BPM) con bajo vivo, sintes suaves y pausas dramaticas pre-climax."""
    n = int(dur * sr)
    L = np.zeros(n, dtype=np.float32)
    R = np.zeros(n, dtype=np.float32)
    beat = 60.0 / 126.0
    # Am -> F -> Dm -> E7 (travieso y con tension cinematografica)
    chords = [
        [110.00, 164.81, 220.00, 261.63],
        [87.31, 130.81, 174.61, 220.00],
        [73.42, 146.83, 174.61, 220.00],
        [82.41, 164.81, 207.65, 246.94],
    ]
    nb = int(dur / beat) + 2
    for bi in range(nb):
        tb = bi * beat
        if tb >= dur or any(a <= tb <= b for a, b in silence_windows):
            continue
        ch = chords[(bi // 4) % len(chords)]
        # Bajo sincopado elastico
        for sub_b, mult in ((0.0, 1.0), (0.75, 1.5 if bi % 2 else 1.0)):
            tp = tb + sub_b * beat
            if tp >= dur or any(a <= tp <= b for a, b in silence_windows):
                continue
            f0 = ch[0] * mult
            s0 = int(tp * sr)
            ln = min(n - s0, int(0.24 * sr))
            if ln > 0:
                tt = np.arange(ln, dtype=np.float32) / sr
                env = np.exp(-tt * 10.5) * (1.0 - np.exp(-tt * 160.0))
                b_wav = (np.sin(2 * np.pi * f0 * tt) + 0.42 * np.sin(2 * np.pi * 2 * f0 * tt)) * env * 0.22
                L[s0:s0 + ln] += b_wav * 0.96
                R[s0:s0 + ln] += b_wav * 1.04

        # Sinte staccato pizzicato en corcheas
        for sub in (0.0, 0.5):
            tp = tb + sub * beat
            if tp >= dur or any(a <= tp <= b for a, b in silence_windows):
                continue
            note = ch[1 + ((bi + (1 if sub > 0 else 0)) % 3)] * (2.0 if (bi % 4 == 3) else 1.0)
            s0 = int(tp * sr)
            ln = min(n - s0, int(0.14 * sr))
            if ln > 0:
                tt = np.arange(ln, dtype=np.float32) / sr
                env = np.exp(-tt * 19.0) * (1.0 - np.exp(-tt * 200.0))
                sy = (np.sin(2 * np.pi * note * tt) + 0.25 * np.sin(2 * np.pi * 2 * note * tt)) * env * 0.08
                pan = 0.35 if (bi % 2 == 0) else 0.65
                L[s0:s0 + ln] += sy * (1.0 - pan * 0.45)
                R[s0:s0 + ln] += sy * (0.55 + pan * 0.45)

        # Hi-hat / pulso rítmico agil
        s0 = int((tb + 0.5 * beat) * sr)
        ln = min(n - s0, int(0.028 * sr))
        if ln > 0 and not any(a <= (tb + 0.5 * beat) <= b for a, b in silence_windows):
            tt = np.arange(ln, dtype=np.float32) / sr
            hh = np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt * 160.0) * 0.036
            L[s0:s0 + ln] += hh
            R[s0:s0 + ln] += hh

    gain = np.ones(n, dtype=np.float32) * 0.72
    fade_in = min(n, int(0.20 * sr))
    gain[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
    for a, b in silence_windows:
        sa, sb = max(0, int(a * sr)), min(n, int(b * sr))
        gain[sa:sb] = 0.02
    return np.stack([L * gain, R * gain], axis=1)


def add_sfx(stereo: np.ndarray, t_sec: float, sig: np.ndarray, sr: int, gain: float = 0.5, pan: float = 0.0) -> None:
    s0 = max(0, int(t_sec * sr))
    ln = min(len(stereo) - s0, len(sig))
    if ln <= 0:
        return
    stereo[s0:s0 + ln, 0] += sig[:ln] * gain * (1.0 - max(0.0, pan) * 0.35)
    stereo[s0:s0 + ln, 1] += sig[:ln] * gain * (1.0 - max(0.0, -pan) * 0.35)


def synth_sfx_layer(dur: float, sr: int, words: list[tuple[str, float, float]], shot_defs: list[tuple[int, str]]) -> np.ndarray:
    n = int(dur * sr)
    sfx = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(777)

    def ts(key: str, occ: int = 1) -> float:
        cnt, nk = 0, norm_tok(key)
        for w, a, _ in words:
            if norm_tok(w) == nk:
                cnt += 1
                if cnt == occ:
                    return a
        return 0.0

    # 1) Zarpazo del zorro + explosion de billetes en segundo 0.1
    t_z = ts("zarpazo")
    tz = np.arange(int(0.24 * sr), dtype=np.float32) / sr
    swipe = (rng.normal(0, 1, len(tz)).astype(np.float32) * np.exp(-tz * 18) * 0.6 + np.sin(2 * np.pi * (480 - 260 * tz) * tz) * np.exp(-tz * 14) * 0.7)
    add_sfx(sfx, t_z, swipe, sr, 0.55, -0.25)

    t_ll = ts("llover")
    for k in range(5):
        tc = np.arange(int(0.24 * sr), dtype=np.float32) / sr
        fq = 1850 + k * 230
        coin = (np.sin(2 * np.pi * fq * tc) + 0.5 * np.sin(2 * np.pi * fq * 1.5 * tc)) * np.exp(-tc * 13)
        add_sfx(sfx, t_ll + k * 0.08, coin.astype(np.float32), sr, 0.25, -0.3 + k * 0.15)

    # Whooshes en cada cambio de escenario
    tw = np.arange(int(0.20 * sr), dtype=np.float32) / sr
    whoosh = rng.normal(0, 1, len(tw)).astype(np.float32) * np.sin(np.pi * tw / 0.20) * 0.42
    for idx_s, _ in shot_defs[1:]:
        add_sfx(sfx, max(0.0, words[idx_s][1] - 0.08), whoosh, sr, 0.24)

    # 2) Error electronico del cajero + pop de dinero infinito
    t_err = ts("error")
    te = np.arange(int(0.28 * sr), dtype=np.float32) / sr
    bz = (np.sin(2 * np.pi * 240 * te) + 0.6 * np.sin(2 * np.pi * 310 * te)) * np.exp(-te * 9)
    add_sfx(sfx, t_err, bz.astype(np.float32), sr, 0.34)

    t_inf = ts("infinito")
    ti = np.arange(int(0.26 * sr), dtype=np.float32) / sr
    ding = (np.sin(2 * np.pi * 1480 * ti) + 0.4 * np.sin(2 * np.pi * 2220 * ti)) * np.exp(-ti * 10)
    add_sfx(sfx, t_inf, ding.astype(np.float32), sr, 0.35)

    # 3) Lujo: motor deportivo + jet + corcho de champan
    t_aut = ts("autos")
    ta = np.arange(int(0.55 * sr), dtype=np.float32) / sr
    rev = np.sin(2 * np.pi * (85 + 210 * (ta / 0.55)) * ta) * np.sin(np.pi * ta / 0.55) * 0.55
    add_sfx(sfx, t_aut, rev.astype(np.float32), sr, 0.32, -0.3)

    t_ch = ts("champan")
    tpc = np.arange(int(0.18 * sr), dtype=np.float32) / sr
    pop_s = np.sin(2 * np.pi * (280 + 500 * tpc) * tpc) * np.exp(-tpc * 26)
    add_sfx(sfx, t_ch, pop_s.astype(np.float32), sr, 0.48, 0.25)

    # 4) Carrera contra reloj: TIC-TAC acelerado!
    t_rel = ts("correr")
    for k in range(10):
        tk = np.arange(int(0.05 * sr), dtype=np.float32) / sr
        f_tick = 1600 if k % 2 == 0 else 1150
        tick = np.sin(2 * np.pi * f_tick * tk) * np.exp(-tk * 85)
        add_sfx(sfx, t_rel + k * 0.24, tick.astype(np.float32), sr, 0.32)

    # 5) Desplome de cuenta (-$1,600,000) + scratch sorpresa
    t_des = ts("desplomo")
    td = np.arange(int(0.45 * sr), dtype=np.float32) / sr
    drop = np.sin(2 * np.pi * (520 * np.exp(-td * 4.5) + 75) * td) * np.exp(-td * 4.5)
    add_sfx(sfx, t_des, drop.astype(np.float32), sr, 0.45)

    t_pol = ts("policia")
    add_sfx(sfx, max(0.0, t_pol - 0.15), bz.astype(np.float32), sr, 0.28)

    # 6) Flashes de TV ("camaras") + SIRENAS policiales reales ("sirenas")
    t_cam = ts("camaras")
    for k in range(4):
        tf = np.arange(int(0.07 * sr), dtype=np.float32) / sr
        shutter = rng.normal(0, 1, len(tf)).astype(np.float32) * np.exp(-tf * 55)
        add_sfx(sfx, t_cam + k * 0.16, shutter, sr, 0.36, -0.3 + k * 0.2)

    t_sir = ts("sirenas")
    tsr = np.arange(int(1.4 * sr), dtype=np.float32) / sr
    sir = np.sin(2 * np.pi * (740 + 280 * np.sin(2 * np.pi * 2.4 * tsr)) * tsr) * np.sin(np.pi * tsr / 1.4) * 0.42
    add_sfx(sfx, t_sir, sir.astype(np.float32), sr, 0.45)

    # 7) Vasos en el bar + guino final del zorro
    t_tr = ts("tragos")
    ti2 = np.arange(int(0.28 * sr), dtype=np.float32) / sr
    clink = (np.sin(2 * np.pi * 2650 * ti2) + 0.5 * np.sin(2 * np.pi * 3920 * ti2)) * np.exp(-ti2 * 14)
    add_sfx(sfx, t_tr, clink.astype(np.float32), sr, 0.30, 0.2)

    t_end = words[-1][2] + 0.02
    te2 = np.arange(int(0.32 * sr), dtype=np.float32) / sr
    chirp = np.sin(2 * np.pi * (820 + 620 * te2 / 0.32) * te2) * np.exp(-te2 * 11) * 0.35
    add_sfx(sfx, t_end, chirp.astype(np.float32), sr, 0.45)
    return sfx


def run_ffmpeg_voice_chain(src: Path, dst: Path) -> None:
    af = (
        "volume=0.72,"
        "highpass=f=95,"
        "equalizer=f=240:t=q:w=1.2:g=-1.5,"
        "equalizer=f=3200:t=q:w=1.4:g=2.8,"
        "acompressor=threshold=-20dB:ratio=3.0:attack=5:release=90:makeup=1.5,"
        "aresample=48000"
    )
    subprocess.run(["ffmpeg", "-y", "-i", str(src), "-af", af, str(dst)], check=True)


def run_loudnorm_2pass(src: Path, dst: Path) -> dict:
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(src), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=9:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.DOTALL)
    stats = json.loads(m.group(0)) if m else {}
    af2 = (
        f"loudnorm=I=-14.0:TP=-1.2:LRA=9:"
        f"measured_I={stats.get('input_i', '-18.0')}:"
        f"measured_TP={stats.get('input_tp', '-2.0')}:"
        f"measured_LRA={stats.get('input_lra', '7.0')}:"
        f"measured_thresh={stats.get('input_thresh', '-28.0')}:"
        f"offset={stats.get('target_offset', '0.0')}:linear=true"
    )
    subprocess.run(["ffmpeg", "-y", "-i", str(src), "-ar", "48000", "-ac", "2", "-af", af2, str(dst)], check=True)
    return stats


def main() -> None:
    print("[1/5] Cargando mama.wav y comprimiendo silencios...")
    pcm, sr = read_wav_mono(RAW_WAV)
    pcm_comp = compress_pauses(pcm, sr, max_gap=0.24, min_silence=0.30, tail_pad=0.35)
    comp_wav = TEMP_DIR / "voice_trimmed.wav"
    write_wav_mono(comp_wav, pcm_comp, sr)

    print("[2/5] Limpiando EQ de voz a 48kHz...")
    clean_wav = TEMP_DIR / "voice_clean_48k.wav"
    run_ffmpeg_voice_chain(comp_wav, clean_wav)
    voice_48, sr48 = read_wav_mono(clean_wav)

    print("[3/5] Alineando 183 palabras con faster-whisper...")
    words = align_script_words(comp_wav)
    caps = build_captions(words)
    final_dur = round(words[-1][2] + 0.30, 3)
    target_n = int(final_dur * sr48)
    voice_48 = np.pad(voice_48, (0, max(0, target_n - len(voice_48))))[:target_n]
    dur = final_dur

    def find_word(tok: str, occ: int = 1) -> int:
        cnt, nt = 0, norm_tok(tok)
        for idx, (w, _, _) in enumerate(words):
            if norm_tok(w) == nt:
                cnt += 1
                if cnt == occ:
                    return idx
        raise KeyError(f"Missing {tok} #{occ}")

    shot_defs: list[tuple[int, str]] = []
    for cue, occ, sname in SHOT_CUES:
        widx = max(0, find_word(cue, occ) + SHOT_OFFSETS.get(sname, 0))
        shot_defs.append((widx, sname))
    for k in range(1, len(shot_defs)):
        assert shot_defs[k][0] > shot_defs[k - 1][0], f"Shot order broken: {shot_defs}"

    print(f"[4/5] Mezclando funk nocturno + SFX caoticos (dur={dur:.3f}s)...")
    t_pol = words[find_word("pero", 3)][1]  # "!pero el banco oculto el fallo..."
    t_sir = words[find_word("sirenas", 1) - 3][1]
    silence_wins = [(max(0.0, t_pol - 0.42), t_pol + 0.05), (max(0.0, t_sir - 0.30), t_sir + 0.02)]
    music = synth_music(dur, sr48, silence_wins)
    sfx = synth_sfx_layer(dur, sr48, words, shot_defs)

    win = int(sr48 * 0.08)
    v_env = np.sqrt(np.convolve(voice_48 ** 2, np.ones(win) / win, mode="same"))
    speech_smooth = np.convolve(np.clip((v_env - 0.015) / 0.04, 0.0, 1.0), np.ones(int(sr48 * 0.22)) / int(sr48 * 0.22), mode="same")
    music_duck = (0.36 - 0.25 * speech_smooth)[:, None]

    mix = np.stack([voice_48, voice_48], axis=1) * 0.84 + music * music_duck * 0.90 + sfx * 0.62
    mix_wav = TEMP_DIR / "mix_pre_norm.wav"
    write_wav_stereo(mix_wav, mix, sr48)

    print("[5/5] Masterizando 2-pass loudnorm (-14.0 LUFS / -1.2 dBFS TP)...")
    stats = run_loudnorm_2pass(mix_wav, OUT_WAV)
    print("Master ok:", stats)

    shot_real = {name: words[idx][1] for idx, name in shot_defs}
    shot_start = {name: int(round(shot_real[name] * 30)) for _, name in shot_defs}
    old_total = int(math.ceil(dur * 30))
    lines = [
        f"// GENERATED for 05_cajero_zorro from mama.wav ({len(words)} words, {dur:.3f}s, {old_total} frames)",
        "export const FPS = 30;",
        f"export const OLD_TOTAL = {old_total};",
        f"export const WORDS: [string, number, number][] = {json.dumps(words, ensure_ascii=False)};",
        f"export const CAPS: [number, number][] = {json.dumps(caps)};",
        f"export const SHOT_START: Record<string, number> = {json.dumps(shot_start)};",
        f"export const SHOT_REAL: Record<string, number> = {json.dumps(shot_real)};",
        f"export const WORDS_REAL: [string, number, number][] = {json.dumps(words, ensure_ascii=False)};",
        f"export const END_REAL = {dur:.3f};",
        f"export const VOICE_END = {dur:.3f};",
        f"export const WARP: [number, number][] = [[0, 0], [{dur:.3f}, {dur:.3f}]];",
        "export const warp = (t: number) => t;",
        "",
    ]
    TIMELINE_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"TIMELINE escrita en {TIMELINE_TS} ({len(words)} palabras, {len(caps)} bloques, {dur:.3f}s, {old_total} frames)")
    for idx, name in shot_defs:
        print(f"  SHOT {name:<10s} @ {shot_real[name]:6.3f}s (f={shot_start[name]:4d}) -> {words[idx][0]}")


if __name__ == "__main__":
    main()
