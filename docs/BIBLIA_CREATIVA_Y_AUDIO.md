# Biblia Creativa, Guion y Audio — Mitosis Studio

Esta guía condensa todo lo aprendido y probado en producción para que **Mitosis (English)** y **Mitosis (Español)** tengan la misma identidad cinematográfica, alta retención y seguridad de monetización (pasar la *"Prueba del Silencio"* en menos de 1 segundo sin parecer una copia genérica).

---

## 1. Identidad Visual Propia

- **Dibujo 2D expresivo + Mundo 3D con volumen real:** personajes planos con tinta oscura, rostros claros y legibles, y vestuario con oficio (`reparto.py` + accesorios 3D delgados en capa `PEOPLE = 1`), actuando dentro de escenarios 3D iluminados y con sombras reales en `Three.js` (sin Blender).
- **La mascota del canal — El Zorro con bandana roja (`lo-zorro`):** en episodios originales de **Mitosis**, incluir al zorro expresivo con pañuelo rojo interactuando en primer o segundo plano (reacciones, travesuras, objetos en el hocico y gag final cómico) para que la audiencia reconozca la marca sin audio.
- **Paletas según la historia (nunca beige genérico plano):**
  - En historias nocturnas modernas: cielos índigo/púrpura profundos con contraste cálido/frío (cian, dorado, ámbar, magenta) y luz controlada sin quemar caras.
  - En historias históricas o diurnas: luz natural con rebote frío en sombras, aberturas reales hacia el exterior y color adaptado al lugar (`~33–38 %` saturación en interiores de piedra apagados; `~55–60 %` en exteriores soleados).
- **Cero rebote ocioso:** los personajes pisan firme el suelo cuando están quietos.
- **Subtítulos legibles y seguros:** bloques cortos de `1–3` palabras centrados al `~70 %` de altura vertical, con **contorno gris carbón `#1a1822`** (nunca `#000000` puro) para mantener los negros limpios y legibles.

---

## 2. Las 3 Reglas Críticas de Dirección

1. **Los personajes NO narran la historia:**
   - Durante el 95–98 % del video (mientras habla el narrador en off), los personajes **actúan en silencio** (`talk: false`) usando ojos, gestos, manos, props, sudor y reacciones escalonadas.
   - Mueve la boca (`talk: true`) **únicamente** en los fotogramas exactos de una cita hablada directa (ej. `"Free money?"` / `"¿Dinero infinito?"`).
2. **La cámara nunca se queda muerta:**
   - Fórmula probada: **impulso rápido → frenado suave → respiración viva** (`0–1 %` de cuadros quietos en `revisarCamara`).
   - Alterna escala dentro de la misma toma antes de cortar. Usa **corte seco** para cambios de sujeto dentro de la misma charla, **fundido cruzado de `6–7` cuadros (`0.23 s`)** para saltos explicativos, o **barridos naturales** (humo, borde de acantilado, objeto cercano) en planos secuencia.
3. **Escenarios complejos llenos de "vida real olvidada" (3 capas de profundidad):**
   - **Primer plano:** un objeto cercano que da escala y profundidad.
   - **Plano medio:** la acción principal + detalles cotidianos que no menciona el guion (bicicletas apoyadas, cajas con cinta, tazas de café olvidadas, tableros de corcho, cables, botes de basura, tuberías, garrafones, cactus, postes).
   - **Fondo lejano:** arquitectura, ventanas **abiertas de verdad** hacia un exterior con cielo/nubes, horizonte o barrio lejano (todo dentro de `< 74 m` porque `look.js` fija `far = 80`).

---

## 3. Fórmula de Guion de 5 Bloques (`45–60 s` | `170–205` palabras)

1. **Bloque 1 — Gancho visual absurdo (`0–4 s`):** una sola frase arrancando en `0.00 s` con una acción física impactante o inexplicable. Cero saludos (*"Hey guys"* / *"Hola chicos"*).
2. **Bloque 2 — Regla / problema + cita corta (`4–16 s`):** explica el mecanismo o vacío con datos concretos pequeños e incluye 1 cita breve entre comillas para que un personaje hable ~1 segundo.
3. **Bloque 3 — Escalada en 3 pasos (`16–35 s`):** cambio de lugares, ritmo creciente y aumento de lo que está en juego.
4. **Bloque 4 — Clímax con silencio musical y giro (`35–46 s`):** la música se apaga ~`0.35–0.42 s` justo antes del giro irreversible o revelación.
5. **Bloque 5 — Remate seco + gag final (`46–56 s`):** cierre memorable con la imagen de respuesta y una última picardía del zorro. Sin llamadas a suscribirse ni despedidas largas dentro de la locución.

---

## 4. Pipeline de Voz y Audio (`-14.0 LUFS` / `-1.2 dBTP`)

### Paso A — Grabación en Google AI Studio (`Generate speech`)
- **Modelo:** `gemini-3.8-flash-tts`
- **Temperatura:** `1` (*Single-speaker audio*)
- **Voz:**
  - **Mitosis (Español):** `Enzo` (español latino neutro).
  - **Mitosis (English):** `Puck` o `Fenrir` (elegir una y mantenerla fija para identidad de marca).
- **Dirección vocal (Style):** narrador carismático y ágil (`210–225 WPM`), arranque inmediato en `0.00 s`, expresividad alta (`~13` semitonos), micro-pausas de `0.20–0.35 s` antes de giros o citas burlonas, cero tono formal de noticiero.

### Paso B — Procesamiento en Python (`herramientas/preparar_audio_referencia.py`)
1. Guardar el `.wav` descargado en `audios/<episodio>/voz.wav`.
2. Recortar aire muerto inicial a `0.000 s` y comprimir silencios internos largos (`> 0.30 s` → `~0.22–0.24 s`) **sin acelerar el habla**.
3. Limpieza vocal en `ffmpeg`: atenuación anti-clip (`volume=0.72`), `highpass=f=95`, recorte leve `240 Hz` (`-1.5 dB`), presencia `3.2 kHz` (`+2.8 dB`), compresión suave a `48 kHz`.
4. Alineación 1:1 palabra por palabra con `faster-whisper` (`small`, `int8`, `language="en"` o `language="es"`).
5. Mezcla con cama musical (*ducking* `16–20 dB`, silencio pre-clímax `~0.35–0.42 s`) y efectos de sonido por acción.
6. En síntesis `float32`, proteger siempre potencias fraccionarias con `np.maximum(0.0, np.sin(...))` + `assert np.all(np.isfinite(buf))`.
7. Masterización EBU R128 en 2 pasadas (`loudnorm`) a **`-14.0 LUFS` / `-1.2 dBFS TP`** estéreo `48 kHz`.
