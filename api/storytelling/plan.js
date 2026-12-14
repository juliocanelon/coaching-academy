// Semanas del plan: GET estado, PUT { week, done, note? }
import { db, ensureSchema } from "../../lib/db.js";
import { HttpError, json, protectedRoute, readJson } from "../../lib/http.js";

export const GET = protectedRoute(async () => {
  await ensureSchema();
  return json(await db()`SELECT week, done, done_at, note FROM st_plan_weeks ORDER BY week`);
});

export const PUT = protectedRoute(async (request) => {
  await ensureSchema();
  const { week, done, note } = await readJson(request);
  if (!Number.isInteger(week) || week < 1 || week > 52) throw new HttpError(400, "Semana inválida");
  const n = typeof note === "string" ? note.slice(0, 1000) : null;
  const [row] = await db()`INSERT INTO st_plan_weeks (week, done, done_at, note)
    VALUES (${week}, ${!!done}, ${done ? new Date().toISOString() : null}, ${n})
    ON CONFLICT (week) DO UPDATE SET done = EXCLUDED.done, done_at = EXCLUDED.done_at,
      note = COALESCE(EXCLUDED.note, st_plan_weeks.note)
    RETURNING week, done, done_at, note`;
  return json(row);
});
