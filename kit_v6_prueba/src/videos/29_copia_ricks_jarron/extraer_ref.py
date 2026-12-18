"""Extrae los primeros 10.000 s (300 cuadros) de VS1Z_Q-Klt8.mp4 como referencia exacta."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
SRC = ROOT / "videos_referencia_y_pruebas/ricks_clips/VS1Z_Q-Klt8.mp4"
OUT = ROOT / "kit_v6_prueba/out/copia_rick_jarron/ref"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    ref_mp4 = OUT / "ref_0_10s.mp4"
    ref_wav = OUT / "ref_audio_10s.wav"

    subprocess.run(
        ["ffmpeg", "-y", "-i", str(SRC), "-t", "10.000", "-r", "30",
         "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-an",
         str(ref_mp4)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    has_audio = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(SRC)],
        capture_output=True, text=True,
    ).stdout.strip()
    if has_audio:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(SRC), "-t", "10.000", "-vn",
             "-ar", "48000", "-ac", "2", str(ref_wav)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    else:
        print("NO_AUDIO_STREAM_IN_REF_VIDEO")

    key_frames = [0, 18, 48, 66, 84, 96, 132, 150, 168, 204, 240, 276]
    sheet_frames = list(range(0, 300, 12))  # 25 frames

    cap = cv2.VideoCapture(str(SRC))
    thumbs = []
    for f in range(300):
        ok, bgr = cap.read()
        if not ok:
            break
        if f in key_frames:
            cv2.imwrite(str(OUT / f"F{f:03d}.png"), bgr)
        if f in sheet_frames:
            rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
            thumbs.append((f, Image.fromarray(rgb).resize((216, 384), Image.Resampling.LANCZOS)))
    cap.release()

    cols = 5
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 224 + 8, rows * 412 + 8), "#101420")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
    for idx, (f, im) in enumerate(thumbs):
        x = 8 + (idx % cols) * 224
        y = 8 + (idx // cols) * 412
        sheet.paste(im, (x, y))
        draw.text((x + 6, y + 388), f"F{f:03d}  {f/30:.2f}s", fill="#ffd97d", font=font)
    sheet.save(OUT / "ref_sheet_10s.jpg", quality=92)

    # Extraer tiempos de palabra con faster-whisper si hay audio disponible
    words = []
    if ref_wav.is_file():
        try:
            from faster_whisper import WhisperModel
            model = WhisperModel("base", device="cpu", compute_type="int8")
            segs, _ = model.transcribe(str(ref_wav), language="en", word_timestamps=True)
            for seg in segs:
                for w in seg.words or []:
                    tok = w.word.strip()
                    if tok and w.start < 10.0:
                        words.append({"w": tok, "s": round(float(w.start), 3), "e": round(min(10.0, float(w.end)), 3)})
            print(f"WHISPER_WORDS={len(words)}")
        except Exception as exc:
            print(f"WHISPER_FALLBACK: {exc}")

    if not words:
        # Respaldo aproximado sobre el guion real de 0..10 s (se ajustara revisando ref_sheet_10s.jpg)
        raw = [
            ("He", 0.00, 0.14), ("put", 0.14, 0.28), ("a", 0.28, 0.36), ("bronze", 0.36, 0.66),
            ("ball", 0.66, 0.94), ("in", 0.94, 1.08), ("a", 1.08, 1.18), ("dragon's", 1.18, 1.62),
            ("mouth", 1.62, 2.02), ("and", 2.02, 2.18), ("told", 2.18, 2.46), ("the", 2.46, 2.58),
            ("emperor,", 2.58, 3.06), ("if", 3.10, 3.24), ("this", 3.24, 3.44), ("ever", 3.44, 3.70),
            ("falls", 3.70, 4.08), ("out,", 4.08, 4.46), ("run!", 4.58, 5.18),
            ("The", 5.26, 5.40), ("whole", 5.40, 5.64), ("court", 5.64, 5.96), ("burst", 5.96, 6.26),
            ("out", 6.26, 6.44), ("laughing.", 6.44, 7.12),
            ("You", 7.20, 7.36), ("see,", 7.36, 7.64), ("there", 7.64, 7.82), ("were", 7.82, 7.98),
            ("eight", 7.98, 8.24), ("dragons", 8.24, 8.66), ("coiled", 8.66, 9.04),
            ("around", 9.04, 9.36), ("a", 9.36, 9.46), ("giant", 9.46, 9.80), ("bronze", 9.80, 10.00),
        ]
        words = [{"w": w, "s": s, "e": e} for w, s, e in raw]

    # Garantizar orden no decreciente exigido por comprobar.py
    prev_s = 0.0
    for item in words:
        item["s"] = max(prev_s, item["s"])
        item["e"] = max(item["s"], item["e"])
        prev_s = item["s"]

    (OUT / "words_10s.json").write_text(json.dumps(words, indent=2, ensure_ascii=False), encoding="utf-8")

    # Agrupar en bloques de 1-2 palabras estilo Rick's Clips
    caps = []
    i = 0
    while i < len(words):
        if i + 1 < len(words) and len(words[i]["w"]) + len(words[i + 1]["w"]) <= 11 and not words[i]["w"].endswith((".", "!", ",")):
            txt = f"{words[i]['w']} {words[i + 1]['w']}"
            sf = int(round(words[i]["s"] * 30))
            ef = int(round(words[i + 1]["e"] * 30))
            i += 2
        else:
            txt = words[i]["w"]
            sf = int(round(words[i]["s"] * 30))
            ef = int(round(words[i]["e"] * 30))
            i += 1
        caps.append({"text": txt, "start": max(0, sf), "end": min(299, max(sf, ef))})
    (OUT / "captions_10s.json").write_text(json.dumps(caps, indent=2, ensure_ascii=False), encoding="utf-8")
    print("REF_EXTRACTED_OK")
    for w in words:
        print(f"  {w['s']:5.2f}-{w['e']:5.2f} {w['w']}")


if __name__ == "__main__":
    main()
