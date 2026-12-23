# Mitosis Shorts Kit (`lo-shorts`)

**Versión 2.2 · Actuación y continuidad** · [Descargar el kit completo](https://github.com/thedragon8592/mitosis-shorts-kit/releases/latest/download/Mitosis-2.2.zip) · [Contexto para otro chat](CONTEXT.md) · [Ver el ejemplo de 5,2 segundos](videos_finales/35_la_risa/Que-nadie-se-ria.mp4)

![Nicolás intenta que no se le escape la risa](produccion_mitosis/la_risa/v01/claves.png)

### Para retomar la producción

Descarga y descomprime la carpeta completa. Ábrela en tu editor o en Codex. Si acabas de instalar el proyecto, ejecuta una vez `python -B instalar_y_verificar.py` con los requisitos de abajo. Si el chat tiene acceso a esa carpeta, pega este mensaje.

> Lee CONTEXT.md y AGENTS.md. Abre la guía de actuación realista y la lámina del elenco. Conserva la identidad de Mitosis, usa la puesta de «Que nadie se ría» como referencia y retoma únicamente la fase que te pida. Las versiones anteriores quedan intactas.

| Qué necesitas | Dónde entrar |
| --- | --- |
| Dirección de actuación, foco, luz y reacción | [Guía de la toma](.agents/skills/lo-shorts/references/actuacion-realista.md) y [fuentes de la escena](produccion_mitosis/la_risa/v01/ep) |
| Personajes | [Elenco](laboratorio_comedia/Mitosis_Elenco/Elenco.png), [fichas](laboratorio_comedia/Mitosis_Elenco/identidades.json) y [continuidad](README/03_identidad_creativa_y_audio/continuidad_mitosis.md) |
| Guion y puesta | [Tres investigaciones](laboratorio_comedia/direccion_24/investigaciones/README.md), [24 casos](laboratorio_comedia/direccion_24/Fichas.md), [lo-comedia](.agents/skills/lo-comedia/SKILL.md) y [lo-direccion](.agents/skills/lo-direccion/SKILL.md) |
| Estudio en vivo | [Probar y verificar la toma](PRUEBAS.md) y [abrir las mediciones tras descargar](laboratorio_comedia/direccion_24/Ver-estudio.html) |

La voz de la profesora en el ejemplo es provisional. La [ficha de sonidos](produccion_mitosis/la_risa/v01/sonido/fuentes.json) identifica la risa y los ambientes. Las referencias audiovisuales de terceros se abren en sus canales. Mantén las carpetas juntas para que funcionen los ejemplos y las rutas de las tres skills.


Espacio de trabajo completo y listo para abrir en **Antigravity Pro** para producir YouTube Shorts animados **2D + 3D en Three.js** (sin Blender ni PC de gama alta) para los dos canales gemelos **Mitosis (English)** y **Mitosis (Español)**.

Incluye la skill unificada **`lo-shorts`** (con sus `865` archivos originales verificados por SHA-256 e intactos mediante `.gitattributes`), las **versiones exactas del motor 3D**, un **instalador y verificador automático**, todas las **lecciones aprendidas** y el **código funcional** de las dos réplicas 1:1 (*Jarrón del Dragón* y *Tren del Cañón y Puente*).

---

## 1. Requisitos previos en tu PC (Windows, macOS o Linux)

Antes de empezar, asegúrate de tener instalados:
1. **Git** — [git-scm.com](https://git-scm.com/)
2. **Node.js 20+** (incluye `npm`) — [nodejs.org](https://nodejs.org/)
3. **Python 3.11 – 3.13** — [python.org](https://www.python.org/) *(en Windows marca **"Add python.exe to PATH"**)*
4. **FFmpeg** (incluye `ffprobe`):
   - **Windows (PowerShell):** `winget install Gyan.FFmpeg` *(luego cierra y abre la terminal)*
   - **macOS:** `brew install ffmpeg`
   - **Linux (Ubuntu/Debian):** `sudo apt install ffmpeg`

---

## 2. Instalación en 3 pasos (5 minutos)

### Paso 1 — Descarga el repositorio
Abre una terminal en la carpeta donde guardas tus proyectos y ejecuta:
```bash
git clone https://github.com/thedragon8592/mitosis-shorts-kit.git
cd mitosis-shorts-kit
```
> **Importante:** Este repositorio incluye `.gitattributes` (`* -text`) para que Git no altere los saltos de línea de los `865` archivos originales protegidos. Así la verificación de integridad funciona exactamente igual en Windows, macOS y Linux.

### Paso 2 — Abre la carpeta en Antigravity Pro
En **Antigravity Pro**, selecciona **Open Folder / Abrir carpeta** y abre `mitosis-shorts-kit`.
Al abrirla, Antigravity detectará automáticamente:
- La skill **`lo-shorts`** (`.agents/skills/lo-shorts/SKILL.md`).
- Las reglas del proyecto (**`AGENTS.md`** y **`GEMINI.md`**).

### Paso 3 — Pega el prompt de configuración
Abre [PROMPT_ANTIGRAVITY_MITOSIS.md](PROMPT_ANTIGRAVITY_MITOSIS.md), copia el **Prompt 1** y pégalo en el chat de Antigravity.

Tu agente leerá todas las reglas, ejecutará `python -B instalar_y_verificar.py` (instalando las versiones exactas `three@0.187.0`, `postprocessing@6.39.6`, `esbuild@0.28.1`, los paquetes de Python y Chromium de Playwright), comprobará los `865` archivos originales y hará un render real de prueba de 2 cuadros para confirmar que todo funciona igual que en el equipo principal.

---

## 3. Qué incluye este repositorio

| Ruta | Contenido |
| :--- | :--- |
| `.agents/skills/lo-shorts/` | Skill completa (6 motores integrados, Rick’s Clips Checker, `integrar.py` portable Windows/Mac/Linux, `comprobar.py` corregido para tomas únicas, y `references/replicas-rick.md` con la guía de 10 pasos) |
| `AGENTS.md` y `GEMINI.md` | Reglas automáticas de **Mitosis** (dirección por actor en Google AI Studio o ElevenLabs, actuación silenciosa, subtítulos carbón `#1a1822`, QA obligatorio) |
| `kit_v6_prueba/package.json` | Versiones exactas fijadas: `three 0.187.0`, `postprocessing 6.39.6`, `esbuild 0.28.1` |
| `instalar_y_verificar.py` | Instalador y prueba automática de render de 2 cuadros (`MITOSIS_SETUP_OK`) |
| `kit_v6_prueba/src/videos/29_copia_ricks_jarron/` | Código completo + tarjetas 2D + tiempos de subtítulos de la réplica 1:1 del **Jarrón del Dragón** (interior multipunto + fundido de 7 cuadros) |
| `kit_v6_prueba/src/videos/30_copia_ricks_tren/` | Código completo + tarjetas 2D + tiempos de subtítulos de la réplica 1:1 del **Tren y Puente del Cañón** (exterior en plano secuencia sin cortes) |
| `herramientas/preparar_audio_referencia.py` | Plantilla Python para limpiar voz, alinear 1:1 con `faster-whisper` (`en`/`es`), hacer *ducking* y masterizar a `-14.0 LUFS / -1.2 dBTP` |
| `docs/BIBLIA_CREATIVA_Y_AUDIO.md` | Identidad visual, El Zorro, 3 reglas críticas, fórmula de guion de 5 bloques y flujo de voz |
| `docs/FLUJO_SIMULTANEO_MITOSIS.md` | Cómo trabajar en paralelo y compartir escenas 3D entre **Mitosis (English)** y **Mitosis (Español)** |
| `docs/LECCIONES_JARRON_DRAGON_10S.md` | Mediciones y aprendizajes completos de la réplica del jarrón + comparativa visual |
| `docs/LECCIONES_TREN_PUENTE_10S.md` | Mediciones, receta paso a paso y trampas de la réplica del tren/puente + comparativa visual |
| `PROMPT_ANTIGRAVITY_MITOSIS.md` | Prompts listos para configuración inicial, video nuevo y adaptación de escena ES → EN |

---

## 4. Cómo actualizar cuando el otro socio mejora la skill

Antes de empezar un episodio nuevo, ejecuta:
```bash
git pull
```
Y si además quieres instalar solo la skill de forma global en Antigravity para usarla en otras carpetas, copia `.agents/skills/lo-shorts` dentro de `~/.gemini/config/skills/lo-shorts` (o ejecuta `npx skills add thedragon8592/mitosis-shorts-kit --skill lo-shorts -y`).
