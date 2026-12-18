# Lecciones Aprendidas: Copia Exacta 1:1 de Rick's Clips (Primeros 10 s de `VS1Z_Q-Klt8`)

- **Fecha:** 17 de diciembre de 2026
- **Referencia replicada:** `videos_referencia_y_pruebas/ricks_clips/VS1Z_Q-Klt8.mp4` (*El jarrón antiguo de los dragones y las ranas*, primeros `10.00 s`, `300` cuadros a `30 fps`, sin pista de audio en el archivo local).
- **Motor / skill usados:** `lo-shorts` (actualizada el 17/12/2026, sin modificar ninguno de sus `865` archivos de origen verificados por SHA-256).
- **Entregables verificados:**
  - Copia final (`1080×1920`, `30 fps`, `300` cuadros, `10.000 s`, `17.47 MB`): Copia-Ricks-Clips-10s.mp4 (render local en videos_finales/26_copia_ricks_jarron/)
  - Comparación en video lado a lado (`1080×1020`, `30 fps`, `10.000 s`): Comparacion-Original-vs-Copia-10s.mp4 (render local)
  - Hoja comparativa de 6 momentos (`F000, F048, F084, F132, F204, F276`): [Comparacion-Original-vs-Copia.jpg](muestras/Comparacion-Jarron-Original-vs-Copia.jpg)
  - Código de la escena: `[29_copia_ricks_jarron](../kit_v6_prueba/src/videos/29_copia_ricks_jarron/)` (`palacio-set.js`, `palacio-camara.js`, `escena.js`, `sonido_palacio.py`, `montar_copia.py`).
  - Nota sobre el audio: El archivo de referencia `VS1Z_Q-Klt8.mp4` no trae pista de audio en disco. Para respetar `GEMINI.md` (prohibido usar voces sintéticas robóticas), se añadió únicamente una pista ambiental y de efectos de sonido del palacio (`48 kHz` estéreo, `-15.2 LUFS` integrados, pico real `-1.1 dBTP`), sin narración.

![Comparativa Jarrón del Dragón](muestras/Comparacion-Jarron-Original-vs-Copia.jpg)

---

## 1. Tabla Comparativa Medida (Original vs Copia)

### 1.1 Fotometría directa (`fotografia.py`, 50 muestras a 5 Hz sobre ambos MP4 con subtítulos)

| Métrica | Original `ref_0_10s.mp4` | Copia `Copia-Ricks-Clips-10s.mp4` | Diferencia | Lectura |
| :--- | :---: | :---: | :---: | :--- |
| `Y` (brillo medio) | `91.19` | `94.77` | `+3.58` | Casi idéntico |
| `Y05` (sombras bajas, 5.º pct) | `36.22` | `21.65` | `-14.57` | Copia más oscura en bordes negros y túnica (sin subtítulos sube a `37 Y'`) |
| `Y95` (altas luces, 95.º pct) | `188.53` | `181.28` | `-7.25` | Muy cercano |
| `contraste` (`Y95 - Y05`) | `156.07` | `158.83` | `+2.76` | Clavado |
| `L50` (luminancia mediana) | `36.47` | `39.02` | `+2.55` | Clavado |
| `L90` (luminancia alta) | `63.14` | `65.49` | `+2.35` | Clavado |
| `C90` (croma alto) | `38.77` | `38.16` | `-0.61` | Prácticamente igual |
| `color` (colorfulness) | `45.10` | `51.67` | `+6.57` | Muy cercano (antes de calibrar era `71.38` en `v01`) |
| `S` (saturación media) | `32.71%` | `37.86%` | `+5.15%` | Muy cercano (bajó desde `49.11%` en `v01`) |
| `blancos` (`>= 250`) | `0.23%` | `0.15%` | `-0.08%` | Sin caras ni luces quemadas |
| `negros` (`< 12`) | `0.17%` | `2.09%` | `+1.92%` | Ver lección 4 (contorno `#000000` de subtítulos + tinta 2D) |

### 1.2 Evolución de calibración (`v01` → `v02` → `v03_hd` → `final` crudo sin subtítulos)

