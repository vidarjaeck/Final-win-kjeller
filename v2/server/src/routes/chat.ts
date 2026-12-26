import { Router } from 'express';
import type { Db } from '../db.js';

interface ChatRow {
  id: number;
  role: 'user' | 'ai';
  text: string;
  ids_json: string | null;
}

function toMessage(row: ChatRow) {
  let ids: number[] | undefined;
  if (row.ids_json) {
    try {
      const parsed: unknown = JSON.parse(row.ids_json);
      if (Array.isArray(parsed)) ids = parsed.map(Number);
    } catch {
      ids = undefined;
    }
  }
  return { id: row.id, role: row.role, text: row.text, ids };
}

export function chatRoutes(db: Db): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const rows = db
      .prepare('SELECT * FROM chat_messages WHERE user_id = ? ORDER BY id ASC')
      .all(req.user!.id) as unknown as ChatRow[];
    res.json(rows.map(toMessage));
  });

  router.post('/', (req, res) => {
    const body = req.body ?? {};
    const role = body.role === 'ai' ? 'ai' : 'user';
    const text = String(body.text ?? '').trim();
    if (!text) {
      res.status(400).json({ error: 'Meldingen er tom.' });
      return;
    }
    const ids = Array.isArray(body.ids) ? JSON.stringify(body.ids.map(Number)) : null;
    const result = db
      .prepare('INSERT INTO chat_messages (user_id, role, text, ids_json) VALUES (?, ?, ?, ?)')
      .run(req.user!.id, role, text, ids);
    const row = db
      .prepare('SELECT * FROM chat_messages WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as ChatRow;
    res.status(201).json(toMessage(row));
  });

  router.delete('/', (req, res) => {
    db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user!.id);
    res.status(204).end();
  });

  return router;
}
