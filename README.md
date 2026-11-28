# Distribución de valor de los semiconductores (Semiconductor Value Distribution)

Etapa 1: fundaciones. Sin datos reales todavía.

## Cómo ejecutarlo en tu computadora
1. Instala Node.js (versión LTS, 20 o superior) desde https://nodejs.org
2. Abre una terminal dentro de esta carpeta.
3. Ejecuta `npm install` (solo la primera vez).
4. Ejecuta `npm run dev` y abre http://localhost:4321 (español) o http://localhost:4321/en/ (inglés).
5. La guía de estilo (solo en desarrollo): http://localhost:4321/dev/es/guide

## Dónde va cada cosa
- `src/data/`: datos (países, indicadores, observaciones, fuentes)
- `src/content/articles/`: artículos
- `src/components/`, `src/layouts/`: piezas visuales
- `src/i18n/ui.ts`: textos de la interfaz en español e inglés
- `scripts/`: scripts de descarga de datos (Etapa 2)

## Datos (Etapa 2)
Ver `docs/DATA.md`. Comandos: `npm run data:update` y `npm run data:check` (Node 20 o superior, sin dependencias extra).