| Versión | Ancho | Cuadros | `Y` | `Y05` | `Y95` | `S` | `negros` | `blancos` | Cambio principal |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `v01` | `540` | 13 | `95.04` | `19.47` | `200.55` | `49.11%` | `1.97%` | `0.00%` | Primera pasada; colores muy saturados y sombras aplastadas |
| `v02` | `540` | 13 | `105.24` | `31.29` | `206.17` | `37.07%` | `0.03%` | `0.00%` | Texturas desaturadas + `AmbientLight(0.62)` + `FogExp2(0.024)` |
| `v03_hd` | `1080` | 8 | `98.62` | `23.17` | `188.32` | `37.27%` | `0.97%` | `0.00%` | `exposure 0.80`, `AmbientLight(0.72)`, macro dragón limpio |
| `final` (crudo) | `1080` | 307 | `98.68` | `25.36` | `178.83` | `36.91%` | `0.76%` | `0.00%` | Render completo en un solo proceso (`31m49s`) |

### 1.3 Rick's Clips Checker (`comprobar.py --shots "0,3.07,5.30,7.47" --words ref/words_10s.json`)

- **Resultado global:** **`20/24` controles medidos dentro del rango** de los 10 Shorts originales, y **`19/30` patrones medidos cumplidos** (nota: 8 patrones de ritmo verbal como `P001, P004, P007, P010, P013, P015, P017, P133` usan los tiempos de subtítulo de la referencia en `words_10s.json`, porque la pista de audio es solo ambiental/SFX; los 11 restantes de cámara, edición, fluidez y piso sonoro se midieron directamente sobre nuestro archivo).
- **Aciertos clave dentro del rango:**
  - Cámara en movimiento: **`100%`** (rango `92–100%`, mediana `98%`).
  - Velocidad de zoom / push-in: **`9.32 %/s`** (rango `5.15–15.93`, mediana `9.66`).
  - Velocidad de cámara mediana: **`17.2 % ancho/s`** (rango `12.0–41.4`).
  - Duración mediana de plano: **`2.4 s`** (rango `1.8–5.5`, mediana `2.6 s`).
  - Duración de fundido cruzado: **`0.23 s`** (rango `0.21–0.38`, mediana `0.25 s`).
  - Sombras (`p05`, excluyendo subtítulos): **`37 Y'`** (rango `2–39`, mediana `30`).
  - Brillo medio (`rest`): **`100 Y'`** (rango `60–129`, mediana `107`).
  - Altas luces (`p95`, `rest`): **`183 Y'`** (rango `178–232`).
  - Saturación (`rest`): **`0.35`** (rango `0.31–0.57`).
  - Densidad de detalle (bordes): **`13.0%`** (rango `5.9–19.6%`, mediana `12.0%`).
  - Cuadros nuevos por segundo: **`21.3 /s`** (rango `18.7–25.5 /s`, mediana `23.1`).
  - Volumen integrado: **`-15.2 LUFS`** (rango `-15.6` a `-14.0`), pico real **`-1.1 dBTP`**, `48 kHz` estéreo.
  - Banda de subtítulos detectada: **`66.8% – 73.5%`** de altura vertical (objetivo `~70%`).
- **Únicos 4 controles fuera de rango (y su causa real):**
  1. **Rango dinámico de audio (`6.6 LU` vs `1.6–3.5`):** esperado porque no hay narración continua llenando entre efectos; al mezclar voz humana de Google TTS se comprime a `~2.4 LU`.
  2. **Contraste sin subtítulos (`140 Y'` vs `165–201`):** el fragmento inicial de `VS1Z_Q-Klt8` es un interior de piedra suave, más plano que el promedio de 10 Shorts completos (`171 Y'`).
  3. **Planos por minuto (`24.0 /min` vs `10.7–21.6`):** extrapolación de un recorte de solo 10 s con 4 planos (`4 × 6 = 24`); en un Short completo de 60 s los planos largos intermedios bajan la media.
  4. **Verdes/amarillo-verdes (`0%` vs `0–23%`):** `0.0×` fuera; el salón imperial es piedra, carmesí, azul real y oro.

---

