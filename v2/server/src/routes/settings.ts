import { Router } from 'express';
import type { Db } from '../db.js';

export function settingsRoutes(db: Db): Router {
  const router = Router();

  router.get('/', (req, res) => {
    const row = db
      .prepare('SELECT data_json FROM settings WHERE user_id = ?')
      .get(req.user!.id) as { data_json: string } | undefined;
    try {
      res.json(row ? JSON.parse(row.data_json) : {});
    } catch {
      res.json({});
    }
  });

  router.put('/', (req, res) => {
    const data = req.body && typeof req.body === 'object' ? req.body : {};
    const json = JSON.stringify(data);
    db.prepare(
      `INSERT INTO settings (user_id, data_json) VALUES (?, ?)
       ON CONFLICT(user_id) DO UPDATE SET data_json = excluded.data_json`,
    ).run(req.user!.id, json);
    res.json(data);
  });

  return router;
}
