import { Router } from 'express';
import type { Db } from '../db.js';

interface JournalRow {
  id: number;
  user_id: number;
  wine_id: number | null;
  wine: string;
  date: string;
  rating: number;
  pairing: string;
  notes: string;
  occasion: string;
}

function toEntry(row: JournalRow) {
  return {
    id: row.id,
    date: row.date,
    wineId: row.wine_id ?? undefined,
    wine: row.wine,
    rating: row.rating,
    pairing: row.pairing,
    notes: row.notes,
    occasion: row.occasion,
  };
}

export function journalRoutes(db: Db): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const rows = db
      .prepare('SELECT * FROM journal_entries WHERE user_id = ? ORDER BY id DESC')
      .all(req.user!.id) as unknown as JournalRow[];
    res.json(rows.map(toEntry));
  });

  router.post('/', (req, res) => {
    const body = req.body ?? {};
    const wine = String(body.wine ?? '').trim();
    if (!wine) {
      res.status(400).json({ error: 'Vinnavn kreves.' });
      return;
    }
    const wineId = body.wineId == null ? null : Number(body.wineId);
    const result = db
      .prepare(
        `INSERT INTO journal_entries (user_id, wine_id, wine, date, rating, pairing, notes, occasion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user!.id,
        wineId,
        wine,
        String(body.date ?? new Date().toLocaleDateString('nb-NO')),
        Number(body.rating) || 0,
        String(body.pairing ?? ''),
        String(body.notes ?? ''),
        String(body.occasion ?? ''),
      );
    const row = db
      .prepare('SELECT * FROM journal_entries WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as JournalRow;
    res.status(201).json(toEntry(row));
  });

  return router;
}
