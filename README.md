# Coaching Academy

Web personal de desarrollo profesional para un líder técnico, organizada por secciones.

## Secciones

### Storytelling (`/storytelling/`)

- **Aprender**: 8 marcos (BLUF, SCQA, ABT, STAR, Duarte, Story Spine, Golden Circle, datos) con ejemplos.
- **Practicar**: escenarios con cronómetro y rúbrica de 6 criterios; registro de situaciones reales.
- **Progreso**: puntuación media por semana, comparación por criterio y racha de semanas.
- **Referencias**: libros, charlas, artículos y podcasts filtrables.

## Despliegue (Vercel)

1. Importar el repo en Vercel (sin framework, sin build).
2. Variables de entorno: `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET` (aleatorio de 32+ caracteres).
3. Storage → crear una base de datos **Neon** (Postgres) y conectarla al proyecto (inyecta `DATABASE_URL`).
4. Redesplegar. Las tablas se crean solas.

Pruebas: `npm install && npm test`.
