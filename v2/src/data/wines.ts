import type {
  BottleShape,
  CapsuleColor,
  GlassColor,
  JournalEntry,
  Settings,
  Wine,
  WineType,
} from '../types';

export const SHAPES: BottleShape[] = ['Bordeaux', 'Burgund', 'Champagne', 'Alsace'];
export const GLASSES: GlassColor[] = ['Mørk grønn', 'Grønn', 'Klar', 'Rosé'];
export const CAPSULES: CapsuleColor[] = ['Burgunder', 'Sort', 'Sølv', 'Gull', 'Roségull'];

export const WINE_TYPES: WineType[] = [
  'Rød',
  'Hvit',
  'Rosé',
  'Musserende',
  'Champagne',
  'Dessert',
];

export const TYPE_TINT: Record<WineType, string> = {
  Rød: '#dcc2aa',
  Hvit: '#d0d9c9',
  Rosé: '#ecd2cd',
  Musserende: '#e4d7bb',
  Champagne: '#e7d5b4',
  Dessert: '#e7cba1',
};

export const BOTTLE_DEFAULTS: Record<
  WineType,
  { shape: BottleShape; glass: GlassColor; capsule: CapsuleColor }
> = {
  Rød: { shape: 'Bordeaux', glass: 'Mørk grønn', capsule: 'Burgunder' },
  Hvit: { shape: 'Alsace', glass: 'Grønn', capsule: 'Sølv' },
  Rosé: { shape: 'Burgund', glass: 'Rosé', capsule: 'Roségull' },
  Musserende: { shape: 'Champagne', glass: 'Mørk grønn', capsule: 'Sølv' },
  Champagne: { shape: 'Champagne', glass: 'Mørk grønn', capsule: 'Gull' },
  Dessert: { shape: 'Alsace', glass: 'Klar', capsule: 'Gull' },
};

export const SHAPE_PATH: Record<BottleShape, string> = {
  Bordeaux:
    'M33 10h14v48c0 24 18 20 18 46v98q0 7-6 7H21q-6 0-6-7v-98c0-26 18-22 18-46Z',
  Burgund: 'M30 10h20v42c0 20 20 22 20 50v100q0 7-7 7H17q-7 0-7-7V102c0-28 20-30 20-50Z',
  Champagne:
    'M31 10h18v40c0 18 17 20 17 46v112q0 7-6 7H20q-6 0-6-7V96c0-26 17-28 17-46Z',
  Alsace: 'M35 10h10v62c0 18 13 22 13 43v87q0 7-6 7H28q-6 0-6-7v-87c0-21 13-25 13-43Z',
};

const profiles = [
  {
    drinkFrom: 2022,
    drinkUntil: 2038,
    alcohol: 14.5,
    body: 5,
    acidity: 4,
    tannin: 5,
    sweetness: 1,
    rating: 94,
    notes: 'Tjære, rose og kirsebær. Fortsatt ung, men åpner seg etter en time i karaffel.',
  },
  {
    drinkFrom: 2024,
    drinkUntil: 2030,
    alcohol: 12.5,
    body: 2,
    acidity: 5,
    tannin: 1,
    sweetness: 1,
    rating: 92,
    notes: 'Mineraler og sitrus. Passer til skjell og fisk med smørsaus.',
  },
  {
    drinkFrom: 2021,
    drinkUntil: 2031,
    alcohol: 14,
    body: 4,
    acidity: 4,
    tannin: 4,
    sweetness: 1,
    rating: 91,
    notes: 'Røde bær, vanilje og lær fra eik og modning.',
  },
  {
    drinkFrom: 2022,
    drinkUntil: 2030,
    alcohol: 12,
    body: 2,
    acidity: 5,
    tannin: 1,
    sweetness: 1,
    rating: 93,
    notes: 'Fine bobler, eple og brioche. En klassisk aperitiff.',
  },
  {
    drinkFrom: 2025,
    drinkUntil: 2040,
    alcohol: 14.5,
    body: 5,
    acidity: 4,
    tannin: 5,
    sweetness: 1,
    rating: 96,
    notes: 'Kirsebær, krydder og lær. Fortsatt ung – bør lagres.',
  },
  {
    drinkFrom: 2024,
    drinkUntil: 2032,
    alcohol: 10.5,
    body: 2,
    acidity: 5,
    tannin: 1,
    sweetness: 3,
    rating: 90,
    notes: 'Frisk, floral og litt søt. Passer til krydret fisk.',
  },
];

