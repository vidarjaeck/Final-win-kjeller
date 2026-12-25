export type WineType = 'Rød' | 'Hvit' | 'Rosé' | 'Musserende' | 'Champagne' | 'Dessert';

export type BottleShape = 'Bordeaux' | 'Burgund' | 'Champagne' | 'Alsace';
export type GlassColor = 'Mørk grønn' | 'Grønn' | 'Klar' | 'Rosé';
export type CapsuleColor = 'Burgunder' | 'Sort' | 'Sølv' | 'Gull' | 'Roségull';

export type ThemeMode = 'auto' | 'light' | 'dark';
export type Page = 'home' | 'cellar' | 'add' | 'ai' | 'more';
export type MoreTab = 'stats' | 'rack' | 'journal' | 'favorites' | 'settings';
export type DetailView = 'bottle' | 'label';

export interface BottleStyle {
  shape: BottleShape;
  glass: GlassColor;
  capsule: CapsuleColor;
  glassFill: string;
  wineFill: string;
  foil: string;
  path: string;
}

export interface BottleSelection {
  shape?: BottleShape;
  glass?: GlassColor;
  capsule?: CapsuleColor;
}

export interface Wine {
  id: number;
  name: string;
  producer: string;
  year: number;
  region: string;
  country: string;
  grape: string;
  type: WineType;
  qty: number;
  price: number;
  slot: string;
  status: string;
  food: string;
  tint: string;
  foil: string;
  style?: BottleStyle;
  photo?: string;
  drinkFrom?: number;
  drinkUntil?: number;
  alcohol?: number;
  body?: number;
  acidity?: number;
  tannin?: number;
  sweetness?: number;
  rating: number;
  notes?: string;
  favourite?: boolean;
}

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
}

export interface Rack {
  name: string;
  rows: number;
  cols: number;
}

export interface JournalEntry {
  id: number;
  date: string;
  wineId?: number;
  wine: string;
  rating: number;
  pairing: string;
  notes: string;
  occasion: string;
}

export interface Settings {
  theme: ThemeMode;
  language: 'nb' | 'en';
  notifyDrink: boolean;
  notifySoon: boolean;
  autoBottle: boolean;
  compact: boolean;
}

export interface AddForm {
  name: string;
  producer: string;
  year: string;
  grape: string;
  qty: string;
  slot: string;
  price: string;
}

export interface JournalForm {
  wineId: string;
  date: string;
  rating: number;
  pairing: string;
  notes: string;
  occasion: string;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  ids?: number[];
}

export interface NewWineInput {
  name: string;
  producer: string;
  year: number;
  grape: string;
  qty: number;
  slot: string;
  price: number;
  type: WineType;
  photo: string;
  style: BottleStyle;
}
