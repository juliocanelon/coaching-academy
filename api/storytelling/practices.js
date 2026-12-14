// Prácticas registradas: GET lista, POST crea, DELETE ?id=
import { db, ensureSchema } from "../../lib/db.js";
import { HttpError, json, protectedRoute, readJson } from "../../lib/http.js";

const RUBRIC = ["claridad", "audiencia", "estructura", "evidencia", "accion", "brevedad"];
const KINDS = ["escenario", "real", "ejercicio"];
const str = (v, max, required = false) => {
  if (v == null || v === "") { if (required) throw new HttpError(400, "Faltan campos obligatorios"); return null; }
  if (typeof v !== "string") throw new HttpError(400, "Tipo inválido");
  return v.trim().slice(0, max);
};

export const GET = protectedRoute(async () => {
  await ensureSchema();
  const rows = await db()`SELECT id, created_at, kind, scenario_id, title, framework, text, scores, avg_score, lesson, duration_sec
                          FROM st_practices ORDER BY created_at DESC LIMIT 2000`;
  return json(rows.map((r) => ({ ...r, avg_score: r.avg_score == null ? null : Number(r.avg_score) })));
});

export const POST = protectedRoute(async (request) => {
  await ensureSchema();
  const b = await readJson(request);
  const kind = KINDS.includes(b.kind) ? b.kind : "escenario";
  const scores = {};
  for (const k of RUBRIC) {
    const v = Number(b.scores?.[k]);
    if (!Number.isInteger(v) || v < 1 || v > 5) throw new HttpError(400, `Puntuación inválida: ${k}`);
    scores[k] = v;
  }
  const avg = RUBRIC.reduce((a, k) => a + scores[k], 0) / RUBRIC.length;
  let createdAt = new Date();
  if (b.created_at) { // usado al importar datos antiguos
    createdAt = new Date(b.created_at);
    if (isNaN(createdAt) || createdAt > new Date()) throw new HttpError(400, "Fecha inválida");
  }
  const duration = Number.isInteger(b.duration_sec) && b.duration_sec >= 0 ? Math.min(b.duration_sec, 36000) : null;
  const [row] = await db()`INSERT INTO st_practices (created_at, kind, scenario_id, title, framework, text, scores, avg_score, lesson, duration_sec)
    VALUES (${createdAt.toISOString()}, ${kind}, ${str(b.scenario_id, 40)}, ${str(b.title, 200, true)}, ${str(b.framework, 40)},
            ${str(b.text, 20000, true)}, ${JSON.stringify(scores)}::jsonb, ${avg.toFixed(2)}, ${str(b.lesson, 500)}, ${duration})
    RETURNING id, created_at, kind, scenario_id, title, framework, text, scores, avg_score, lesson, duration_sec`;
  return json({ ...row, avg_score: Number(row.avg_score) }, 201);
});

export const DELETE = protectedRoute(async (request) => {
  await ensureSchema();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "id inválido");
  const rows = await db()`DELETE FROM st_practices WHERE id = ${id} RETURNING id`;
  if (!rows.length) throw new HttpError(404, "No existe");
  return json({ ok: true });
});
