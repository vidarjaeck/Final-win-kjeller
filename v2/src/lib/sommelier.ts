import { isReady } from './format';
import type { Wine } from '../types';

export interface SommelierReply {
  text: string;
  ids: number[];
}

/** Local, rule-based demo sommelier. No external AI is called. */
export function sommelierReply(text: string, wines: Wine[]): SommelierReply {
  const t = text.toLowerCase();
  const stock = wines.filter((w) => w.qty > 0);
  const ready = stock.filter(isReady);
  const byRating = (list: Wine[]) => [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));

  let pool: Wine[] = [];
  let why = '';

  const foodMap: Record<string, string> = {
    lam: 'Lam',
    biff: 'Biff',
    okse: 'Biff',
    fisk: 'Fisk',
    skalldyr: 'Fisk',
    kalkun: 'Fisk',
    kylling: 'Fisk',
  };
  for (const key in foodMap) {
    if (t.includes(key)) {
      const m = stock.filter((w) => w.food === foodMap[key] && isReady(w));
      if (m.length) {
        pool = pool.concat(byRating(m));
        why = ' til ' + foodMap[key].toLowerCase();
        break;
      }
    }
  }
  if (!pool.length && /(hvit|chardonnay|riesling|mineral)/.test(t)) {
    pool = byRating(stock.filter((w) => w.type === 'Hvit' && isReady(w)));
    why = ' av hvittype';
  }
  if (!pool.length && /(rød|nebbiolo|sangiovese|tempranillo|kraftig)/.test(t)) {
    pool = byRating(stock.filter((w) => w.type === 'Rød' && isReady(w)));
    why = ' av rødtype';
  }
  if (!pool.length && /(bobl|musser|champagne|aperitiff|feiring)/.test(t)) {
    pool = byRating(stock.filter((w) => w.type === 'Musserende' && isReady(w)));
    why = ' med bobler';
  }
  if (!pool.length && /(drikkeklar|i kveld|åpne|klar nå|drikk nå)/.test(t)) {
    pool = byRating(ready);
    why = ' blant det som er klart nå';
  }
  if (!pool.length) {
    pool = ready.length ? byRating(ready) : byRating(stock);
    why = why || ' fra kjelleren';
  }
  if (/(billig|budsjett|under 300)/.test(t)) {
    const cheap = pool.filter((w) => w.price < 300);
    if (cheap.length) {
      pool = cheap;
      why = ' under 300 kr';
    } else {
      const cheapAll = stock.filter((w) => w.price < 300 && isReady(w));
      if (cheapAll.length) {
        pool = byRating(cheapAll);
        why = ' under 300 kr';
      }
    }
  }
  const seen = new Set<number>();
  const picks: Wine[] = [];
  for (const w of pool) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      picks.push(w);
    }
    if (picks.length >= 2) break;
  }
  if (!picks.length) {
    return { text: 'Kjelleren ser tom ut akkurat nå. Legg til en vin under «Legg til» først.', ids: [] };
  }
  const lines = picks.map(
    (w) => `• ${w.producer} ${w.name} ${w.year} – ${w.region}, hylle ${w.slot}, ${w.qty} flasker, ${w.rating || '–'}/100`,
  );
  return { text: `Her er mitt forslag${why}:\n${lines.join('\n')}`, ids: picks.map((w) => w.id) };
}
