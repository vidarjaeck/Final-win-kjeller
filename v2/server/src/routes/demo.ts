import { Router } from 'express';
import type { Db } from '../db.js';

// Same demo content as the showroom, used to try the app with an empty account.
const DEMO_WINES = [
  ['Barolo Riserva', 'Casa Aurea', 2016, 'Piemonte', 'Italia', 'Nebbiolo', 'Rød', 3, 749, 'B4', 'På topp', 'Lam', '#dcc2aa', '#692b2b', 2022, 2038, 14.5, 5, 4, 5, 1, 94, 'Tjære, rose og kirsebær. Fortsatt ung, men åpner seg etter en time i karaffel.', true],
  ['Chablis Premier Cru', 'Domaine Lune', 2022, 'Burgund', 'Frankrike', 'Chardonnay', 'Hvit', 4, 389, 'A2', 'Drikk nå', 'Fisk', '#d0d9c9', '#bda15d', 2024, 2030, 12.5, 2, 5, 1, 1, 92, 'Mineraler og sitrus. Passer til skjell og fisk med smørsaus.', false],
  ['Rioja Reserva', 'Viña Solana', 2018, 'Rioja', 'Spania', 'Tempranillo', 'Rød', 2, 329, 'C3', 'Drikk snart', 'Biff', '#e3c5b9', '#292730', 2021, 2031, 14, 4, 4, 4, 1, 91, 'Røde bær, vanilje og lær fra eik og modning.', false],
  ['Brut Réserve', 'Maison Ciel', 2019, 'Champagne', 'Frankrike', 'Pinot Noir', 'Musserende', 5, 529, 'A1', 'Drikk nå', 'Fisk', '#e4d7bb', '#d0a959', 2022, 2030, 12, 2, 5, 1, 1, 93, 'Fine bobler, eple og brioche. En klassisk aperitiff.', true],
  ['Brunello', 'Villa Oliva', 2020, 'Toscana', 'Italia', 'Sangiovese', 'Rød', 6, 579, 'D1', 'Vent', 'Lam', '#c9c5b8', '#593c45', 2025, 2040, 14.5, 5, 4, 5, 1, 96, 'Kirsebær, krydder og lær. Fortsatt ung – bør lagres.', false],
  ['Riesling', 'Hofgarten', 2023, 'Mosel', 'Tyskland', 'Riesling', 'Hvit', 4, 239, 'A4', 'Drikk snart', 'Fisk', '#d0d8dc', '#455d50', 2024, 2032, 10.5, 2, 5, 1, 3, 90, 'Frisk, floral og litt søt. Passer til krydret fisk.', false],
] as const;

const DEMO_JOURNAL = [
  ['03.12.2026', 2, 'Rioja Reserva 2018', 90, 'Entrecôte', 'Røde bær og vanilje fra eik.', 'Middag med venner'],
  ['12.12.2026', 1, 'Chablis Premier Cru 2022', 91, 'Kveite i smørsaus', 'Mineraler, sitrus og lett salt finish.', 'Fredagsmiddag'],
  ['21.12.2026', 0, 'Barolo Riserva 2016', 93, 'Lammeskank', 'Tjære og kirsebær, åpnet seg etter en time.', 'Familieselskap'],
] as const;

export function demoRoutes(db: Db): Router {
  const router = Router();

  router.post('/seed', (req, res) => {
    const userId = req.user!.id;
    const existing = db
      .prepare('SELECT COUNT(*) AS n FROM wines WHERE user_id = ?')
      .get(userId) as { n: number };
    if (existing.n > 0) {
      res.status(409).json({ error: 'Kjelleren har allerede viner.' });
      return;
    }

    db.exec('BEGIN');
    try {
      // Insert in reverse order so the first demo wine gets the highest id (newest first in the list).
      const ids = new Map<number, number>();
      for (let i = DEMO_WINES.length - 1; i >= 0; i -= 1) {
        const w = DEMO_WINES[i];
        const result = db
          .prepare(
            `INSERT INTO wines
              (user_id, name, producer, year, region, country, grape, type, qty, price, slot,
               status, food, tint, foil, drink_from, drink_until, alcohol, body, acidity,
               tannin, sweetness, rating, notes, favourite)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            userId,
            w[0],
            w[1],
            w[2],
            w[3],
            w[4],
            w[5],
            w[6],
            w[7],
            w[8],
            w[9],
            w[10],
            w[11],
            w[12],
            w[13],
            w[14],
            w[15],
            w[16],
            w[17],
            w[18],
            w[19],
            w[20],
            w[21],
            w[22],
            w[23] ? 1 : 0,
          );
        ids.set(i, Number(result.lastInsertRowid));
      }
      for (const entry of DEMO_JOURNAL) {
        db.prepare(
          `INSERT INTO journal_entries (user_id, wine_id, wine, date, rating, pairing, notes, occasion)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          userId,
          ids.get(entry[1]) ?? null,
          entry[2],
          entry[0],
          entry[3],
          entry[4],
          entry[5],
          entry[6],
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    res.status(201).json({ ok: true });
  });

  return router;
}
