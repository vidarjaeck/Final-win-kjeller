import express from 'express';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { createApp } from './app.js';

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const dbPath = process.env.DB_PATH || resolve(here, '..', 'data', 'wine.db');
const db = openDb(dbPath);
const app = createApp(db, { isProduction: process.env.NODE_ENV === 'production' });

const dist = resolve(here, '..', '..', 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(resolve(dist, 'index.html'));
  });
}

app.listen(port, () => {
  console.log(`Min Vinkjeller API: http://localhost:${port}`);
});
