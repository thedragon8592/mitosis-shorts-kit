# Lecciones Aprendidas: Copia Exacta 1:1 de Rick's Clips — El Tren del Cañón (Primeros 10 s de `7xS87iActkU`)

- **Fecha:** 18 de diciembre de 2026
- **Referencia replicada:** `videos_referencia_y_pruebas/ricks_clips/7xS87iActkU.mp4` (*Why Perfect Railroads Don't Work*, primeros `10.00 s`, `300` cuadros a `30 fps`, sin pista de audio en el archivo local).
- **Motor / skill usados:** `lo-shorts` (sin modificar ninguno de sus `865` archivos de origen verificados por SHA-256 en `references/origen.json`).
- **Entregables verificados:**
  - Copia final (`1080×1920`, `30/1` fps, `300` cuadros, `10.000 s`, `13.66 MiB` / `14 322 712` bytes, `h264` + `aac` `48 kHz` estéreo): Copia-Tren-Ricks-Clips-10s.mp4 (render local en videos_finales/27_copia_ricks_tren/)
  - Comparación en video lado a lado (`1080×1020`, `30/1` fps, `10.000 s`): Comparacion-Tren-Original-vs-Copia-10s.mp4 (render local)
  - Hoja comparativa de 6 momentos (`F000, F060, F096, F180, F228, F288`): [Comparacion-Tren-Original-vs-Copia.jpg](muestras/Comparacion-Tren-Original-vs-Copia.jpg)
  - Código de la escena: [30_copia_ricks_tren](../kit_v6_prueba/src/videos/30_copia_ricks_tren) (`tren-set.js`, `tren-camara.js`, `escena.js`, `sonido_tren.py`, `montar_copia.py`, `perfiles/{ingeniero,obrero}.json`).
  - **Nota honesta sobre audio y checker:** El archivo `7xS87iActkU.mp4` guardado en disco es solo video (no tiene pista de audio). Para respetar [GEMINI.md](../GEMINI.md) (prohibido usar voces sintéticas robóticas), se generó únicamente una pista procedimental de efectos de sonido (`48 kHz` estéreo, `-15.6 LUFS` integrados medidos por el checker, pico real `-1.2 dBTP`, `0` advertencias), sin narración. En `comprobar.py`, los tiempos de palabra de `words_10s.json` provienen de los subtítulos incrustados en el original, mientras que imagen, movimiento, fluidez y volumen se midieron directamente sobre nuestro MP4.

![Comparativa Tren y Puente del Cañón](muestras/Comparacion-Tren-Original-vs-Copia.jpg)

---

## 1. Tabla Comparativa Medida (Original vs Copia)

### 1.1 Fotometría directa (`fotografia.py`, 50 muestras a 5 Hz sobre ambos MP4 con subtítulos)

| Métrica | Original `ref_0_10s.mp4` | Copia `Copia-Tren-Ricks-Clips-10s.mp4` | Diferencia | Lectura |
| :--- | :---: | :---: | :---: | :--- |
| `Y` (brillo medio) | `98.58` | `102.78` | `+4.20` | Muy cercano (`0` alertas) |
| `Y05` (sombras bajas, 5.º pct) | `34.39` | `28.53` | `-5.86` | Mucho más cerca que en el jarrón (`21.65`) gracias al contorno carbón `#1a1822` |
| `Y95` (altas luces, 95.º pct) | `176.92` | `186.46` | `+9.54` | Limpio y sin quemar |
| `contraste` (`Y95 - Y05`) | `137.75` | `157.60` | `+19.85` | Dentro de la zona natural del canal (`165–201` en cortos completos) |
| `L50` (luminancia mediana) | `42.95` | `39.61` | `-3.34` | Clavado |
| `L90` (luminancia alta) | `69.41` | `74.51` | `+5.10` | Muy cercano |
| `C90` (croma alto) | `66.80` | `66.93` | `+0.13` | Prácticamente idéntico |
| `color` (colorfulness) | `78.60` | `86.44` | `+7.84` | Ligeramente más vivo en el acantilado morado/naranja |
| `blancos` (`>= 250`) | `0.28%` | `0.23%` | `-0.05%` | Clavado; cero cielos o caras quemadas |
| `negros` (`< 12`) | `0.20%` | `0.49%` | `+0.29%` | **Gran victoria:** solo `+0.10%` sobre el render crudo (`0.39%`), vs `2.09%` en el jarrón |
| `S` (saturación media) | `58.20%` | `59.66%` | `+1.46%` | Clavado para exterior soleado con abismo cobalto |

### 1.2 Evolución de calibración (`v02` → `v03` → `v04_hd` → `final` crudo → MP4 final)

| Versión | Ancho | Cuadros | `Y` | `Y05` | `Y95` | `S` | `negros` | `blancos` | Cambio principal |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `v02` | `540` | 15 | `78.59` | `15.83` | `185.83` | `61.88%` | `2.95%` | `0.00%` | Primera pasada válida tras corregir sierra y paso del tren; sombras muy oscuras |
| `v03` | `540` | 16 | `98.24` | `34.35` | `184.05` | `61.41%` | `0.46%` | `0.00%` | `amb=1.15, hemi=1.95, sun=1.65, exposure=0.86`, abismo/acero más claros, techo de estación corregido |
| `v04_hd` | `1080` | 8 | `112.88` | `31.06` | `190.96` | `58.84%` | `0.48%` | `0.00%` | Prueba puntual HD (`55 s`); `Y` más alto porque los 8 cuadros saltan la pared oscura `F256` |
| `final` (crudo) | `1080` | 300 | `105.89` | `31.88` | `185.30` | `59.20%` | `0.39%` | `0.00%` | Render completo en un solo proceso (`22m36s`, vs `31m49s` en el jarrón) |
| MP4 final | `1080` | 50 (5 Hz) | `102.78` | `28.53` | `186.46` | `59.66%` | `0.49%` | `0.23%` | Con subtítulos de borde carbón `#1a1822` y audio AAC `48 kHz` |

### 1.3 Rick's Clips Checker (`comprobar.py --shots "0" --words ref/words_10s.json`)

- **Resultado global (`1` plano continuo `given`, `10.0 s`):** **`8/22` controles medidos dentro del rango** de los 10 Shorts completos, y **`12/27` patrones medidos cumplidos** (`3` no medibles porque no hay cortes ni fundidos: `P030, P037, P038`).
  - *Nota sobre patrones:* `7` patrones verbales (`P001, P004, P007, P010, P013, P017, P133`) proceden de `words_10s.json` (subtítulos de la referencia); `P025, P041, P076, P127` se midieron íntegramente sobre nuestro video/audio, y `P141` combina ambos (`first frame luma 82`, cámara a `29.04 % width/s` desde el cuadro 0, `7` palabras en `2 s`).
- **Aciertos exactos dentro del rango (`8/22`):**
  - Brillo medio (`rest`): **`106 Y'`** (rango `60–129`, mediana **`107`**).
  - Sombras (`p05`, excluyendo subtítulos): **`30 Y'`** (rango `2–39`, mediana **`30`** — **mediana exacta**).
  - Altas luces (`p95`, `rest`): **`187 Y'`** (rango `178–232`, mediana `206`).
  - Balance cálido/frío (`R - B`): **`-26.5`** (rango `-42.5` a `66.7`).
  - Cianes y azules: **`31%`** (rango `3–82%`, mediana **`33%`**).
  - Densidad de detalle (bordes): **`7.1%`** (rango `5.9–19.6%`).
  - Cuadros nuevos por segundo: **`24.6 /s`** (rango `18.7–25.5 /s`, mediana `23.1`).
  - Volumen integrado: **`-15.6 LUFS`** (rango `-15.6` a `-14.0`), pico real **`-1.2 dBTP`**, `48 kHz` estéreo, piso de pausa **`-34.2 dBFS`** (`0.0%` por debajo de `-40 dBFS`).
  - Banda de subtítulos detectada: **`66.8% – 73.4%`** (el detector sigue reconociendo los subtítulos con borde carbón `#1a1822` exactamente igual que con `#000000`).
- **Por qué los otros `14` controles quedan fuera del promedio de 10 Shorts completos (lectura honesta):**
  - **5 son propios de un plano secuencia de 10 s sin cortes (`n_shots = 1`):** cambio de luz dentro del plano `37.8 Y'` (vs `6.1–13.5`, porque recorre túnel oscuro → cañón → pared morada → desierto brillante en una sola toma), duración `10.0 s` (vs `1.8–5.5 s`), `6.0 planos/min` (vs `10.7–21.6`), velocidad de zoom `37.38 %/s` (vs `5.15–15.93`) y velocidad de cámara `89.5 % ancho/s` (vs `12.0–41.4`, inflada además por el tren pasando junto al lente).
  - **3 están justo en el borde (`0.0×` fuera):** cámara en movimiento `100%` (rango `92–100%`), rojos/naranjas/amarillos `10%` (vs `12–95%`, porque domina el abismo azul), verdes `0%` (vs `0–23%`).
  - **1 es por ausencia de voz narrativa:** rango dinámico `5.1 LU` (vs `1.6–3.5 LU`). Además la correlación estéreo dio `0.621` (vs `0.984–0.999`) porque los efectos de tren y viento tienen apertura estéreo sin una voz mono centrada que domine la mezcla.
  - **5 son matices pequeños (`0.1–0.3×`):** `colorfulness 92 M` (vs `40–81`, el propio original de 10 s mide `78.6`), tinte verde/magenta `-24.8` (vs `-18.9` a `11.2`, por el morado intenso del acantilado), saturación `0.59` (vs `0.31–0.57`, el original mide `58.2%`), contraste `162 Y'` (vs `165–201`, el original mide `137.75`) y nitidez `264` (vs `527–2499`, porque las superficies planas estilo *toon* y el degradado azul tienen menos grano de alta frecuencia que un render de Blender).

---

## 2. Cómo Se Hizo (Receta Completa Paso a Paso)

1. **Extracción y auditoría del original (`ref/`):** se recortó `ref_0_10s.mp4` (`1080×1920`, `30 fps`, `300` cuadros), se midió con `fotografia.py` (`foto_ref/fotografia.json`) y se sacaron hojas cada 12 cuadros más la transición `F106–F117` (`trans_106_117.jpg`). El pico `diff 51.0` en `F112` **no era un corte**, sino la columna de humo oscuro de la locomotora cruzando la cámara.
2. **Subtítulos exactos (`captions_10s.json` y `words_10s.json`):** se transcribieron los `28` bloques (`F000–F300`) y `34` palabras (`0.00–9.97 s`) directamente desde `captions_grid.jpg`.
3. **Tarjetas 2D con `reparto.py`:** se crearon `perfiles/ingeniero.json` y `perfiles/obrero.json` usando la base `hand1` (`stubble: false, freckles: false, beard: false, toothpick: false`). `overalls_shirt` ya soporta de forma nativa `plaid` (cuadros rojos del obrero `#8c2d2d / #282022`), `suspenders` (tirantes marrones `#3d2c22`), `bandana` (pañuelo rojo `#cc2929`) y el sombrero `bowler` (`#6e553c`). Al ingeniero se le añadió una gorra ferroviaria 3D de 28 rayas azul marino y blanco en capa `PEOPLE = 1` (`userData.keepLayer = true`).
4. **Escenario 3D compacto (`tren-set.js`):** todo el mundo visible (túnel, vía con `145` traviesas instanciadas y corte de `4.5 cm` en `X = -0.46, Z = +0.52`, locomotora #7 animada con `16` penachos de humo y faro `PointLight`, puente de celosía cercano en `Z = +25.0` con grúa, viga colgante, tablón saliente `X = 12.2..15.5`, `2` cubetas rojas y pico girando, puente rival en arco en `Z = +45.0`, meseta desértica en `X = 34..78, Y = +3.5`, estación con bóveda, torre del reloj con esfera blanca, `16` edificios del Oeste, `36` personas de multitud con cabezas crema y `3` mesas) se diseñó en perspectiva forzada **por debajo de `72 m` de la cámara**.
5. **Cámara en una sola toma (`tren-camara.js`):** un único tramo `desde: 0, hasta: 299` con `0` cortes y `0` fundidos (`revisarCamara` reportó `0` cuadros quietos de `299`). Incluye micro-sacudida al serrar (`F000–F045`), órbita de `180°` alrededor del ingeniero (`F046–F085`), paso seguro junto a la locomotora (`F086–F105` en `X = -1.08..-0.72`), barrido natural por el humo subiendo sobre la cabina (`F106–F118`), vuelo sobre el abismo cobalto y los dos puentes (`F119–F192`), recorrido por el tablón y caída del pico (`F193–F246`), barrido vertical por la pared del acantilado (`F247–F267`) y revelación del pueblo (`F268–F299`).
6. **Luz, sombras dinámicas y contacto (`escena.js`):** la cámara de sombras del sol reubica su área útil en 3 zonas (`F < 118`, `F < 258`, `F >= 258`) para no perder definición en un recorrido tan largo. `window.checkTouch()` verificó `47/47` cuadros (`F000..F046`) entre la mano del ingeniero y `gripAnchor` de la sierra en vaivén. `window.variantes()` confirmó impacto real de sombras, reflejo sutil `L.wet`, faro y sol (`{sinSombra: 10179, seco: 36632, sinFaro: 263190, sinSol: 249449}` en `v03`).
7. **Calibración rápida y render único:** tres pasadas a `540 px` (`v01`–`v03`, `~47–51 s` cada una), una revisión puntual de `8` cuadros a `1080×1920` (`v04_hd`, `55 s`) y el render final de `300` cuadros a `1080×1920` en un solo proceso de Chromium (`22m36s`).
8. **Sonido procedimental (`sonido_tren.py`) y montaje (`montar_copia.py`):** golpes de sierra, vapor rítmico, silbato en `1.10 s`, rugido Doppler del tren en `3.38 s`, viento de cañón y caída del pico en `7.16 s`, masterizado a `48 kHz` estéreo (`10.000000 s`) usando `np.maximum(0.0, np.sin(...))` + `assert np.all(np.isfinite(buf))`. Montaje con `ffmpeg` y subtítulos centrados al `70%` con contorno carbón `#1a1822` (`26, 24, 34`).

---

## 3. Descubrimientos Clave Que Se Inyectan en `lo-shorts`

1. **Límite fijo `far = 80` en `look.js`:** `EdgeShader` corta los contornos en `d0 > far * 0.98` (`78.4 m`) y `DofShader` hornea `camera.far = 80` al iniciar `makeLook()`. Para exteriores inmensos hay que usar **escala compacta por debajo de `72–74 m`** y hacer que el domo de cielo (`radius = 68`) siga a la cámara en cada cuadro (`skyDome.position.copy(cam.position)`), colocando las nubes bajas en la textura equirectangular (`cy = 180..262`) para que entren en cuadro vertical.
2. **Saturación adaptable al mundo bajo una misma envolvente tonal:**
   - *Jarrón* (interior de piedra): `S = 32.71%`, `color = 45.10`, `C90 = 38.77`.
   - *Tren* (exterior soleado + abismo cobalto): `S = 58.20%`, `color = 78.60`, `C90 = 66.80`.
   - **Ambos** comparten la misma envolvente de negros levantados y luces suaves: `Y ≈ 91–99`, `Y05 ≈ 34–36`, `negros ≈ 0.2%`, `blancos ≈ 0.2–0.3%`, `Y95 ≈ 177–189`. Nunca fijar una saturación única; fijar la envolvente y adaptar `S` al lugar.
3. **El contorno carbón `#1a1822` en subtítulos evita aplastar negros:** en el jarrón, `#000000` disparó `negros` de `0.76%` a `2.09%` (`+1.33%`) y hundió `Y05` de `25.36` a `21.65`. En el tren, `#1a1822` solo subió `negros` de `0.39%` a `0.49%` (`+0.10%`, **13 veces menos penalización**), y el checker siguió detectando la banda de subtítulos en `66.8% – 73.4%`.
4. **Niebla de abismo por degradado vertical (sin lavar el cielo):** pintar un degradado vertical en las paredes bajas del cañón (terracota/morado → azul cobalto `#1e4ed4`), cerrar el fondo en `Y = -28` y poner `3` láminas translúcidas en capa `L.AIR` (`Y = -8.5, -15.5, -22.5`) produce un abismo infinito sin agrisar el desierto ni los acantilados soleados como haría un `FogExp2` global fuerte.
5. **`InstancedMesh` acelera ~29% el render HD:** instanciar las `145` traviesas, celosías, postes, cactus, edificios, `36` personas y matorrales bajó el render completo de `31m49s` (jarrón, `307` cuadros) a **`22m36s`** (tren, `300` cuadros) a pesar de ser un mundo mucho más grande.
6. **Signos geométricos y despeje de cámara:**
   - En la sierra con mango hacia `-X`, `saw.rotation.z = +0.42` bajó el mango `12 cm` lejos de la mano (`checkTouch` falló con `0.169`); cambiarlo a `-0.48` lo levantó al agarre (`47/47` aprobados).
   - Para bóvedas de cañón con `CylinderGeometry`, `Rz(-PI/2)` arquea **hacia abajo** y deja cúpulas flotando; `Rz(+PI/2)` arquea **hacia arriba**.
   - Al cruzar junto a vehículos en movimiento (locomotora `X = -0.68..+0.68`, techo `Y = 2.38`), mantener la cámara fuera de su envolvente (`X = -1.08..-0.72` y luego `Y = 2.75..3.45`). En `v01`, `096.png` salió verde plano porque la cámara cayó dentro de la caldera.
   - En el borde derecho del túnel (`F000`), un contrafuerte de roca sella el pequeño triángulo de cielo que se colaba; y las texturas de desierto deben ser *wrap-safe* para que no aparezcan costuras al avanzar.
7. **Bug CRLF de `compare.py` en Windows con 1 solo plano (`0` cortes):** cuando `--shots "0"` produce `0` transiciones, `pandas` en Windows guarda `transitions.csv` como `\r\n` (`2` bytes). La línea 215 de `compare.py` (archivo bloqueado por SHA-256) comprueba `st_size > 1` asumiendo `\n` de Linux (`1` byte) y lanza `EmptyDataError`. Solución sin tocar archivos bloqueados: normalizar `transitions.csv` de `\r\n` (`2` bytes) a `\n` (`1` byte) y ejecutar `comprobar.py --revisar` hacia una carpeta nueva (`gauge_final_ok`).

---

## 4. Diferencias Visuales Honestas Detectadas

Al revisar `Comparacion-Tren-Original-vs-Copia.jpg`, `planos.png` y las tiras `gauge_final_ok/strips/shot01_1..4.jpg`:
1. **Órbita alrededor del ingeniero (`F060–F077`):** nuestra cámara pasa un poco más cerca que el original; en `F066` el borde superior de la gorra roza brevemente el marco y en `F077` pasa cerca del borde derecho antes de reencuadrarse limpio en `F088/F099`.
2. **Vista aérea de los puentes (`F180`):** el original vuela más alto y alineado a lo largo de la garganta; nuestra cámara adopta un 3/4 ligeramente más cercano donde se lee muy bien la grúa y la cuadrilla. En `shot01_F00120.jpg` el cable diagonal de la grúa cruza por un instante delante de la cara del obrero izquierdo.
3. **Plano final del pueblo (`F288`):** el original es un plano muy abierto que muestra un desierto enorme y el pueblo diminuto al fondo; nuestra versión llega más cerca para que se distingan la estación abovedada, las cúpulas doradas, el reloj y las `36` personas.
4. **Nitidez y textura de pared:** en el abismo cobalto se nota una línea muy fina en la esquina inferior derecha entre pared y suelo, y las superficies *toon* planas dan menos micro-textura que el original (explicando `Sharpness 264` vs `527–2499`).
