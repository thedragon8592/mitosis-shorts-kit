"""Curva de labios de un solo actor a 30 fps, sobre voz y palabras ya editadas.

python -B scripts/voz_v2.py voz.wav words.json --actor profe --turnos turnos.json --out profe.json
Python 3.10+, NumPy y ffmpeg. La salida queda fuera de la skill.
words.json admite [{w,s,e}], [[texto,s,e]], {"words":[...]} o los segmentos
de Whisper con word/start/end. Tiempos en segundos desde el inicio del WAV.
Se puede indicar speaker o actor y una lectura "pron" para cifras y siglas.
turnos.json contiene [{actor,s,e}, ...] con intervalos de diálogo [s,e).
Para una voz solista basta --actor. En una mezcla usar turnos o etiquetar
cada palabra. Omitir la narración externa de los turnos interpretados.
Exportar una curva por actor. Para voces simultáneas usar pistas aisladas.

La función de Rick aporta la interpolación, el RMS de dos cuadros y los
acentos. Solo se sustituye su separador silábico inglés en la instancia local.
El cuadro cero de Three corresponde al cuadro uno de Rick. La puerta adicional
de un cuadro evita que una vocal vecina abra la boca en silencio. Los tiempos
internos de sílaba son estimaciones, no alineación fonética. El acento es un
pulso en la primera sílaba según el original, no análisis de énfasis prosódico.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import re
import runpy
import subprocess
import unicodedata

import numpy as np

HOME = Path(__file__).resolve().parents[1]
RICK = HOME / "assets/fuentes/rick-style/kit/rick-match/stories/01-salted-cows/rig/lipsync.py"
FPS = 30
HZ = 8000
DIGITOS_ES = "cero uno dos tres cuatro cinco seis siete ocho nueve".split()
DIGITOS_EN = "zero one two three four five six seven eight nine".split()
PLANA = str.maketrans("áéíóúü", "aeiouu")
CERRADA = dict(open=0., wide=.85, round=0., teeth=0., shut=True, accent=0., active=False)


def silabas_en(texto):
    """Separador silábico inglés (para el canal hermano Mitosis EN), con soporte de cifras."""
    texto = unicodedata.normalize("NFC", texto.lower())
    texto = re.sub(r"[0-9]", lambda m: " " + DIGITOS_EN[int(m[0])] + " ", texto)
    grupos = []
    for w in re.findall(r"[a-z]+", texto):
        on, i = "", 0
        sub = []
        while i < len(w):
            if w[i] in "aeiouy" and not (w[i] == "y" and i == 0):
                j = i
                while j < len(w) and w[j] in "aeiouy":
                    j += 1
                v = "i" if w[i] == "y" else w[i]
                sub.append((on, v))
                on = ""
                i = j
            else:
                on += w[i]
                i += 1
        if len(sub) > 1 and sub[-1][1] == "e" and w.endswith("e") and not w.endswith(("le", "ee")):
            sub.pop()
        grupos.extend(sub or [(on, "a")])
    return grupos or [("", "a")]


def silabas(texto):
    """Conservar e final, ü y el hiato tónico. Preferir el núcleo fuerte del diptongo."""
    texto = unicodedata.normalize("NFC", texto.lower())
    texto = re.sub(r"([qg])u(?=[eiéí])", r"\1", texto)
    texto = re.sub(r"y\b", "i", texto)
    texto = re.sub(r"[0-9]", lambda m: " " + DIGITOS_ES[int(m[0])] + " ", texto)
    grupos = []
    for token in re.findall(r"[a-záéíóúüñ]+", texto):
        ult = 0
        for v in re.finditer(r"[aeiouáéíóúü]", token):
            ataque = token[ult:v.start()]
            actual = v[0]
            if ult and not ataque and actual not in "íú" and token[ult-1] not in "íú":
                previo = grupos[-1][1]
                if previo in "iu" or actual in "iuü":
                    if previo in "iu":
                        grupos[-1] = (grupos[-1][0], actual.translate(PLANA))
                    ult = v.end()
                    continue
            grupos.append((ataque, actual.translate(PLANA)))
            ult = v.end()
        if not ult:
            grupos.append((token, "a"))
    return grupos or [("", "a")]


def leer(path, campo):
    obj = json.loads(path.read_text(encoding="utf-8-sig"))
    if isinstance(obj, dict):
        if campo == "words" and "words" not in obj and "segments" in obj:
            obj = [w for seg in obj["segments"] for w in seg.get("words", [])]
        else:
            obj = obj.get(campo)
    if not isinstance(obj, list) or not obj:
        raise ValueError(f"Falta la lista {campo} en {path}")
    filas = []
    for i, w in enumerate(obj):
        if campo == "words" and isinstance(w, list) and len(w) == 3:
            w = dict(w=w[0], s=w[1], e=w[2])
        if not isinstance(w, dict):
            raise ValueError(f"Elemento incorrecto en {campo}[{i}]")
        s, e = w.get("s", w.get("start")), w.get("e", w.get("end"))
        if (not all(type(v) in (float, int) and math.isfinite(v) for v in (s, e))
                or not 0 <= s < e):
            raise ValueError(f"Revisa el intervalo de {campo}[{i}] en segundos")
        row = dict(s=s, e=e)
        quien = w.get("actor", w.get("speaker"))
        if quien is not None:
            if not isinstance(quien, str) or not quien.strip():
                raise ValueError(f"Nombre vacío de actor en {campo}[{i}]")
            row["speaker"] = quien.strip()
        if campo == "words":
            for k, txt in (("w", w.get("w", w.get("word"))), ("pron", w.get("pron"))):
                if k == "pron" and txt is None:
                    continue
                if not isinstance(txt, str) or not txt.strip():
                    raise ValueError(f"Revisa {k} en {campo}[{i}]")
                row[k] = txt.strip()
        elif not quien:
            raise ValueError(f"Falta actor en {campo}[{i}]")
        filas.append(row)
    return sorted(filas, key=lambda x: x["s"])


def asignar(words, turnos, actor):
    if turnos:
        for a, b in zip(turnos, turnos[1:]):
            if a["e"] > b["s"]:
                raise ValueError("Turnos solapados. Separa voces simultáneas en pistas independientes.")
    elif any("speaker" in w for w in words) and not all("speaker" in w for w in words):
        raise ValueError("Etiqueta todas las palabras o pasa --turnos para identificar a cada actor.")
    seleccion = []
    for w in words:
        if w.get("speaker", actor) != actor:
            continue
        s, e = w["s"], w["e"]
        if turnos:
            # La palabra pertenece a un solo turno. Nunca repartirla entre dos bocas.
            t = (s + e) / 2
            turno = next((r for r in turnos if r["s"] <= t < r["e"]), None)
            if not turno or turno["speaker"] != actor:
                continue
            s, e = max(s, turno["s"]), min(e, turno["e"])
        if seleccion and seleccion[-1]["e"] > s:
            raise ValueError(f"Marcas solapadas para {actor} en {s:g} s. Corrige el JSON editado.")
        seleccion.append(dict(s=s, e=e, w=w.get("pron", w["w"])))
    if not seleccion:
        raise ValueError(f"No se encontraron palabras para {actor}")
    return seleccion


def nivel(wav):
    # Una ventana [f/30, (f+1)/30) que no invade el cuadro de al lado.
    raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(wav),
                          "-ac", "1", "-ar", str(HZ), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<i2").astype(np.float64) / 32768
    if not len(x):
        raise ValueError("El WAV está vacío")
    total = math.ceil(len(x) * FPS / HZ)
    indices = np.minimum(len(x), np.arange(total + 1) * HZ // FPS)
    energia = np.r_[0., np.cumsum(x*x)]
    return np.sqrt(np.diff(energia[indices]) / np.diff(indices)), len(x) / HZ


def generar(wav, words, actor, turnos=None, total=None, db=-52.0, idioma="es"):
    """frames[f] da la pose en tiempo f / 30. wide es un multiplicador, no un porcentaje."""
    if not actor.strip() or (total is not None and total < 1) or not (-120 <= db <= 0):
        raise ValueError("Revisa actor, duración y umbral de silencio")
    sep = silabas_en if idioma == "en" else silabas
    rms, duracion = nivel(wav)
    for fila in words + (turnos or []):
        if fila["e"] > duracion + 1/FPS:
            raise ValueError("Las marcas exceden el WAV. Usa palabras y turnos del mismo corte.")
    mine = asignar(words, turnos, actor)
    total = total if total is not None else len(rms)
    frames = [CERRADA.copy() for _ in range(total)]
    # Instancia privada del módulo. No importa bpy, no instala paquetes ni reescribe la fuente.
    track = runpy.run_path(str(RICK))["mouth_track"]
    track.__globals__["syllables"] = sep
    n = min(total, len(rms))
    raw = track(mine, [(0., duracion)], 0., fps=FPS, audio=str(wav), nf=n)
    umbral = 10 ** (db / 20)
    cierres = []
    for wd in mine:
        inicio = math.ceil(wd["s"] * FPS)
        fin = min(n, math.ceil(wd["e"] * FPS))
        partes = sep(wd["w"])
        paso = (wd["e"] - wd["s"]) / len(partes)
        sellar = set()
        for k, (ataque, _) in enumerate(partes):
            if any(c in ataque for c in "mbp"):
                # Un inicio fraccional necesita al menos un cuadro cerrado después del redondeo.
                f = min(fin-1, math.ceil((wd["s"] + k*paso)*FPS))
                if inicio <= f < fin:
                    sellar.add(f)
        letras = "".join(c for c in wd["w"].lower() if c.isalpha())
        if letras.endswith(("m", "b", "p")) and fin > inicio:
            sellar.add(fin-1)
        if letras and set(letras) <= set("mbph"):
            sellar.update(range(inicio, fin))
        cierres.extend(sorted(sellar))
        for f in range(inicio, fin):
            if rms[f] < umbral:
                continue
            v = raw[f+1]
            if f in sellar or v["o"] < .02:
                frames[f] = dict(CERRADA, active=True)
                continue
            frames[f] = dict(open=round(v["o"], 5), wide=round(v["w"], 5),
                             round=round(max(0., min(1., (.93-v["w"])/.45)), 5),
                             teeth=round(v["t"], 5), shut=False,
                             accent=round(v["acc"], 5), active=True)
    return dict(fps=FPS, actor=actor, frames=frames, words=words, cierresMBP=cierres,
                umbralDb=db, duracionWav=duracion)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("wav", type=Path)
    ap.add_argument("words", type=Path)
    ap.add_argument("--actor", required=True, help="Nombre del actor. Se distingue entre mayúsculas y minúsculas.")
    ap.add_argument("--turnos", type=Path, help="Lista de intervalos por hablante, en segundos del montaje.")
    ap.add_argument("--total", type=int, help="Número de cuadros a 30 fps. Recorta o completa con silencio.")
    ap.add_argument("--umbral-db", type=float, default=-52, help="Puerta de silencio en dBFS. Por defecto -52.")
    ap.add_argument("--idioma", choices=["es", "en"], default="es", help="Separación silábica: es (Mitosis ES) o en (Mitosis EN).")
    ap.add_argument("--out", required=True, type=Path, help="Archivo JSON nuevo para este actor.")
    a = ap.parse_args()
    if a.out.resolve().is_relative_to(HOME):
        ap.error("Guarda los resultados fuera de la skill")
    if a.out.exists():
        ap.error("La salida ya existe. Usa un nombre nuevo para conservarla.")
    try:
        data = generar(a.wav, leer(a.words, "words"), a.actor,
                       leer(a.turnos, "turnos") if a.turnos else None, a.total, a.umbral_db, a.idioma)
        a.out.parent.mkdir(parents=True, exist_ok=True)
        with a.out.open("x", encoding="utf8") as f:
            json.dump(data, f, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        ap.error(str(exc))
    frames = data["frames"]
    print(f'{a.actor}: {len(frames)} cuadros, {sum(f["active"] for f in frames)} activos, '
          f'{len(data["cierresMBP"])} cierres M/B/P. {a.out}')


if __name__ == "__main__":
    main()
