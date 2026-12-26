import { Router } from 'express';
import type { Db } from '../db.js';
import {
  clearSessionCookie,
  createSession,
  getSessionUser,
  hashPassword,
  hashToken,
  readSessionToken,
  setSessionCookie,
  verifyPassword,
  type UserRow,
} from '../auth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function authRoutes(db: Db, isProduction: boolean): Router {
  const router = Router();

  router.post('/signup', (req, res) => {
    const email = String(req.body?.email ?? '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password ?? '');
    const displayName =
      String(req.body?.displayName ?? '').trim().slice(0, 60) || email.split('@')[0];

    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Ugyldig e-postadresse.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Passordet må ha minst 8 tegn.' });
      return;
    }
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      res.status(409).json({ error: 'E-postadressen er allerede registrert.' });
      return;
    }

    const result = db
      .prepare('INSERT INTO users (email, display_name, password_hash) VALUES (?, ?, ?)')
      .run(email, displayName, hashPassword(password));
    const id = Number(result.lastInsertRowid);
    db.prepare('INSERT INTO settings (user_id, data_json) VALUES (?, ?)').run(id, '{}');
    const token = createSession(db, id);
    setSessionCookie(res, token, isProduction);
    res.status(201).json({ id, email, displayName });
  });

  router.post('/login', (req, res) => {
    const email = String(req.body?.email ?? '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password ?? '');
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      | UserRow
      | undefined;
    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ error: 'Feil e-post eller passord.' });
      return;
    }
    const token = createSession(db, user.id);
    setSessionCookie(res, token, isProduction);
    res.json({ id: user.id, email: user.email, displayName: user.display_name });
  });

  router.post('/logout', (req, res) => {
    const token = readSessionToken(req);
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    }
    clearSessionCookie(res, isProduction);
    res.status(204).end();
  });

  router.get('/me', (req, res) => {
    const user = getSessionUser(db, req);
    if (!user) {
      res.status(401).json({ error: 'Ikke innlogget.' });
      return;
    }
    res.json(user);
  });

  return router;
}
