# Coaching Academy

Web para el plan de mejora profesional del usuario, líder técnico en Scotiabank, organizada por **secciones**.
Se despliega en Vercel desde GitHub (`juliocanelon/coaching-academy`, rama `main`; cada push despliega).
Sin framework ni build: HTML/CSS/JS estático + Vercel Functions + Routing Middleware.

- `index.html` — portada con una tarjeta por sección. `login.html`, `css/styles.css` son compartidos.
- Cada sección vive en su carpeta, con su API en `api/<seccion>/` y tablas con prefijo propio.
  Para agregar una: carpeta `<seccion>/`, tarjeta en la portada, endpoints en `api/<seccion>/`, tablas en `lib/db.js`.
- **Storytelling** (`storytelling/`): `index.html` y `js/app.js` (pestañas Plan, Aprender, Practicar, Progreso, Diario,
  Referencias); `js/content.js` tiene todo el contenido (marcos, escenarios, ejercicios, rúbrica, referencias, plan).
  API: `api/storytelling/practices` (GET/POST/DELETE) y `api/storytelling/plan` (GET/PUT); tablas `st_practices`, `st_plan_weeks`.
- `middleware.js` + `lib/auth.js` — login de un solo usuario; cookie firmada (HMAC) de 30 días.
  Variables en Vercel: `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`. Para cambiar la clave: editar `APP_PASSWORD`
  y redesplegar. Cambiar `SESSION_SECRET` cierra todas las sesiones.
- `api/login`, `api/logout` — compartidos por todas las secciones.
- `lib/db.js` + `db/schema.sql` — Postgres de Neon (integración de Vercel, variable `DATABASE_URL`); las tablas
  se crean solas en la primera llamada.
- `tests/` — `npm test` (auth y middleware).
- `.claude/agents/storytelling-coach.md` — el agente coach; mantiene `storytelling/js/content.js`.

Reglas: respuestas en español; el repo es público, así que nunca subir claves ni datos; no inventar referencias
(verificarlas en la web antes de agregarlas); nunca incluir datos reales de clientes ni información confidencial del banco.
