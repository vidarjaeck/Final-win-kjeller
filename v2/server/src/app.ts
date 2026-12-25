import express, { type Express } from 'express';
import type { Db } from './db';
import { requireUser } from './auth';
import { authRoutes } from './routes/auth';
import { wineRoutes } from './routes/wines';
import { journalRoutes } from './routes/journal';
import { chatRoutes } from './routes/chat';
import { settingsRoutes } from './routes/settings';
import { demoRoutes } from './routes/demo';
import { rackRoutes } from './routes/rack';

export interface AppOptions {
  isProduction?: boolean;
}

export function createApp(db: Db, options: AppOptions = {}): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/auth', authRoutes(db, !!options.isProduction));

  const guard = requireUser(db);
  app.use('/api/wines', guard, wineRoutes(db));
  app.use('/api/journal', guard, journalRoutes(db));
  app.use('/api/chat', guard, chatRoutes(db));
  app.use('/api/settings', guard, settingsRoutes(db));
  app.use('/api/demo', guard, demoRoutes(db));
  app.use('/api/rack', guard, rackRoutes(db));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ikke funnet.' });
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    if (res.headersSent) return;
    res.status(500).json({ error: 'Intern serverfeil.' });
  });

  return app;
}
