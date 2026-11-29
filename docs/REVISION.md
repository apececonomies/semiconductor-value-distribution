# Cómo revisar y escribir los resúmenes económicos

Los resúmenes viven en `src/content/overviews/<slug>.es.md` y `<slug>.en.md` (por ejemplo `taiwan.es.md`).
Cada archivo empieza con:

    ---
    status: draft
    ---

Estados: `draft` (borrador), `in-review` (en revisión), `approved` (aprobado). El sitio solo muestra `approved`; con otro estado muestra "Resumen en preparación".

## Flujo sin riesgo para el sitio
1. Abre el archivo en GitHub y pulsa el lápiz (Edit).
2. Escribe o corrige el texto. Toda cifra lleva su fuente.
3. Pulsa Commit changes y elige "Create a new branch" para abrir un Pull request.
4. El responsable revisa en Files changed. Si está bien, cambia `status` a `approved` y pulsa Merge.
5. El sitio se actualiza solo en unos minutos.

Regla: el equipo solo toca `src/content/overviews/`. Alternativa sin GitHub: un Google Doc compartido por país; el responsable pega el texto aprobado.
