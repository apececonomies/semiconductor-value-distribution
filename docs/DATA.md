# Datos: cómo funciona

- `src/data/countries.json`: las nueve economías (nombres es/en, capital, moneda, región, notas de nombre por fuente).
- `src/data/indicators/registry.json`: cada indicador, su unidad, su lente (country, industry, company), su grado de evidencia y de qué fuente sale para cada país.
- `src/data/sources/sources.json`: catálogo de fuentes citables.
- `src/data/observations/<indicador>.json`: una fila por país, año y fuente (generado por el script).
- `src/data/manual/<indicador>.csv`: datos curados a mano (TSMC, aduanas de Taiwán). Columnas: country,year,value,status,grade,source,source_url,retrieved_at,note. Cada fila exige `source` (que exista en sources.json) y `source_url`.
- `src/data/sources/update-log.json`: resultado de la última actualización.

Reglas: un valor faltante se queda faltante (nunca cero ni estimado); si una fuente falla, se conservan los datos anteriores de esa fuente; los datos de industria nunca se atribuyen a TSMC.

Comandos: `npm run data:update` (descarga) y `npm run data:check` (valida). En GitHub, la pestaña Actions ejecuta ambos cada lunes o a pedido.

Para agregar un país: una entrada en countries.json. Para agregar un indicador: una entrada en registry.json.
