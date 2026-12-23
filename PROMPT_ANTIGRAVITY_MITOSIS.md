# Prompts Listos para Copiar y Pegar en Antigravity Pro — Mitosis

---

## Prompt 1 — Configuración inicial (pégalo la PRIMERA vez al abrir el repositorio)

> **Cuándo usarlo:** justo después de clonar `mitosis-shorts-kit` y abrir esa carpeta en tu **Antigravity Pro**.

```text
Hola. Vamos a trabajar juntos en el canal Mitosis (English), que es el canal gemelo en inglés de Mitosis (Español): una sola marca, exactamente la misma calidad visual, los mismos escenarios 3D, los mismos personajes 2D y la misma estructura de video en ambos idiomas.

Antes de hacer cualquier video, sigue estos pasos en orden:

1. Lee por completo las reglas del proyecto y la skill principal:
   - CONTEXT.md
   - .agents/skills/lo-shorts/references/actuacion-realista.md
   - .agents/skills/lo-direccion/SKILL.md
   - AGENTS.md
   - GEMINI.md
   - .agents/skills/lo-shorts/SKILL.md
   - .agents/skills/lo-shorts/references/replicas-rick.md
   - .agents/skills/lo-shorts/references/rick.md
   - docs/BIBLIA_CREATIVA_Y_AUDIO.md
   - docs/FLUJO_SIMULTANEO_MITOSIS.md
   - docs/LECCIONES_JARRON_DRAGON_10S.md
   - docs/LECCIONES_TREN_PUENTE_10S.md
   (También tienes el código real de esas dos réplicas verificadas en kit_v6_prueba/src/videos/29_copia_ricks_jarron y 30_copia_ricks_tren como referencia técnica, pero nunca copies estilos ajenos al hacer episodios propios.)

2. Ejecuta el instalador y verificador automático en la raíz del proyecto:
   python -B instalar_y_verificar.py
   Si falta alguna herramienta del sistema (Node.js, Python o FFmpeg), indícamelo en español sencillo y dime cómo instalarla. Si todo está instalado, confirma que aparezca "865 archivos de origen verificados" y "MITOSIS_SETUP_OK".

3. Reglas obligatorias que SIEMPRE debes respetar a partir de ahora:
   - Nunca uses voces sintéticas robóticas (ni edge-tts ni gTTS). Para cada video nuevo, entrégame PRIMERO (A) el prompt de dirección vocal para Google AI Studio (modelo gemini-3.8-flash-tts, temperatura 1, ritmo ágil 210–225 WPM, arranque en 0.00 s, voz natural en inglés estilo storyteller como Puck o Fenrir) y (B) el guion exacto palabra por palabra en inglés.
   - Nunca modifiques ninguno de los 865 archivos originales protegidos en .agents/skills/lo-shorts/references/origen.json.
   - Usa siempre los personajes actuando en silencio durante la narración (solo mueven la boca en citas habladas directas), cámara en movimiento continuo en 3 planos de profundidad, bordes de subtítulos en gris carbón #1a1822, y la validación visual + fotografia.py + comprobar.py antes de entregar cualquier video final 1080×1920 a 30 fps.
   - Háblame siempre en español claro y directo, sin tecnicismos innecesarios de programación.

Cuando termines la instalación y la verificación de prueba, confírmamelo con un resumen corto y dime que ya estamos listos para crear el primer video de Mitosis (English).
```

---

## Prompt 2 — Crear un video nuevo desde una idea (para Mitosis English)

```text
Tengo una nueva idea para Mitosis (English): [ESCRIBE AQUÍ LA IDEA EN 2–3 LÍNEAS].

Siguiendo lo-shorts y docs/BIBLIA_CREATIVA_Y_AUDIO.md, prepara todavía SIN renderizar:
1. El guion completo en inglés (45–60 segundos, 170–205 palabras, 5 bloques, arranque inmediato sin saludos y 1 cita corta hablada).
2. El prompt de dirección vocal listo para copiar y pegar en Google AI Studio (gemini-3.8-flash-tts, temp 1, voz en inglés natural y expresiva).
3. La versión adaptada equivalente del mismo guion en español para pasársela a mi socio de Mitosis (Español) y que ambos hagamos exactamente la misma historia.

Cuando yo grabe el audio y lo guarde en audios/, te aviso para que lo alinees con faster-whisper y construyas la escena 3D completa.
```

---

## Prompt 3 — Adaptar al inglés una escena 3D que ya se hizo en español (video 100 % idéntico)

```text
Mi socio ya terminó la versión en español de un episodio y copié su carpeta en:
kit_v6_prueba/src/videos/[NOMBRE_CARPETA]/

Quiero hacer la versión gemela para Mitosis (English) reutilizando exactamente ese mismo escenario 3D, los mismos personajes y el mismo estilo visual (sin reconstruir el decorado desde cero).

Paso 1: Lee el guion/escena de esa carpeta y entrégame el guion adaptado al inglés (con duración y energía equivalentes) más el prompt vocal para Google AI Studio.
Paso 2: Cuando yo guarde mi audio .wav en inglés en audios/, limpia y alinea la voz con faster-whisper (language="en"), reajusta los tiempos de cámara, las bocas en las citas habladas, los subtítulos (borde #1a1822) y cualquier letrero 3D visible al inglés, haz una prueba rápida para revisar, renderiza el video final 1080×1920 a 30 fps y pásale fotografia.py y comprobar.py.
```