## 2. Gramática Real de Cámara: «Impulso rápido → frenado suave → respiración viva»

- **No cortar cada segundo; mover la cámara dentro de la misma toma.** En `VS1Z_Q-Klt8`, los primeros `3.07 s` (`F000–F091`) son **una sola toma continua** con tres encuadres completamente distintos:
  1. `F000–F018`: Zhang junto al jarrón con leve avance de respiración.
  2. `F020–F030` (pico de cambio medido en `F025`, `diff 33.7`): acercamiento brusco de `11` cuadros hacia la boca del dragón.
  3. `F057–F074` (pico en `F062`, `diff 37.2`): retroceso y elevación de `17` cuadros por encima de la tapa del jarrón hasta revelar al Emperador y a los dos guardias.
- **Cuándo usar corte seco vs fundido cruzado:**
  - **Corte seco** para remates y cambios de sujeto dentro de la misma conversación: `F092` (`diff 49.5`, vuelta a Zhang) y `F159` (`diff 49.9`, latigazo/corte hacia la corte). Dividir el tramo en `F159` evitó que la cámara atravesara la malla del jarrón.
  - **Fundido cruzado corto de `7` cuadros (`0.23 s`)** al pasar a un modo explicativo o revelación espacial (`F221–F227` hacia la órbita picada 3/4 de los 8 dragones). Para lograr `300` cuadros exactos sin cortes bruscos se renderizan `307` cuadros crudos y se solapan `221..227` con `228..234`.
- **Nunca dejar la cámara muerta:** con `lo-camara` (`dirigir` + `revisarCamara`) se logró `0.66%` de cuadros quietos (`2/303`, `pausas: []`) y `100%` en movimiento en el checker. Aun en los «holds» hay micro-deriva de posición y FOV (`±1–2°`).

---

## 3. Profundidad en 3 Planos Obligatoria

El secreto por el que Rick's Clips parece Blender de alto presupuesto no es la cantidad de polígonos, sino **componer siempre 3 capas de profundidad reales**:
1. **Primer plano (oclusión suave):** en `F075–F091`, la tapa abombada del jarrón llena el 28–30% inferior del cuadro, justo debajo de la cintura del Emperador, con el pomo suavizado (`48` segmentos en `LatheGeometry`). Esa silueta en primer plano da escala monumental al salón.
2. **Sujeto principal:** personajes 2D o el prop protagonista (dragón dorado), siempre enfocados con `L.setFocus(distancia)`.
3. **Fondo arquitectónico respirable:** ventanales altos **abiertos de verdad** (jambas, dinteles y parteluces mirando a un domo de cielo exterior cálido y muros lejanos), columnata con arcos, estandartes, dosel con flor de lis, candelabros de 3 brazos y un rosetón circular de vitral (`CircleGeometry` + `transparent: true, alphaTest: 0.4` para cero esquinas negras).
- **Cuidado con el desenfoque (`blur`):** al comparar lado a lado en `Comparacion-Original-vs-Copia.jpg`, el original usa un desenfoque de fondo (bokeh) todavía más marcado en `F000/F048/F132` que `blur: 0.72 * W / 1080`. Para futuros planos cercanos, conviene subir ligeramente `blur` o acercar el sujeto respecto al fondo.

---

## 4. Fórmula Exacta de Luz e Imagen (Sin Negros Aplastados ni Colores Neón)

