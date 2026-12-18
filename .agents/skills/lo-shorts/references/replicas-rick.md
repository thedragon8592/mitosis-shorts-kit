# Guía práctica y lecciones de las dos réplicas 1:1 de Rick’s Clips (10 s)

Este documento reúne los resultados medidos, el flujo reproducible de 10 pasos y las trampas reales descubiertas al replicar en `lo-shorts` (sin Blender y sin tocar ninguno de los `865` archivos verificados en `references/origen.json`) los primeros `10.00 s` (`300` cuadros a `30 fps`, `1080×1920`) de dos Shorts opuestos de Rick’s Clips:

1. **Interior de piedra multipunto — *Jarrón Imperial* (`VS1Z_Q-Klt8.mp4`):** entregado en `videos_finales/26_copia_ricks_jarron/` (`src/videos/29_copia_ricks_jarron/`).
2. **Exterior soleado en plano secuencia — *Tren del Cañón* (`7xS87iActkU.mp4`):** entregado en `videos_finales/27_copia_ricks_tren/` (`src/videos/30_copia_ricks_tren/`).

---

## 1. Comparativa empírica de ambas réplicas (solo cifras verificadas)

### 1.1 Fotometría directa (`fotografia.py`, 50 muestras a 5 Hz con subtítulos)

| Métrica | Jarrón original | Jarrón copia (`#000000`) | Tren original | Tren copia (`#1a1822`) | Regla que se aprende |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `Y` (brillo medio) | `91.19` | `94.77` | `98.58` | `102.78` | Envolvente media estable (`~91–103`) |
| `Y05` (sombras bajas) | `36.22` | `21.65` | `34.39` | `28.53` | Negros siempre levantados (`~34–36` en original) |
| `Y95` (altas luces) | `188.53` | `181.28` | `176.92` | `186.46` | Altas luces suaves sin quemar (`~177–189`) |
| `contraste` (`Y95 - Y05`) | `156.07` | `158.83` | `137.75` | `157.60` | Contraste legible sin hundir sombras |
| `L50` | `36.47` | `39.02` | `42.95` | `39.61` | Luminancia mediana casi idéntica |
| `C90` | `38.77` | `38.16` | `66.80` | `66.93` | Croma alto depende del mundo (`38` vs `67`) |
| `color` (M) | `45.10` | `51.67` | `78.60` | `86.44` | Más color en exterior soleado |
| `S` (saturación media) | `32.71%` | `37.86%` | `58.20%` | `59.66%` | **Saturación adaptable al lugar**, nunca fija |
| `blancos` (`>= 250`) | `0.23%` | `0.15%` | `0.28%` | `0.23%` | `bloom` con umbral `~2.0` evita quemar caras |
| `negros` (`< 12`) | `0.17%` | `2.09%` *(crudo `0.76%`)* | `0.20%` | `0.49%` *(crudo `0.39%`)* | **El borde carbón `#1a1822` reduce 13× la caída a negro** |

### 1.2 Estructura, rendimiento y `comprobar.py`

| Aspecto | Jarrón (`26_copia_ricks_jarron`) | Tren (`27_copia_ricks_tren`) |
| :--- | :--- | :--- |
| Estructura en `10.00 s` | `4` planos (`2` cortes secos + `1` fundido cruzado de `7` cuadros / `0.23 s`; `307` cuadros crudos) | `1` plano secuencia continuo (`0` cortes, `0` fundidos; `300` cuadros crudos) |
| Tiempo render HD (`1080×1920`, 1 proceso Chromium) | `31m49s` (`307` cuadros) | **`22m36s`** (`300` cuadros, **~29% más rápido** usando `InstancedMesh`) |
| Tamaño MP4 final (`h264` + `aac` `48 kHz`) | `17.47 MB` | `13.66 MiB` (`14 322 712` bytes) |
| Controles dentro de rango (`comprobar.py`) | **`20/24`** | **`8/22`** *(toma única de 10 s frente a promedio de 10 Shorts completos de ~60 s)* |
| Patrones medidos cumplidos | **`19/30`** *(8 de ritmo verbal vía `words_10s.json`)* | **`12/27`** *(7 verbales vía `words_10s.json`, `P141` mixto, 3 no medibles sin cortes)* |
| Sombras sin subtítulos (`p05`) | `37 Y'` | **`30 Y'`** *(mediana exacta de los 10 originales)* |
| Cuadros nuevos por segundo | `21.3 /s` | `24.6 /s` |
| Audio (ambos originales sin pista en disco) | Solo SFX/ambiente (`-15.2 LUFS`, `-1.1 dBTP`, `LRA 6.6 LU`) | Solo SFX (`-15.6 LUFS`, `-1.2 dBTP`, `LRA 5.1 LU`) |

