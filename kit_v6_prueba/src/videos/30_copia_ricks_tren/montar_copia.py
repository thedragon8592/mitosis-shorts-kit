"""Ensambla la copia final 1080x1920 (30 fps, 300 cuadros = 10.000 s, plano secuencia sin cortes).
- Aplica la leccion #4 del jarron: borde de subtitulo gris carbon #1a1822 en lugar de #000000 puro
  para no aplastar Y05 ni inflar el porcentaje de negros < 12.
- Mezcla la pista ambiental/SFX sin voz sintetica (tren_sfx_master.wav).
- Genera video final, video comparativo lado a lado y hoja JPG de 6 momentos clave.
"""
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
RAW_DIR = ROOT / "kit_v6_prueba/out/copia_rick_tren/final/escena/1080"
_REF_OUT = ROOT / "kit_v6_prueba/out/copia_rick_tren/ref"
REF_DIR = _REF_OUT if (_REF_OUT / "captions_10s.json").is_file() else Path(__file__).resolve().parent / "ref"
AUDIO_WAV = ROOT / "kit_v6_prueba/out/copia_rick_tren/audio/tren_sfx_master.wav"
OUT_DIR = ROOT / "videos_finales/27_copia_ricks_tren"
OUT_DIR.mkdir(parents=True, exist_ok=True)

OUT_MP4 = OUT_DIR / "Copia-Tren-Ricks-Clips-10s.mp4"
COMP_MP4 = OUT_DIR / "Comparacion-Tren-Original-vs-Copia-10s.mp4"
COMP_JPG = OUT_DIR / "Comparacion-Tren-Original-vs-Copia.jpg"

W, H, FPS, TOTAL = 1080, 1920, 30, 300
STROKE_CARBON = (26, 24, 34)  # #1a1822 (evita negros absolutos < 12)


def load_font(size):
    for p in (r"C:\Windows\Fonts\ariblk.ttf", r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeuib.ttf"):
        if Path(p).is_file():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def draw_caption(im, text, age):
    if not text:
        return im
    scale = [0.92, 1.04, 1.01][age] if age < 3 else 1.0
    font = load_font(int(round(74 * scale)))
    draw = ImageDraw.Draw(im)
    bbox = draw.textbbox((0, 0), text, font=font, stroke_width=11)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (W - tw) // 2 - bbox[0]
    y = int(H * 0.70) - th // 2 - bbox[1]
    draw.text((x, y + 4), text, font=font, fill=STROKE_CARBON, stroke_width=11, stroke_fill=STROKE_CARBON)
    draw.text((x, y), text, font=font, fill=(255, 255, 255), stroke_width=10, stroke_fill=STROKE_CARBON)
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
    key_ids = {0, 60, 96, 180, 228, 288}
    for f in range(TOTAL):
        p = RAW_DIR / f"{f:03d}.png"
        if not p.is_file():
            raise FileNotFoundError(f"Falta cuadro crudo {p}")
        im = Image.open(p).convert("RGB")
        txt, age = get_caption(f)
        im = draw_caption(im, txt, age)
        if f in key_ids:
            key_frames[f] = im.copy()
        proc.stdin.write(im.tobytes())

    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit("ffmpeg fallo al codificar el video final del tren")
    print("TRAIN_VIDEO_OK:", OUT_MP4)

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
    print("TRAIN_COMP_VIDEO_OK:", COMP_MP4)

    ordered = [0, 60, 96, 180, 228, 288]
    pw, ph, gap, header, pad = 360, 640, 12, 44, 24
    cell_w, cell_h = pw * 2 + gap, ph + header
    sheet = Image.new("RGB", (pad * 3 + cell_w * 2, pad * 4 + cell_h * 3), (18, 20, 30))
    draw = ImageDraw.Draw(sheet)
    f_hdr = load_font(22)
    for idx, fid in enumerate(ordered):
        col, row = idx % 2, idx // 2
        x0, y0 = pad + col * (cell_w + pad), pad + row * (cell_h + pad)
        ref_im = Image.open(REF_DIR / f"F{fid:03d}.png").convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        our_im = key_frames[fid].resize((pw, ph), Image.Resampling.LANCZOS)
        sheet.paste(ref_im, (x0, y0 + header))
        sheet.paste(our_im, (x0 + pw + gap, y0 + header))
        draw.text((x0 + 8, y0 + 10), f"F{fid:03d} ({fid/30:.2f} s) - ORIGINAL", font=f_hdr, fill=(235, 240, 250))
        draw.text((x0 + pw + gap + 8, y0 + 10), "COPIA (lo-shorts)", font=f_hdr, fill=(255, 217, 120))
    sheet.save(COMP_JPG, quality=94)
    print("TRAIN_COMP_JPG_OK:", COMP_JPG)

    info = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels",
        "-of", "json", str(OUT_MP4),
    ], text=True)
    print("FFPROBE_OUT:", info)


if __name__ == "__main__":
    main()
