import { Router, type Request, type Response } from 'express';
import type { Db } from '../db.js';

interface WineRow {
  id: number;
  user_id: number;
  name: string;
  producer: string;
  year: number;
  region: string;
  country: string;
  grape: string;
  type: string;
  qty: number;
  price: number;
  slot: string;
  status: string;
  food: string;
  tint: string;
  foil: string;
  style_json: string | null;
  photo: string | null;
  drink_from: number | null;
  drink_until: number | null;
  alcohol: number | null;
  body: number | null;
  acidity: number | null;
  tannin: number | null;
  sweetness: number | null;
  rating: number;
  notes: string;
  favourite: number;
}

const COLUMNS: Record<string, string> = {
  name: 'name',
  producer: 'producer',
  year: 'year',
  region: 'region',
  country: 'country',
  grape: 'grape',
  type: 'type',
  qty: 'qty',
  price: 'price',
  slot: 'slot',
  status: 'status',
  food: 'food',
  tint: 'tint',
  foil: 'foil',
  style: 'style_json',
  photo: 'photo',
  drinkFrom: 'drink_from',
  drinkUntil: 'drink_until',
  alcohol: 'alcohol',
  body: 'body',
  acidity: 'acidity',
  tannin: 'tannin',
  sweetness: 'sweetness',
  rating: 'rating',
  notes: 'notes',
  favourite: 'favourite',
};

const STRING_KEYS = [
  'name',
  'producer',
  'region',
  'country',
  'grape',
  'type',
  'slot',
  'status',
  'food',
  'tint',
  'foil',
  'notes',
];

