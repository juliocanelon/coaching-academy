-- Referencia: la API crea estas tablas sola la primera vez (lib/db.js).
CREATE TABLE IF NOT EXISTS st_practices (
  id           BIGSERIAL PRIMARY KEY,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  kind         TEXT NOT NULL DEFAULT 'escenario',   -- escenario | real | ejercicio
  scenario_id  TEXT,
  title        TEXT NOT NULL,
  framework    TEXT,
  text         TEXT NOT NULL,
  scores       JSONB NOT NULL DEFAULT '{}'::jsonb,  -- 6 criterios de la rúbrica, 1..5
  avg_score    NUMERIC(3,2),
  lesson       TEXT,
  duration_sec INTEGER
);
CREATE INDEX IF NOT EXISTS st_practices_created_at_idx ON st_practices (created_at DESC);

CREATE TABLE IF NOT EXISTS st_plan_weeks (
  week    INTEGER PRIMARY KEY CHECK (week BETWEEN 1 AND 52),
  done    BOOLEAN NOT NULL DEFAULT false,
  done_at TIMESTAMPTZ,
  note    TEXT
);
