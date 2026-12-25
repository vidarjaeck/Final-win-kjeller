import type { Wine } from '../types';

export const money = (n: number) => n.toLocaleString('nb-NO') + ' kr';

export const sum = (list: Wine[]) => list.reduce((total, w) => total + w.qty, 0);

/** A wine can be suggested or sorted as ready only when in stock and not marked "Vent". */
export const isReady = (w: Wine) => w.status !== 'Vent' && w.qty > 0;

/** Displayed status: sold-out wines show "Utsolgt" without overwriting their drinking-window status. */
export const displayStatus = (w: Wine) => (w.qty <= 0 ? 'Utsolgt' : w.status);

export const currentYear = () => new Date().getFullYear();

export const starsText = (score: number) => {
  const n = Math.round(score / 20);
  return '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
};

export const formatYear = (w: Wine) => {
  const v = w.drinkFrom ?? w.year;
  return v;
};
