import { Router } from 'express';
import type { Db } from '../db.js';

const DEFAULT_RACK = { name: 'Vinskap 1', rows: 4, cols: 6 };
const MIN_SIZE = 1;
const MAX_SIZE = 12;

interface RackRow {
  user_id: number;
  name: string;
  rows: number;
  cols: number;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function toRack(row: RackRow) {
  return { name: row.name, rows: row.rows, cols: row.cols };
}

function getOrCreateRack(db: Db, userId: number): RackRow {
  const existing = db.prepare('SELECT * FROM racks WHERE user_id = ?').get(userId) as unknown as
    | RackRow
    | undefined;
  if (existing) return existing;
  db.prepare('INSERT INTO racks (user_id, name, rows, cols) VALUES (?, ?, ?, ?)').run(
    userId,
    DEFAULT_RACK.name,
    DEFAULT_RACK.rows,
    DEFAULT_RACK.cols,
  );
  return db.prepare('SELECT * FROM racks WHERE user_id = ?').get(userId) as unknown as RackRow;
}

export function rackRoutes(db: Db): Router {
  const router = Router();

  router.get('/', (req, res) => {
    res.json(toRack(getOrCreateRack(db, req.user!.id)));
  });

  router.put('/', (req, res) => {
    const current = getOrCreateRack(db, req.user!.id);
    const body = req.body ?? {};
    const name = String(body.name ?? current.name)
      .trim()
      .slice(0, 40) || current.name;
    const rows = clampInt(body.rows, current.rows, MIN_SIZE, MAX_SIZE);
    const cols = clampInt(body.cols, current.cols, MIN_SIZE, MAX_SIZE);
    db.prepare(
      "UPDATE racks SET name = ?, rows = ?, cols = ?, updated_at = datetime('now') WHERE user_id = ?",
    ).run(name, rows, cols, req.user!.id);
    res.json({ name, rows, cols });
  });

  return router;
}
