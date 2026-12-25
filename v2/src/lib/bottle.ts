import { BOTTLE_DEFAULTS, SHAPE_PATH } from '../data/wines';
import type { BottleSelection, BottleStyle, CapsuleColor, GlassColor, WineType } from '../types';

const GLASS_FILL: Record<GlassColor, string> = {
  'Mørk grønn': '#20261a',
  Grønn: '#5f6e2d',
  Klar: '#8ca0a4',
  Rosé: '#b77f91',
};

const WINE_FILL: Record<WineType, string> = {
  Rød: '#6d1f2d',
  Hvit: '#d7c470',
  Rosé: '#c96f8c',
  Musserende: '#d9b866',
  Champagne: '#d4b155',
  Dessert: '#b77a43',
};

const FOIL: Record<CapsuleColor, string> = {
  Burgunder: '#692b2b',
  Sort: '#292730',
  Sølv: '#9ea3ab',
  Gull: '#d0a959',
  Roségull: '#bb7b85',
};

export function defaultSelection(type: WineType): Required<BottleSelection> {
  return BOTTLE_DEFAULTS[type];
}

export function resolveBottle(type: WineType, selection: BottleSelection = {}): BottleStyle {
  const base = defaultSelection(type);
  const shape = selection.shape ?? base.shape;
  const glass = selection.glass ?? base.glass;
  const capsule = selection.capsule ?? base.capsule;
  return {
    shape,
    glass,
    capsule,
    glassFill: GLASS_FILL[glass],
    wineFill: WINE_FILL[type],
    foil: FOIL[capsule],
    path: SHAPE_PATH[shape],
  };
}
