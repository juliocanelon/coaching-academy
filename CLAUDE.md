# Storytelling Academy

Web para el plan de mejora profesional en comunicación del usuario, líder técnico en Scotiabank.
Se despliega en Vercel desde GitHub (`juliocanelon/storytelling-academy`, rama `main`; cada push despliega).
Sin framework ni build: HTML/CSS/JS estático + Vercel Functions + Routing Middleware.

- `index.html`, `css/`, `js/app.js` — interfaz (pestañas Plan, Aprender, Practicar, Progreso, Diario, Referencias).
- `js/content.js` — todo el contenido: marcos, escenarios, ejercicios, rúbrica, referencias, plan de 12 semanas.
- `middleware.js` + `lib/auth.js` — login de un solo usuario; cookie firmada (HMAC) de 30 días.
  Variables en Vercel: `APP_USER`, `APP_PASSWORD`, `SESSION_SECRET`. Para cambiar la clave: editar `APP_PASSWORD`
  y redesplegar. Cambiar `SESSION_SECRET` cierra todas las sesiones.
- `api/` — `login`, `logout`, `practices` (GET/POST/DELETE), `plan` (GET/PUT).
- `lib/db.js` + `db/schema.sql` — Postgres de Neon (integración de Vercel, variable `DATABASE_URL`); las tablas
  se crean solas en la primera llamada.
- `tests/` — `npm test` (auth y middleware).
- `.claude/agents/storytelling-coach.md` — el agente coach; mantiene `content.js`.

Reglas: respuestas en español; el repo es público, así que nunca subir claves ni datos; no inventar referencias
(verificarlas en la web antes de agregarlas); nunca incluir datos reales de clientes ni información confidencial del banco.