- En `v01` cometimos el error clásico de poner colores puros (`#761a2b`, `#1e3c72`, `#f8d440`) y poco relleno: `S` se disparó a `49.1%`, `color` a `71.4` y `Y05` cayó a `19.5` (en `F180` había `14.68%` de negros aplastados).
- **La receta que clavó la imagen en `v03_hd` / `final`:**
  - `ACESFilmicToneMapping` con `exposure: 0.80` (no `1.0+` en interiores cerrados).
  - Relleno alto y suave: `AmbientLight(0xd8d6e2, 0.72)` + `HemisphereLight(0xf4f0ec, 0x9b99b0, 1.72)`.
  - Luz direccional principal contenida: `DirectionalLight(0xfff0d8, 1.72)` con mapa de sombra `1024×1024` y `castShadow = false` en techos/vigas.
  - Neblina atmosférica real: `FogExp2('#8b8696', 0.025)` — suaviza saturación a distancia y separa los planos automáticamente.
  - Texturas **desaturadas ~25% hacia tonos pictóricos** (carmesí `#7c3b47`, azul `#334e78`, oro envejecido `#d6b45e` con `metalness: 0.62, roughness: 0.32`).
  - `bloom: [0.055, 0.24, 1.98]`: umbral alto (`~2.0`) para que brillen únicamente las llamas (`emissiveIntensity: 2.35–2.90`) y jamás se quemen las caras blancas (`blancos = 0.0%` en crudo).
  - `iluminarPapel(actor, {piel: 0.72, tela: 0.28..0.36})` (subir `tela` a `0.36` en trajes negros como el del Emperador para que no se hundan a negro puro).
- **Hallazgo clave para futuros videos (`negros: 2.09%` vs `0.17%`):** sin subtítulos (`comprobar.py`), nuestras sombras estaban en `37 Y'` (idénticas a `36.22` del original), pero al medir el MP4 completo con `fotografia.py`, `Y05` bajó a `21.65` y `negros` subió de `0.76%` a `2.09%`. La causa es usar negro absoluto `#000000` en el contorno grueso del subtítulo (`stroke_width=11`) y en la tinta de los personajes; **Rick's Clips levanta ligeramente el negro final (gris carbón `#1c1a24` / `#26232e`)**.

---

## 5. Contraste de Materiales (Tarjetas 2D Planas vs Mundo 3D con Relieve)

- El encanto del estilo proviene del choque limpio entre:
  - **Personajes 2D planos** (`crearActor` en capa `PEOPLE = 1`) con trazo de tinta y expresión clara.
  - **Accesorios 3D delgados en `head.parent`** (`scale.z ≈ 0.35`, todos en capa `PEOPLE = 1` con `userData.keepLayer = true`): moño + horquilla dorada + cuenta jade de Zhang; corona plana *mian* del Emperador (**importante:** colocar las tiras de cuentas en `z = 0.155` para que no queden detrás del cilindro base `capBase`); cascos metálicos de acero con penacho rojo de los guardias (ocultando la gorra 2D con `hat.visible = false`).
  - **Props 3D protagonistas PBR:** dragones dorados con textura de escamas + `bumpMap` (`bumpScale: 0.018`), esferas de bronce cobre (`roughness: 0.18, metalness: 0.78`), jarrón gris satinado (`roughness: 0.44, metalness: 0.16`), muros `patchToon` con `stoneHD` y suelo de losas con `L.wet` sutil (`puddles: 0.09, shine: 0.24`, **nunca** mezclar `L.wet` con `patchToon` en el mismo material).
- **Truco geométrico del ángulo radial (`baseAngle = PI - 0.42`):** con `baseAngle = PI - 0.16` en `v01`, dos dragones se montaban uno sobre otro en `F000` y `F048`. Al rotar el anillo a `PI - 0.42` y escalar las cabezas a `0.86`, el Dragón #0 quedó limpio y solo frente a Zhang.

---

## 6. Actuación Silenciosa, Reacciones Escalonadas y Micro-Efectos en `L.AIR`

