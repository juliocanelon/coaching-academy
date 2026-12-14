// Postgres (Neon) — la integración de Vercel inyecta DATABASE_URL.
import { neon } from "@neondatabase/serverless";
import { HttpError } from "./http.js";

let sql = null;
let ready = null;

export function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new HttpError(503, "Base de datos no configurada: conecta Neon al proyecto en Vercel (Storage).");
  sql ??= neon(url);
  return sql;
}

// Crea las tablas la primera vez (idempotente). Ver db/schema.sql.
export async function ensureSchema() {
  ready ??= (async () => {
    const s = db();
    await s`CREATE TABLE IF NOT EXISTS st_practices (
      id           BIGSERIAL PRIMARY KEY,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      kind         TEXT NOT NULL DEFAULT 'escenario',
      scenario_id  TEXT,
      title        TEXT NOT NULL,
      framework    TEXT,
      text         TEXT NOT NULL,
      scores       JSONB NOT NULL DEFAULT '{}'::jsonb,
      avg_score    NUMERIC(3,2),
      lesson       TEXT,
      duration_sec INTEGER
    )`;
    await s`CREATE INDEX IF NOT EXISTS st_practices_created_at_idx ON st_practices (created_at DESC)`;
    await s`CREATE TABLE IF NOT EXISTS st_plan_weeks (
      week       INTEGER PRIMARY KEY CHECK (week BETWEEN 1 AND 52),
      done       BOOLEAN NOT NULL DEFAULT false,
      done_at    TIMESTAMPTZ,
      note       TEXT
    )`;
  })().catch((e) => { ready = null; throw e; });
  return ready;
}
