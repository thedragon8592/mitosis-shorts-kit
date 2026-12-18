# Flujo Simultáneo de Trabajo — Mitosis (English + Español)

**Mitosis** funciona como una sola productora con dos canales gemelos que publican **exactamente la misma historia y los mismos visuales**:
- **Socio A → Mitosis (Español)**
- **Socio B → Mitosis (English)**

Existen **dos formas** de trabajar en paralelo sin duplicar esfuerzo inútilmente:

---

## Modo 1 — Dos videos en paralelo desde la misma idea (rápido y sencillo)
1. **Alinean la idea (2 min):** acuerdan el tema, el gancho visual del segundo 0 y el remate.
2. **Guion gemelo:** uno le pide a su Antigravity el guion en su idioma **más la traducción natural adaptada al otro idioma** (no traducción literal, sino igual de ágil y con los mismos 5 bloques y la misma cita corta).
3. **Cada uno genera su voz:** ambos pegan su prompt vocal + guion en Google AI Studio (`gemini-3.8-flash-tts`, temp `1`) y guardan el `.wav` en `audios/`.
4. **Ambos producen y verifican:** cada Antigravity arma la escena con `lo-shorts`, la calibra a `540 px`, revisa 8 cuadros HD, renderiza `1080×1920` a `30 fps` y valida con `fotografia.py` + `comprobar.py`.

---

## Modo 2 — Reutilizar exactamente la misma escena 3D (RECOMENDADO: ahorra ~70 % del tiempo)
Cuando quieren que el video en inglés y el video en español sean **100 % idénticos visualmente** (mismos muebles, mismos personajes, mismos planos):

1. **Quien crea la versión 1** (por ejemplo, en español o en inglés) termina y aprueba su carpeta de episodio:
   ```text
   kit_v6_prueba/src/videos/01_nombre_episodio/
   ├── escena.js
   ├── <nombre>-set.js
   ├── <nombre>-camara.js
   ├── perfiles/*.json
   └── reparto/*/cards.js + cards/*.png
   ```
   *(Esa carpeta pesa apenas `1–3 MB` porque no incluye renders ni videos pesados.)*
2. **Comparte esa carpeta** por GitHub (`git push` / `git pull`) o por ZIP en Discord/WhatsApp, junto con el guion original.
3. **El otro socio** coloca la carpeta en su propio `kit_v6_prueba/src/videos/01_nombre_episodio_en/` (o `_es/`), graba su voz en Google AI Studio en el idioma destino, y pega el **Prompt 3** de [PROMPT_ANTIGRAVITY_MITOSIS.md](../PROMPT_ANTIGRAVITY_MITOSIS.md).
4. **Su Antigravity NO reconstruye el escenario ni los personajes:** simplemente:
   - Procesa y alinea el nuevo `.wav` con `faster-whisper` (`language="en"` o `"es"`).
   - Ajusta `--total`, las claves de cámara (`<nombre>-camara.js`), los momentos de `talk: true` y los subtítulos al nuevo ritmo del idioma.
   - Traduce cualquier letrero visible dentro del decorado 3D (si hay alguno).
   - Re-renderiza a `1080×1920` y valida con `fotografia.py` + `comprobar.py`.

---

## Regla de nombres y sincronización en GitHub
- Usa carpetas numeradas y en minúsculas sin espacios ni acentos: `01_el_puente_es`, `01_el_puente_en`.
- **Nunca subas `.mp4` ni `.wav` pesados al repo** (`.gitignore` ya los excluye para mantener el repositorio rápido).
- Si uno de los dos descubre una mejora visual o una nueva trampa en `lo-shorts`, la actualiza en `.agents/skills/lo-shorts/references/replicas-rick.md` y la sube a GitHub (`git pull` para el otro socio antes de empezar cada nuevo video) para que **ambos canales mejoren al mismo tiempo**.