function parseStyle(value: string | null): unknown {
  if (!value) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function toWine(row: WineRow) {
  return {
    id: row.id,
    name: row.name,
    producer: row.producer,
    year: row.year,
    region: row.region,
    country: row.country,
    grape: row.grape,
    type: row.type,
    qty: row.qty,
    price: row.price,
    slot: row.slot,
    status: row.status,
    food: row.food,
    tint: row.tint,
    foil: row.foil,
    style: parseStyle(row.style_json),
    photo: row.photo ?? undefined,
    drinkFrom: row.drink_from ?? undefined,
    drinkUntil: row.drink_until ?? undefined,
    alcohol: row.alcohol ?? undefined,
    body: row.body ?? undefined,
    acidity: row.acidity ?? undefined,
    tannin: row.tannin ?? undefined,
    sweetness: row.sweetness ?? undefined,
    rating: row.rating,
    notes: row.notes,
    favourite: !!row.favourite,
  };
}

export function wineRoutes(db: Db): Router {
  const router = Router();

  const listForUser = (userId: number) =>
    db
      .prepare('SELECT * FROM wines WHERE user_id = ? ORDER BY id DESC')
      .all(userId) as unknown as WineRow[];

  router.get('/', (req, res) => {
    res.json(listForUser(req.user!.id).map(toWine));
  });

  router.post('/', (req, res) => {
    const body = req.body ?? {};
    const name = String(body.name ?? '').trim();
    if (!name) {
      res.status(400).json({ error: 'Vinnavn kreves.' });
      return;
    }
    const year = parseInt(body.year, 10) || new Date().getFullYear();
    const qty = Math.max(1, parseInt(body.qty, 10) || 1);
    const price = Math.max(0, parseInt(body.price, 10) || 0);
    const style = body.style && typeof body.style === 'object' ? JSON.stringify(body.style) : null;

    const result = db
      .prepare(
        `INSERT INTO wines
          (user_id, name, producer, year, region, country, grape, type, qty, price, slot,
           status, food, tint, foil, style_json, photo, drink_from, drink_until, alcohol,
           body, acidity, tannin, sweetness, rating, notes, favourite)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        req.user!.id,
        name,
        String(body.producer ?? '').trim(),
        year,
        String(body.region ?? '').trim(),
        String(body.country ?? '').trim(),
        String(body.grape ?? '').trim(),
        String(body.type ?? 'Rød'),
        qty,
        price,
        String(body.slot ?? '')
          .trim()
          .toUpperCase()
          .slice(0, 4),
        String(body.status ?? 'Klar'),
        String(body.food ?? ''),
        String(body.tint ?? '#dcc2aa'),
        String(body.foil ?? '#692b2b'),
        style,
        body.photo == null ? null : String(body.photo),
        body.drinkFrom == null ? null : Number(body.drinkFrom),
        body.drinkUntil == null ? null : Number(body.drinkUntil),
        body.alcohol == null ? null : Number(body.alcohol),
        body.body == null ? null : Number(body.body),
        body.acidity == null ? null : Number(body.acidity),
        body.tannin == null ? null : Number(body.tannin),
        body.sweetness == null ? null : Number(body.sweetness),
        Number(body.rating) || 0,
        String(body.notes ?? ''),
        body.favourite ? 1 : 0,
      );
    const row = db
      .prepare('SELECT * FROM wines WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as WineRow;
    res.status(201).json(toWine(row));
  });

  const update = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT * FROM wines WHERE id = ? AND user_id = ?').get(id, req.user!.id) as
      | WineRow
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'Vinen finnes ikke.' });
      return;
    }
    const body = req.body ?? {};
    const sets: string[] = [];
    const vals: (string | number | null)[] = [];
    for (const [key, col] of Object.entries(COLUMNS)) {
      if (body[key] === undefined) continue;
      let value: string | number | null;
      const raw = body[key];
      if (key === 'style') value = raw && typeof raw === 'object' ? JSON.stringify(raw) : null;
      else if (key === 'favourite') value = raw ? 1 : 0;
      else if (key === 'photo') value = raw == null ? null : String(raw);
      else if (STRING_KEYS.includes(key)) value = raw == null ? '' : String(raw);
      else {
        value = raw == null ? null : Number(raw);
        if (typeof value === 'number' && Number.isNaN(value)) value = 0;
      }
      sets.push(`${col} = ?`);
      vals.push(value);
    }
    if (!sets.length) {
      res.json(toWine(row));
      return;
    }
    sets.push("updated_at = datetime('now')");
    vals.push(id, req.user!.id);
    db.prepare(`UPDATE wines SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`).run(...vals);
    const updated = db.prepare('SELECT * FROM wines WHERE id = ?').get(id) as unknown as WineRow;
    res.json(toWine(updated));
  };

  router.patch('/:id', update);
  router.put('/:id', update);

  router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);
    const result = db.prepare('DELETE FROM wines WHERE id = ? AND user_id = ?').run(id, req.user!.id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Vinen finnes ikke.' });
      return;
    }
    res.status(204).end();
  });

  router.post('/:id/open', (req, res) => {
    const id = Number(req.params.id);
    const userId = req.user!.id;
    const wine = db.prepare('SELECT * FROM wines WHERE id = ? AND user_id = ?').get(id, userId) as
      | WineRow
      | undefined;
    if (!wine) {
      res.status(404).json({ error: 'Vinen finnes ikke.' });
      return;
    }
    if (wine.qty <= 0) {
      res.status(409).json({ error: 'Vinen er utsolgt.' });
      return;
    }
    const date = new Date().toLocaleDateString('nb-NO');
    const label = `${wine.name} ${wine.year}`;
    db.exec('BEGIN');
    try {
      db.prepare("UPDATE wines SET qty = qty - 1, updated_at = datetime('now') WHERE id = ?").run(id);
      const result = db
        .prepare(
          `INSERT INTO journal_entries (user_id, wine_id, wine, date, rating, pairing, notes, occasion)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(userId, wine.id, label, date, wine.rating || 0, wine.food || '', 'Åpnet en flaske.', '');
      db.exec('COMMIT');
      const updated = db.prepare('SELECT * FROM wines WHERE id = ?').get(id) as unknown as WineRow;
      res.json({
        wine: toWine(updated),
        journalEntry: {
          id: Number(result.lastInsertRowid),
          date,
          wineId: wine.id,
          wine: label,
          rating: wine.rating || 0,
          pairing: wine.food || '',
          notes: 'Åpnet en flaske.',
          occasion: '',
        },
      });
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  return router;
}
