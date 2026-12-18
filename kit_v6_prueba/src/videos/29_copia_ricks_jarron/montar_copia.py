"""Ensambla la copia final 1080x1920 (30 fps, 300 cuadros = 10.000 s):
- Aplica fundido cruzado de 7 cuadros entre crudos 221..227 y 228..234 (307 -> 300 cuadros).
- Quema los subtitulos exactos estilo Rick's Clips (blanco puro con contorno negro grueso a ~70% Y).
- Mezcla la pista ambiental/SFX sin voz sintetica (palacio_sfx_master.wav).
- Genera el video comparativo lado a lado (Original vs Copia) y la hoja de 6 momentos clave.
"""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
RAW_DIR = ROOT / "kit_v6_prueba/out/copia_rick_jarron/final/escena/1080"
_REF_OUT = ROOT / "kit_v6_prueba/out/copia_rick_jarron/ref"
REF_DIR = _REF_OUT if (_REF_OUT / "captions_10s.json").is_file() else Path(__file__).resolve().parent / "ref"
AUDIO_WAV = ROOT / "kit_v6_prueba/out/copia_rick_jarron/audio/palacio_sfx_master.wav"
OUT_DIR = ROOT / "videos_finales/26_copia_ricks_jarron"
OUT_DIR.mkdir(parents=True, exist_ok=True)

OUT_MP4 = OUT_DIR / "Copia-Ricks-Clips-10s.mp4"
COMP_MP4 = OUT_DIR / "Comparacion-Original-vs-Copia-10s.mp4"
COMP_JPG = OUT_DIR / "Comparacion-Original-vs-Copia.jpg"

W, H, FPS = 1080, 1920, 30
TOTAL_OUT = 300
DISSOLVE_START = 221
DISSOLVE_LEN = 7  # 307 crudos - 7 = 300 finales


def load_font(size):
    candidates = [
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
        r"C:\Windows\Fonts\ariblk.ttf",
    ]
    for p in candidates:
        if Path(p).is_file():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load_raw(idx):
    p = RAW_DIR / f"{idx:03d}.png"
    if not p.is_file():
        raise FileNotFoundError(f"Falta el cuadro crudo {p}")
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.uint8)


def draw_caption(im, text, age):
    if not text:
        return im
    # Sutil rebote pop-in de 3 cuadros al entrar cada frase
    scale = [0.92, 1.04, 1.01][age] if age < 3 else 1.0
    size = int(round(78 * scale))
    font = load_font(size)
    draw = ImageDraw.Draw(im)
    bbox = draw.textbbox((0, 0), text, font=font, stroke_width=12)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    x = (W - tw) // 2 - bbox[0]
    y = int(H * 0.70) - th // 2 - bbox[1]
    # Sombra suave negra debajo del contorno
    draw.text((x, y + 5), text, font=font, fill=(0, 0, 0), stroke_width=12, stroke_fill=(0, 0, 0))
    draw.text((x, y), text, font=font, fill=(255, 255, 255), stroke_width=11, stroke_fill=(0, 0, 0))
    return im


def main():
    captions = json.loads((REF_DIR / "captions_10s.json").read_text(encoding="utf-8"))

    def get_caption(f):
        for c in captions:
            if c["start"] <= f < c["end"]:
                return c["text"], f - c["start"]
        return "", 0

    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-i", str(AUDIO_WAV),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-crf", "16", "-preset", "medium",
        "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
        "-color_trc", "bt709", "-colorspace", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        str(OUT_MP4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    key_frames = {}
    key_ids = {0, 48, 84, 132, 204, 276}
    for f in range(TOTAL_OUT):
        if f < DISSOLVE_START:
            arr = load_raw(f)
        elif f < DISSOLVE_START + DISSOLVE_LEN:
            k = f - DISSOLVE_START
            alpha = (k + 1) / (DISSOLVE_LEN + 1)
            a = load_raw(DISSOLVE_START + k).astype(np.float32)
            b = load_raw(DISSOLVE_START + DISSOLVE_LEN + k).astype(np.float32)
            arr = np.clip(a * (1.0 - alpha) + b * alpha, 0, 255).astype(np.uint8)
        else:
            arr = load_raw(f + DISSOLVE_LEN)

        im = Image.fromarray(arr, mode="RGB")
        txt, age = get_caption(f)
        im = draw_caption(im, txt, age)
        if f in key_ids:
            key_frames[f] = im.copy()
        proc.stdin.write(im.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        sys.exit(f"ffmpeg fallo con codigo {rc}")
    print("VIDEO_OK:", OUT_MP4)

    # Generar video comparativo lado a lado (Original izquierda vs Nuestra copia derecha)
    ref_mp4 = REF_DIR / "ref_0_10s.mp4"
    font_path = r"C\:/Windows/Fonts/arialbd.ttf"
    fc = (
        f"[0:v]scale=540:960:flags=lanczos,pad=540:1020:0:60:color=#11131d,"
        f"drawtext=fontfile='{font_path}':text='ORIGINAL (Ricks Clips)':fontcolor=white:fontsize=26:x=(w-text_w)/2:y=17[L];"
        f"[1:v]scale=540:960:flags=lanczos,pad=540:1020:0:60:color=#11131d,"
        f"drawtext=fontfile='{font_path}':text='NUESTRA COPIA (lo-shorts)':fontcolor=#ffd978:fontsize=26:x=(w-text_w)/2:y=17[R];"
        f"[L][R]hstack=inputs=2[V]"
    )
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(ref_mp4),
        "-i", str(OUT_MP4),
        "-filter_complex", fc,
        "-map", "[V]", "-map", "1:a:0",
        "-c:v", "libx264", "-crf", "18", "-preset", "medium",
        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
        "-shortest", "-movflags", "+faststart",
        str(COMP_MP4),
    ], check=True)
    print("COMP_VIDEO_OK:", COMP_MP4)

    # Hoja comparativa JPG de 6 momentos clave (2 columnas de pares x 3 filas)
    ordered = [0, 48, 84, 132, 204, 276]
    pw, ph = 360, 640
    gap = 12
    header = 44
    cell_w = pw * 2 + gap
    cell_h = ph + header
    pad = 24
    sheet = Image.new("RGB", (pad * 3 + cell_w * 2, pad * 4 + cell_h * 3), (18, 20, 30))
    draw = ImageDraw.Draw(sheet)
    f_hdr = load_font(24)
    for idx, fid in enumerate(ordered):
        col = idx % 2
        row = idx // 2
        x0 = pad + col * (cell_w + pad)
        y0 = pad + row * (cell_h + pad)
        ref_im = Image.open(REF_DIR / f"F{fid:03d}.png").convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        our_im = key_frames[fid].resize((pw, ph), Image.Resampling.LANCZOS)
        sheet.paste(ref_im, (x0, y0 + header))
        sheet.paste(our_im, (x0 + pw + gap, y0 + header))
        draw.text((x0 + 8, y0 + 10), f"F{fid:03d} ({fid/30:.2f} s) — ORIGINAL", font=f_hdr, fill=(235, 240, 250))
        draw.text((x0 + pw + gap + 8, y0 + 10), "COPIA (lo-shorts)", font=f_hdr, fill=(255, 217, 120))
    sheet.save(COMP_JPG, quality=94)
    print("COMP_JPG_OK:", COMP_JPG)

    # Verificar con ffprobe
    info = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels",
        "-of", "json", str(OUT_MP4),
    ], text=True)
    print("FFPROBE_OUT:", info)


if __name__ == "__main__":
    main()
