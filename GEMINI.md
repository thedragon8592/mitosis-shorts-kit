# Dirección y Reglas Obligatorias — Mitosis Studio (lo-shorts)

## Inicio para un chat nuevo

Lee [CONTEXT.md](CONTEXT.md) antes de retomar Mitosis. Allí están las decisiones recientes, el reparto y qué quedó pausado. La entrada principal es [lo-shorts](.agents/skills/lo-shorts/SKILL.md). Aplica la [actuación realista del aula](.agents/skills/lo-shorts/references/actuacion-realista.md) y [lo-direccion](.agents/skills/lo-direccion/SKILL.md) al dirigir. Usa [lo-comedia](.agents/skills/lo-comedia/SKILL.md) para escribir solo cuando se solicite. Las preferencias actuales de la persona y la ficha del episodio tienen prioridad sobre ejemplos históricos, voces genéricas, tiempos fijos y plantillas. Conserva el plano fijo si se pide. No inicies un render por abrir el proyecto.

Para cualquier trabajo de animación, lee primero [.agents/skills/lo-shorts/SKILL.md](.agents/skills/lo-shorts/SKILL.md). Ya integra las seis fuentes de producción, la identidad de Palomitas y Túnel, Rick’s Clips Checker y todas las lecciones verificadas de las dos réplicas 1:1 ([replicas-rick.md](.agents/skills/lo-shorts/references/replicas-rick.md)).

Consulta también:
- [docs/BIBLIA_CREATIVA_Y_AUDIO.md](docs/BIBLIA_CREATIVA_Y_AUDIO.md) — identidad visual, fórmula de guion de 5 bloques, actuación silenciosa, mascota El Zorro y pipeline de audio.
- [docs/FLUJO_SIMULTANEO_MITOSIS.md](docs/FLUJO_SIMULTANEO_MITOSIS.md) — cómo producir y compartir el mismo video en **Mitosis English** y **Mitosis Español** sin reconstruir el mundo 3D.
- [docs/LECCIONES_JARRON_DRAGON_10S.md](docs/LECCIONES_JARRON_DRAGON_10S.md) y [docs/LECCIONES_TREN_PUENTE_10S.md](docs/LECCIONES_TREN_PUENTE_10S.md) — mediciones reales, trucos y ejemplos con código funcional en `kit_v6_prueba/src/videos/`.

---

## 1. Referencia histórica de locución narrada en Google AI Studio

Para diálogos aplica la voz de cada actor y la dirección frase por frase de CONTEXT.md. Los valores que siguen son el ejemplo de narración de los pilotos. Si ya hay audios aprobados, úsalos. Para ElevenLabs conserva la intención. Ajusta el ritmo y la música a cada escena.

- **PROHIBIDO** generar la locución definitiva de un video nuevo con `edge-tts`, `gTTS` ni otras voces sintéticas robóticas.
- En los pilotos narrados sin voces entregadas, **antes de animar o ensamblar el audio**, entrega siempre primero **dos bloques listos para copiar y pegar** en **Google AI Studio → Generate speech** (`modelo: gemini-3.8-flash-tts`, `temperatura: 1`, *Single-speaker audio*):
  1. **Prompt de dirección vocal (Style):**
     - **Ritmo objetivo:** `~210–225 WPM`, arranque inmediato en `0.00 s` sin respiración ni saludo, expresividad alta (`~13` semitonos de rango tonal), micro-pausas de `0.20–0.35 s` antes de giros y citas burlonas, cero tono de locutor formal o robótico.
     - **Mitosis (Español):** español latino neutro, voz **`Enzo`**.
     - **Mitosis (English):** inglés natural y ágil de *storyteller* (por ejemplo **`Puck`** o **`Fenrir`**, o la voz elegida por el socio para mantener consistencia en todo el canal en inglés).
  2. **Texto exacto palabra por palabra del guion** (`170–205` palabras para `45–60 s`).
- Cuando el usuario entregue el `.wav` en `audios/`, úsalo como **voz maestra** tomando como plantilla `herramientas/preparar_audio_referencia.py`:
  - Recorta aire inicial a `0.000 s` y comprime pausas largas (`> 0.30 s` → `~0.22–0.24 s`) **sin acelerar artificialmente el habla**.
  - Limpieza vocal: `highpass ~95 Hz`, leve recorte en `240 Hz`, presencia `+2.8 dB @ 3.2 kHz`, compresión suave (`48 kHz`).
  - Alineación 1:1 con `faster-whisper` (`language="en"` para inglés, `language="es"` para español).
  - Música original/cama con *ducking* de `16–20 dB`, **silencio musical pre-clímax** (`~0.35–0.42 s`), SFX sincronizados y masterización EBU R128 en 2 pasadas a **`-14.0 LUFS` / `-1.2 dBFS TP`** (`48 kHz` estéreo).

## 2. Reglas técnicas y visuales innegociables

- **Envolvente tonal firme:** negros levantados (`Y05 ≈ 34–37`, `negros < 0,8 %`), blancos sin quemar (`< 0,5 %`), `bloom` con umbral `~2,0`, y saturación adaptable al mundo (`~33–38 %` interiores de piedra vs `~55–60 %` exteriores soleados).
- **Subtítulos:** contorno grueso en **gris carbón `#1a1822`** (no `#000000` puro) centrado a `~70 %` de altura vertical para no aplastar negros.
- **Exteriores grandes:** `look.js` fija `far = 80`; mantén todos los hitos a `< 74 m` con perspectiva forzada, domo de cielo (`radius = 68`) pegado a `cam.position`, y `InstancedMesh` para objetos repetidos.
- **Control de calidad obligatorio antes de entregar:** calibrar a `540 px` con `--contraste` (`checkTouch`, `checkCamera`, `variantes`) → inspeccionar `8` cuadros clave a `1080×1920` → render completo a `1080×1920` (`30 fps`) en **un solo proceso de Chromium** (nunca en paralelo en CPU de 4 núcleos) → validar con `fotografia.py` y `comprobar.py` revisando `planos.png`, `stills/` y `strips/`.