> **Por qué el tren marca `8/22` aunque la imagen coincida:** el checker compara contra el promedio de 10 Shorts completos multipunto. Un único plano secuencia de `10 s` (`n_shots = 1`) dispara `luma IQR` (`37.8 Y'` al cruzar de túnel oscuro a desierto brillante), `shot length` (`10.0 s`), `shots/min` (`6.0 /min`), y el paso del tren más el vuelo de `70 m` inflan `zoom rate` (`37.38 %/s`) y `camera speed` (`89.5 % ancho/s`). Otros 3 controles quedan a `0.0×` del borde (`100%` movimiento, `10%` cálidos, `0%` verdes). Por eso siempre se evalúan **juntos** `fotografia.py`, `comprobar.py` y las hojas visuales.

---

## 2. Flujo completo paso a paso (10 pasos reproducibles)

1. **Auditar la referencia antes de modelar.** Recorta el tramo exacto, corre `fotografia.py` para fijar la envolvente tonal (`Y, Y05, Y95, S, C90, negros, blancos`) y genera hojas de contacto cada `12` cuadros. Si ves un pico alto de `diff` (como `F112`, `diff 51.0` en el tren), inspecciona cuadro a cuadro: puede ser un **barrido natural de humo, personaje u objeto**, no un corte.
2. **Preparar tiempos de palabra (`words.json` y `captions.json`).** En episodios del canal `lo`, escribe primero el guion y la dirección vocal para que el usuario grabe la voz en Google TTS (nunca voz robótica) y alínea con `faster-whisper`. En réplicas mudas, transcribe los subtítulos del original en `captions_10s.json` y `words_10s.json`.
3. **Generar tarjetas 2D con `reparto.py`.** Usa perfiles JSON en `perfiles/*.json`.
   - Para caras limpias sin suciedad visual: `stubble: false, freckles: false, beard: false, toothpick: false`.
   - `hand1` (`overalls_shirt`) soporta nativamente `plaid`, `suspenders`, `bandana` y sombrero `bowler`.
   - Para sombreros, cascos o coronas 3D personalizados, móntalos en `head.parent` con `scale.z ≈ 0.35`, capa `PEOPLE = 1` y `userData.keepLayer = true`, ocultando el sombrero 2D (`hat.visible = false`) cuando corresponda.
4. **Bloquear el mundo dentro del presupuesto `far = 80`.** `look.js` hornea `camera.far = 80` al inicializar `makeLook()` (`EdgeShader` corta líneas a `78.4 m`). En exteriores amplios, usa perspectiva forzada para que **todo hito visible quede a `< 72–74 m` de la cámara**. Haz que el domo de cielo (`radius = 68`) copie `cam.position` cada cuadro y usa `InstancedMesh` para traviesas, celosías, postes, libros, cactus, edificios y multitudes.
5. **Iluminar respetando la envolvente tonal.**
   - `ACESFilmicToneMapping` con `exposure` contenida (`0.80` interior cerrado; `0.86` exterior de cañón).
   - Relleno alto para evitar negros aplastados (`AmbientLight 0.72–1.15` + `HemisphereLight 1.72–1.95`) y sol moderado (`DirectionalLight 1.65–1.72`).
   - `bloom` con umbral alto (`~1.98–2.0`) para que solo brillen llamas o faros (`emissiveIntensity > 2.3`) y nunca se quemen las caras blancas.
   - En interiores usa `FogExp2` suave (`~0.025`) y texturas desaturadas `~25%`. En exteriores profundos, evita ahogar el cielo con niebla global: usa **degradado vertical pintado** en las paredes bajas + plano de fondo + `2–3` láminas translúcidas en capa `L.AIR`.
   - En trajes negros (`iluminarPapel`), sube `tela` a `~0.36` para que no se hundan a negro puro.
6. **Coreografiar la cámara con `lo-camara`.**
   - Mantén la fórmula **impulso rápido → frenado suave → respiración viva** (`0–1%` de cuadros quietos en `revisarCamara`).
   - Reserva el **corte seco** para cambios de sujeto dentro de la misma charla o para evitar atravesar un prop central; usa **fundido cruzado de `6–7` cuadros (`0.23 s`)** al saltar a planos explicativos (renderizando `300 + 7` cuadros crudos para solapar).
   - En planos secuencia, enlaza zonas distintas mediante **barridos naturales** (humo, pared de acantilado, borde de columna) y define despeje explícito fuera de la envolvente de vehículos en movimiento.
   - Compón siempre en **3 planos de profundidad** (primer plano que da escala, sujeto enfocado con `L.setFocus`, fondo habitable con huecos reales).
7. **Contacto físico, efectos en `L.AIR` y sombras dinámicas.**
   - Calcula `window.checkTouch()` desde posiciones mundiales reales (`anchor.getWorldPosition(...)`) con escala aplicada, nunca construyendo el objetivo desde la propia mano.
   - Envía todos los efectos 2D y partículas (líneas de velocidad, chispas, lágrimas, halos, láminas de neblina) a la capa `L.AIR` para que el contorno de Sen no les dibuje un borde negro.
   - Si la cámara recorre varias decenas de metros, mueve el volumen de sombra del `DirectionalLight` por tramos (p. ej. `F < 118`, `F < 258`, `F >= 258`).
   - Escalona las reacciones de extras (`2+` cuadros de desfase) para que nunca parezcan clones.
