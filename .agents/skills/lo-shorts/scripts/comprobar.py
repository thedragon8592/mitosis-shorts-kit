"""Entrada al checker original, adaptada de 26_rey/medir.ps1."""
import argparse
import importlib.util
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys

SKILL = Path(__file__).resolve().parents[1]
CHECKER = SKILL / "assets/fuentes/checker/scripts"


def palabras(path):
    obj = json.loads(path.read_text(encoding="utf-8-sig"))
    filas = obj.get("words") if isinstance(obj, dict) else obj
    if not isinstance(filas, list) or not filas:
        raise ValueError(f"Se esperaba una lista de palabras en {path}")
    previa = 0
    for n, fila in enumerate(filas, 1):
        if not isinstance(fila, dict) or not isinstance(fila.get("w"), str) or not fila["w"].strip():
            raise ValueError(f"Falta el texto de la palabra {n}")
        a, b = fila.get("s"), fila.get("e")
        if not all(type(x) in (float, int) and math.isfinite(x) for x in (a, b)) or not previa <= a <= b:
            raise ValueError(f"Revisa los segundos de inicio y final de la palabra {n}")
        previa = a
    if isinstance(obj, dict):
        return obj
    return dict(words=filas, text=" ".join(w["w"] for w in filas), model="project Spanish alignment")


def copiar_medidas(origen, destino):
    for nombre in ("summary.json", "frames.csv", "shots.csv", "transitions.csv", "pairs.csv"):
        shutil.copyfile(origen / nombre, destino / nombre)
    for nombre in ("stills", "strips"):
        fotos = origen / nombre
        if fotos.is_dir():
            (destino / nombre).mkdir()
            for jpg in fotos.glob("*.jpg"):
                shutil.copyfile(jpg, destino / nombre / jpg.name)
        else:
            print(f"Falta {nombre}/. La revisión visual queda incompleta.")


def main():
    parser = argparse.ArgumentParser(description="Mide el corte final o revisa mediciones previas de Rick’s Clips.")
    entrada = parser.add_mutually_exclusive_group(required=True)
    entrada.add_argument("video", nargs="?", type=Path, metavar="VIDEO")
    entrada.add_argument("--revisar", type=Path, metavar="GAUGE", help="Usar mediciones existentes sin renderizar ni medir")
    parser.add_argument("--out", required=True, type=Path, help="Directorio de salida nuevo")
    parser.add_argument("--shots", help="Inicios de plano en segundos separados por comas, o un archivo de tiempos")
    parser.add_argument("--words", type=Path, help="Palabras w, s, e alineadas con la mezcla final")
    parser.add_argument("--jobs", type=int, default=2, help="Procesos de movimiento, por defecto 2")
    args = parser.parse_args()
    if args.revisar and args.shots:
        parser.error("Los cambios de plano requieren medir otra vez el video.")
    if args.jobs < 1:
        parser.error("--jobs requiere un entero positivo.")
    if not (CHECKER / "compare.py").is_file():
        parser.error(f"Falta el checker integrado en {CHECKER}")
    out = args.out.resolve()
    if out.exists():
        parser.error(f"Elige una carpeta de salida nueva. Ya existe {out}")
    if args.revisar and args.revisar.resolve() in out.parents:
        parser.error("Guarda el nuevo informe fuera de la carpeta original.")
    if args.video and not args.video.is_file():
        parser.error(f"Falta el video {args.video}")
    archivo = args.words
    if not archivo and args.revisar and (args.revisar / "words.json").is_file():
        archivo = args.revisar / "words.json"
    transcripcion = palabras(archivo) if archivo else None
    env = dict(os.environ, PYTHONUTF8="1", OPENBLAS_NUM_THREADS="1", PYTHONDONTWRITEBYTECODE="1")
    # El proyecto guarda SciPy aparte para el Python de Windows.
    local = SKILL.parents[2] / "kit_v6_prueba/ricks-clips-checker/local"
    if (local / "scipy").is_dir() and importlib.util.find_spec("scipy") is None:
        env["PYTHONPATH"] = os.pathsep.join(filter(None, (str(local), env.get("PYTHONPATH"))))
    out.mkdir(parents=True, exist_ok=False)

    def ejecutar(programa, *params):
        registro = out / (programa + ".log")
        with registro.open("wb") as log:
            proc = subprocess.run([sys.executable, CHECKER / (programa + ".py"), *params],
                                  env=env, stdout=log, stderr=subprocess.STDOUT)
        if proc.returncode:
            detalle = registro.read_text(encoding="utf-8", errors="replace").splitlines()[-5:]
            raise RuntimeError(f"Falló {programa}. Ver {registro}\n" + "\n".join(detalle))

    if args.revisar:
        copiar_medidas(args.revisar, out)
        print("Se reutilizaron las mediciones existentes.")
    else:
        cortes = ["--shots", args.shots] if args.shots else []
        ejecutar("measure", args.video.resolve(), "--out", out, "--jobs", str(args.jobs), *cortes)
    if transcripcion:
        (out / "words.json").write_text(json.dumps(transcripcion, ensure_ascii=False), encoding="utf-8")
    trans_csv = out / "transitions.csv"
    if trans_csv.is_file() and not trans_csv.read_text(encoding="utf-8", errors="ignore").strip():
        trans_csv.write_bytes(b"\n")
    ejecutar("compare", out)
    resumen = json.loads((out / "summary.json").read_text(encoding="utf-8"))
    informe = json.loads((out / "report.json").read_text(encoding="utf-8"))
    medidos = [c for c in informe["checks"] if c.get("severity") is not None]
    patrones = [p for p in informe["patterns"] if p["holds"] is not None]
    print(f'{resumen["video"]} · {resumen["n_shots"]} planos ({resumen["shots_from"]})')
    print(f'{sum(c["severity"] == 0 for c in medidos)}/{len(medidos)} controles medidos dentro del rango.')
    print(f'{sum(p["holds"] is True for p in patrones)}/{len(patrones)} patrones medidos cumplidos.')
    print(f'Informe en {out / "report.md"}. Revisión visual pendiente en to_judge.md.')


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError, KeyError) as exc:
        sys.exit(str(exc))
