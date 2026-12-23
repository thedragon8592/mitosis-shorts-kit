# Mitosis Studio — Reglas del Proyecto (Inglés + Español)

## Inicio para un chat nuevo

Lee [CONTEXT.md](CONTEXT.md) antes de retomar Mitosis. Allí están las decisiones recientes, el reparto y qué quedó pausado. La entrada principal es [lo-shorts](.agents/skills/lo-shorts/SKILL.md). Aplica la [actuación realista del aula](.agents/skills/lo-shorts/references/actuacion-realista.md) y [lo-direccion](.agents/skills/lo-direccion/SKILL.md) al dirigir. Usa [lo-comedia](.agents/skills/lo-comedia/SKILL.md) para escribir solo cuando se solicite. Las preferencias actuales de la persona y la ficha del episodio tienen prioridad sobre ejemplos históricos, voces genéricas, tiempos fijos y plantillas. Conserva el plano fijo si se pide. No inicies un render por abrir el proyecto.

Este repositorio es el espacio de trabajo oficial de **Mitosis**, una sola marca con **dos canales gemelos** de YouTube Shorts animados (mismos escenarios 3D, mismos personajes 2D, misma cámara y misma calidad visual):
- **Mitosis (English)** — videos en inglés.
- **Mitosis (Español)** — videos en español.

## Skill obligatoria
Para crear, dirigir, adaptar, corregir o verificar cualquier video o animación del proyecto, lee y aplica siempre la skill local [lo-shorts](.agents/skills/lo-shorts/SKILL.md) y su selección de Palomitas y Túnel. Para consultar los ensayos históricos usa la guía [replicas-rick.md](.agents/skills/lo-shorts/references/replicas-rick.md).

## Reglas esenciales
1. **Nunca modificar los `865` archivos originales protegidos** de `.agents/skills/lo-shorts/references/origen.json` (`assets/fuentes/**`, `assets/estudio/**`, `references/historial.md`).
2. **Conservar siempre proyectos y entregas anteriores.** Cada episodio nuevo y cada prueba de render usa su propia carpeta.
3. **Actuación silenciosa durante la narración:** los personajes actúan con cuerpo, ojos, manos y props (`talk: false`) mientras habla el narrador en off. Solo mueven la boca cuando el guion tiene una **cita hablada directa**.
4. **Cámara viva y 3 planos de profundidad:** permitir un encuadre fijo cuando lo justifique la acción. Combinar primer plano, sujeto y fondo habitable lleno de detalles cotidianos ("vida real olvidada").
5. **Respetar el alcance pedido:** si el usuario pide solo el guion, solo una prueba de 10 s o solo adaptar una escena al otro idioma, trabaja únicamente en esa fase.
6. **Comunicación clara:** explica resultados, avances y pendientes en español natural y directo, sin sobrecargar de jerga técnica al usuario (los detalles técnicos van en el código y en `docs/`).
