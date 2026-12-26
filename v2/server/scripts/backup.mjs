// Runs inside the container as a long-lived service: takes a consistent SQLite
// backup every 24 hours and deletes snapshots older than BACKUP_KEEP_DAYS.
import { backup, DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

const source = process.env.DB_PATH || '/data/wine.db';
const dir = process.env.BACKUP_DIR || '/backup';
const keepDays = Number(process.env.BACKUP_KEEP_DAYS || 14);
const intervalHours = Number(process.env.BACKUP_INTERVAL_HOURS || 24);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

async function snapshot() {
  if (!existsSync(source)) throw new Error(`Database not found: ${source}`);
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(source);
  const target = join(dir, `wine-${stamp()}.db`);
  try {
    await backup(db, target);
    console.log(`Backup written: ${target}`);
  } finally {
    db.close();
  }
  const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000;
  for (const name of readdirSync(dir)) {
    if (!name.startsWith('wine-') || !name.endsWith('.db')) continue;
    const file = join(dir, name);
    try {
      if (statSync(file).mtimeMs < cutoff) unlinkSync(file);
    } catch {
      // Ignore files that disappear between listing and stat.
    }
  }
}

async function waitHours(hours) {
  // setTimeout overflows above ~24.8 days, so wait in one-hour steps.
  let remaining = hours * 60 * 60 * 1000;
  while (remaining > 0) {
    const step = Math.min(remaining, 60 * 60 * 1000);
    await sleep(step);
    remaining -= step;
  }
}

async function main() {
  for (;;) {
    try {
      await snapshot();
      break;
    } catch (err) {
      console.error('Backup waiting for database:', err.message);
      await sleep(5000);
    }
  }
  for (;;) {
    await waitHours(intervalHours);
    try {
      await snapshot();
    } catch (err) {
      console.error('Backup failed:', err);
    }
  }
}

void main();
