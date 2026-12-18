"""Instalador y verificador automático para Mitosis Studio (lo-shorts).

Ejecuta todo lo necesario para que una copia recién clonada del repositorio
funcione de forma idéntica en Windows, macOS o Linux:
  1. Comprueba Node.js, npm, FFmpeg y FFprobe.
  2. Instala las versiones exactas de three, postprocessing y esbuild en kit_v6_prueba/.
  3. Instala solo los paquetes de Python que falten desde requirements.txt.
  4. Asegura el navegador Chromium de Playwright si no está en caché.
  5. Verifica los 865 hashes SHA-256 de los archivos originales de lo-shorts.
  6. Lanza un render real de prueba (2 cuadros con --contraste) y limpia la carpeta temporal.
"""
from __future__ import annotations

import argparse
import importlib.util
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SKILL = ROOT / ".agents" / "skills" / "lo-shorts"
SCRIPTS = SKILL / "scripts"
PROJECT = ROOT / "kit_v6_prueba"

PY_REQUIRED = [
    ("numpy", "numpy>=2.0.0"),
    ("cv2", "opencv-python>=4.10.0"),
    ("PIL", "Pillow>=10.4.0"),
    ("playwright", "playwright>=1.49.0"),
    ("scipy", "scipy>=1.14.0"),
    ("pandas", "pandas>=2.2.0"),
    ("faster_whisper", "faster-whisper>=1.1.0"),
]


def run(cmd: list[str], cwd: Path | None = None) -> None:
    print(f"> {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=str(cwd) if cwd else None, check=True)


def check_bin(name: str, hint: str) -> str:
    found = shutil.which(name)
    if not found:
        sys.exit(f"ERROR: Falta '{name}' en el PATH.\n  Sugerencia: {hint}")
    return found


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sin-render", action="store_true", help="Omitir la prueba final de render de 2 cuadros")
    parser.add_argument("--sin-pip", action="store_true", help="No ejecutar pip install automáticamente")
    args = parser.parse_args()

    print("=== 1/6 Comprobando herramientas del sistema ===", flush=True)
    node = check_bin("node", "Instala Node.js 20+ desde https://nodejs.org/")
    npm = check_bin("npm", "Viene incluido con Node.js 20+ (https://nodejs.org/)")
    check_bin("ffmpeg", "Windows: winget install Gyan.FFmpeg | macOS: brew install ffmpeg | Linux: sudo apt install ffmpeg")
    check_bin("ffprobe", "Se instala junto con FFmpeg.")
    run([node, "--version"])
    run([npm, "--version"])

    print("\n=== 2/6 Instalando motor 3D exacto en kit_v6_prueba/ ===", flush=True)
    if not (PROJECT / "package.json").is_file():
        sys.exit(f"ERROR: No se encontró {PROJECT / 'package.json'}")
    run([npm, "install", "--no-audit", "--no-fund"], cwd=PROJECT)

    print("\n=== 3/6 Comprobando paquetes de Python ===", flush=True)
    missing = [spec for mod, spec in PY_REQUIRED if importlib.util.find_spec(mod) is None]
    if missing:
        if args.sin_pip:
            print("AVISO: Faltan paquetes Python (omitidos por --sin-pip):", ", ".join(missing))
        else:
            run([sys.executable, "-m", "pip", "install", *missing])
    else:
        print("Todos los paquetes de Python requeridos ya están instalados.", flush=True)

    print("\n=== 4/6 Comprobando Chromium de Playwright ===", flush=True)
    has_chrome = False
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            exe = Path(p.chromium.executable_path)
            has_chrome = exe.is_file()
            print(f"Chromium Playwright: {exe} (existe={has_chrome})", flush=True)
    except Exception as exc:
        print(f"No se pudo consultar Playwright aún: {exc}", flush=True)
    if not has_chrome:
        run([sys.executable, "-m", "playwright", "install", "chromium"])

    print("\n=== 5/6 Verificando integridad SHA-256 de lo-shorts ===", flush=True)
    sys.path.insert(0, str(SCRIPTS))
    import integrar  # noqa: E402
    integrar.integrity()

    if not args.sin_render:
        print("\n=== 6/6 Ejecutando render de verificación (aula, 2 cuadros, --contraste) ===", flush=True)
        smoke = PROJECT / "out" / "_verificacion_inicial"
        if smoke.exists():
            shutil.rmtree(smoke)
        run(
            [
                sys.executable,
                "-B",
                str(SCRIPTS / "integrar.py"),
                "--escena",
                "aula",
                "--out",
                str(smoke),
                "--ancho",
                "360",
                "--frames",
                "0,43",
                "--contraste",
            ],
            cwd=ROOT,
        )
        out_dir = smoke / "aula" / "360"
        for expected in ("000.png", "043.png", "planos.png", "fotografia.json"):
            target = out_dir / expected
            if not target.is_file():
                sys.exit(f"ERROR: Falta salida esperada {target}")
        shutil.rmtree(smoke)
        print("Render de verificación completado y carpeta temporal limpiada.", flush=True)
    else:
        print("\n=== 6/6 Render de verificación omitido (--sin-render) ===", flush=True)

    print("\nMITOSIS_SETUP_OK", flush=True)


if __name__ == "__main__":
    main()