8. **Bucle rápido de calibración (`540 px` → `8` cuadros HD).**
   - `v01` y `v02` a `540 px` con `--contraste` (`~45–60 s`): valida `checkTouch`, `checkCamera`, las 4 variantes de `window.variantes()` y la fotometría.
   - `v03/v04_hd`: `8` cuadros clave a `1080×1920` (`~1–1.5 min`) e inspección visual directa de cada PNG antes del render largo.
9. **Render HD único, subtítulos carbón y audio seguro.**
   - Lanza **un solo proceso de Chromium** (`integrar.py --ancho 1080 --frames todos`; nunca en paralelo en CPU de 4 núcleos + SwiftShader).
   - Dibuja el contorno grueso de los subtítulos en **gris carbón `#1a1822` `(26, 24, 34)`** centrado al `~70%` de altura vertical (nunca `#000000`).
   - En síntesis de audio Python (`float32`), envuelve senos elevados a potencias fraccionarias con `np.maximum(0.0, np.sin(...))` y valida con `assert np.all(np.isfinite(buf))`. Masteriza a `48 kHz` estéreo (`-14.0` a `-15.6 LUFS`, `-1.1` a `-1.2 dBTP`).
10. **Doble validación y cierre.**
    - Verifica `ffprobe` (resolución, `30/1` fps, `nb_frames`, duración y audio), cuenta los PNG con `Where-Object { $_.Name -match '^\d{3}\.png$' }` y corre `fotografia.py` + `comprobar.py`.
    - Inspecciona siempre `planos.png`, la hoja comparativa, `gauge_final/stills/` y `gauge_final/strips/`. Al editar `lo-shorts`, confirma `integrar.integrity()` → `865 archivos de origen verificados`.

---

## 3. Trampas reales descubiertas y su solución exacta

| Trampa | Qué pasó en la prueba | Solución exacta |
| :--- | :--- | :--- |
| `look.js` fija `far = 80` | Los contornos desaparecen a `78.4 m` y el cielo se recorta en exteriores grandes | Mantener todo `< 72–74 m` de la cámara y mover `skyDome.position.copy(cam.position)` con `radius = 68` |
| Contorno `#000000` en subtítulos | En el jarrón subió `negros` de `0.76%` a `2.09%` y bajó `Y05` a `21.65` | Usar gris carbón `#1a1822` `(26, 24, 34)` (`negros` subió solo `+0.10%` en el tren y el checker detectó la banda en `66.8–73.4%`) |
| Convención de brazos (`skeleton.ts`) | Al mirar a `+Z` (`turn = 0`), `right` es `-X` y `left` es `+X` | Un actor a la izquierda extiende `handL` hacia la derecha |
| Signo de rotación en mangos `-X` | `saw.rotation.z = +0.42` bajó el mango `12 cm` (`checkTouch` falló con `0.169`) | Invertir a `-0.48` para levantar el mango hacia la mano (`47/47` aprobados) |
| Bóveda `CylinderGeometry` | `Rz(-PI/2)` curvó el techo de la estación hacia abajo dejando cúpulas flotando | Usar `Rz(+PI/2)` para arquear hacia arriba y cerrar con tapa semicircular |
| Cámara dentro de vehículos | En `v01` del tren, `096.png` salió verde sólido dentro de la caldera (`±0.68 m`) | Mantener la cámara fuera del ancho (`X = -1.08..-0.72`) y subir sobre el techo (`Y > 2.75`) |
| Nubes invisibles en 9:16 | Las nubes arriba en la textura equirectangular quedaban fuera del encuadre | Bajar las nubes a `cy = 180..262` con opacidad `0.76–0.98` |
| `L.wet` + `patchToon` | Mezclar ambos en el mismo material rompe el sombreado | Aplicarlos siempre en materiales separados (`L.wet` solo en suelo/piedra lisa) |
| `speedMesh` invisible en cámara | Escalar a `(0.56, 0.92)` a `z = -0.45` dejó el hueco `r0` más ancho que la pantalla | Usar `scale(0.28, 0.48, 1)` con `r0 = 124` a `z = -0.45` (`fov ~45°`) |
| Props cruzando caras / cuentas atrás | Alabardas cruzaban rostros al reír; cuentas de corona quedaban detrás del cilindro | Acotar `X` con `Math.min`/`Math.max` y colocar cuentas en `z = 0.155` |
| Doble gota de sudor | La tarjeta `'panic'` de `reparto.py` ya incluye dos gotas dibujadas | No superponer un sprite extra de sudor sobre `'panic'` |
| `NaN` en audio `float32` | `np.sin(math.pi * 1.0)` en `float32` da `-8.7e-8` y `** 1.8` produce `NaN` | Envolver con `np.maximum(0.0, np.sin(...))` y comprobar `np.all(np.isfinite(buf))` |
| `compare.py` con `0` cortes en Windows | Pandas escribe `transitions.csv` como `\r\n` (`2` bytes `> 1`) y `compare.py:215` lanza `EmptyDataError` | Sin editar el archivo bloqueado, normalizar `transitions.csv` a `\n` (`1` byte) y relanzar `comprobar.py --revisar` en una carpeta nueva |