type WSeed = [
  name: string,
  producer: string,
  year: number,
  region: string,
  country: string,
  type: WineType,
  qty: number,
  price: number,
  slot: string,
  status: string,
  food: string,
  tint: string,
  foil: string,
  grape: string,
];

const seeds: WSeed[] = [
  ['Barolo Riserva', 'Casa Aurea', 2016, 'Piemonte', 'Italia', 'Rød', 3, 749, 'B4', 'På topp', 'Lam', '#dcc2aa', '#692b2b', 'Nebbiolo'],
  ['Chablis Premier Cru', 'Domaine Lune', 2022, 'Burgund', 'Frankrike', 'Hvit', 4, 389, 'A2', 'Drikk nå', 'Fisk', '#d0d9c9', '#bda15d', 'Chardonnay'],
  ['Rioja Reserva', 'Viña Solana', 2018, 'Rioja', 'Spania', 'Rød', 2, 329, 'C3', 'Drikk snart', 'Biff', '#e3c5b9', '#292730', 'Tempranillo'],
  ['Brut Réserve', 'Maison Ciel', 2019, 'Champagne', 'Frankrike', 'Musserende', 5, 529, 'A1', 'Drikk nå', 'Fisk', '#e4d7bb', '#d0a959', 'Pinot Noir'],
  ['Brunello', 'Villa Oliva', 2020, 'Toscana', 'Italia', 'Rød', 6, 579, 'D1', 'Vent', 'Lam', '#c9c5b8', '#593c45', 'Sangiovese'],
  ['Riesling', 'Hofgarten', 2023, 'Mosel', 'Tyskland', 'Hvit', 4, 239, 'A4', 'Drikk snart', 'Fisk', '#d0d8dc', '#455d50', 'Riesling'],
];

export function createDemoWines(): Wine[] {
  return seeds.map((s, i) => {
    const [name, producer, year, region, country, type, qty, price, slot, status, food, tint, foil, grape] = s;
    return {
      id: i,
      name,
      producer,
      year,
      region,
      country,
      grape,
      type,
      qty,
      price,
      slot,
      status,
      food,
      tint,
      foil,
      ...profiles[i],
    };
  });
}

export const INITIAL_FAVORITES = [0, 3];

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 1,
    date: '03.12.2026',
    wineId: 2,
    wine: 'Rioja Reserva 2018',
    rating: 90,
    pairing: 'Entrecôte',
    notes: 'Røde bær og vanilje fra eik.',
    occasion: 'Middag med venner',
  },
  {
    id: 2,
    date: '12.12.2026',
    wineId: 1,
    wine: 'Chablis Premier Cru 2022',
    rating: 91,
    pairing: 'Kveite i smørsaus',
    notes: 'Mineraler, sitrus og lett salt finish.',
    occasion: 'Fredagsmiddag',
  },
  {
    id: 3,
    date: '21.12.2026',
    wineId: 0,
    wine: 'Barolo Riserva 2016',
    rating: 93,
    pairing: 'Lammeskank',
    notes: 'Tjære og kirsebær, åpnet seg etter en time.',
    occasion: 'Familieselskap',
  },
];

export const DEFAULT_SETTINGS: Settings = {
  theme: 'auto',
  language: 'nb',
  notifyDrink: true,
  notifySoon: true,
  autoBottle: true,
  compact: false,
};