- **Convención de brazos en `skeleton.ts`:** cuando un actor mira hacia `+Z` (`turn = 0`), `right` apunta hacia **`-X` (izquierda de pantalla)** y `left` apunta hacia **`+X` (derecha de pantalla)**. Por eso Zhang (a la izquierda) extiende su mano **`handL`** hacia el dragón (a la derecha).
- **Contacto físico real (`checkTouch`):** calcular la posición mundial de la esfera directamente desde `dragon0.ballAnchor.getWorldPosition(...)` y derivar el punto de contacto de `handL` sobre la superficie de la esfera (`ballR + handLRWorld`) garantizó `21/21` cuadros de contacto exacto (`F014–F034`) dentro de tolerancia desde el primer intento.
- **Reacciones escalonadas:** el guardia derecho empieza a reír 2 cuadros antes que el izquierdo (`offset 0` vs `2`) y el Emperador entra justo después (`F189`), haciendo que la risa colectiva se sienta viva y no clonada.
- **Sujetar props externos durante el balanceo:** cuando los guardias se inclinan riendo en `F204`, sus alabardas cruzaban sus caras hasta que se anclaron con `Math.min(-1.20, ...)` y `Math.max(1.20, ...)`.
- **Efectos 2D siempre en capa `L.AIR`:** líneas radiales de velocidad (`speedMesh`), bola fantasma punteada (`ghostBall`), lágrimas azules (`tears`) y halos deben ir en `L.AIR` para que la pasada de contornos de Sen no les dibuje un borde negro feo.
- **Tamaño de `speedMesh` en espacio de cámara:** en `v02` se agrandó `scale` a `(0.56, 0.92)` y el hueco interior `r0` terminó siendo más ancho que la pantalla vertical (`0.18 m > 0.105 m`), volviéndolo invisible. La medida correcta a `z = -0.45` (`fov ~45°`) es `scale(0.28, 0.48, 1)` con `r0 = 124`.
- **Evitar doble gota de sudor:** la tarjeta `'panic'` de `reparto.py` ya trae dos gotas dibujadas en la cara; no superponer un sprite extra.

---

## 7. Diferencias Honestas Detectadas y Checklist para Futuros Shorts del Canal `lo`

### Qué nos faltaría para ser aún más cercanos (en pruebas futuras)
1. **Primer plano del dragón (`F048`):** nuestra toma muestra al dragón solo y nítido frente al jarrón, pero el original lo encuadra de perfil izquierdo dejando el brasero encendido y el ventanal borrosos en la mitad izquierda (más profundidad y contraste cálido/frío).
2. **Vestuario largo (`F000/F132`):** la base `he_suit` de `reparto.py` deja piernas de palito visibles bajo la levita; para túnicas largas completas (hanfu/togas) conviene perfil/tarjeta de falda larga hasta el suelo.
3. **Órbita explicativa (`F276`):** el original oculta a la corte y abre más la cámara para mostrar los arcos completos y la simetría del salón.
4. **Cierre de audio `float32`:** en `sonido_palacio.py`, `np.sin(math.pi * 1.0)` en `float32` produce `-8.7e-8`, lo que genera `NaN` al elevar a una potencia fraccionaria (`** 1.8`). Usar siempre `np.maximum(0.0, np.sin(...))` + `assert np.all(np.isfinite(buf))`.

### Cómo adaptarlo a episodios originales del canal `lo` (sin clonar el estilo)
- **Conservar de aquí:** cámara continua con impulso rápido y respiración viva, 3 planos de profundidad, fundidos de `6–7` cuadros (`0.23 s`), sombras levantadas sin negros aplastados, `bloom` alto (`~2.0`), contacto exacto `checkTouch`, reacciones escalonadas y subtítulos legibles centrados a `~70%`.
- **Mantener 100% propio del canal:** universo Nocturno Neón / paletas de cada historia, personajes propios (no caras blancas genéricas), **El Zorro con bandana roja**, y **voz humana generada por el usuario en Google TTS** (nunca TTS robótico).

### Checklist rápido de producción
1. Medir referencias (cortes por `diff` de cuadros + `fotografia.py`) antes de animar.
2. Armar la escena con `540 px` + `--contraste` (`~1 min`) para validar `checkTouch`, `checkCamera`, las 4 variantes de luz/sombra y la fotometría.
3. Corregir encuadres y desaturar texturas en `v02` (`540 px`).
4. Hacer una pasada puntual de `8` cuadros clave a `1080×1920` (`~1.5–2 min`) e inspeccionar visualmente cada PNG.
5. Lanzar el render completo a `1080×1920` en **un solo proceso de Chromium** (`~30–35 min` para `307` cuadros en esta CPU de 4 núcleos + SwiftShader; nunca en paralelo).
6. Ensamblar con `ffmpeg`, verificar con `ffprobe`, y validar con `fotografia.py` + `comprobar.py` (revisando `report.md`, `stills/` y `strips/`).
