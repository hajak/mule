import { createSprite } from './SpriteRenderer';
import { C64 } from '../config/C64Palette';

const CURSOR_SPRITE = [
  'WWWWWWWWWWWWWWWW',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'WWWWWWWWWWWWWWWW',
];

export function getCursorSprite(color: string, scale: number): HTMLCanvasElement {
  const key = `cursor_${color}_${scale}`;
  return createSprite(key, CURSOR_SPRITE, { 'W': color }, scale);
}

const FOOD_ICON = [
  '..OO....',
  '.O11O...',
  'O1111O..',
  'O1111O..',
  '.O11O...',
  '..OO....',
  '..O1O...',
  '..O1O...',
];

const ENERGY_ICON = [
  '...OO...',
  '..OYO...',
  '.OYO....',
  'OYYYO...',
  '...OYO..',
  '..OYO...',
  '.OYO....',
  '..O.....',
];

const SMITHORE_ICON = [
  '........',
  '..OOOO..',
  '.OBBBO..',
  'OBBBBO..',
  'OBBBBBO.',
  '.OBBBBO.',
  '..OOOO..',
  '........',
];

const CRYSTITE_ICON = [
  '...OO...',
  '..OCCO..',
  '.OCCCO..',
  'OCCCCO..',
  'OCCCCCO.',
  '.OCCCCO.',
  '..OOOO..',
  '........',
];

const ICON_DATA = {
  food: FOOD_ICON,
  energy: ENERGY_ICON,
  smithore: SMITHORE_ICON,
  crystite: CRYSTITE_ICON,
};

const ICON_COLORS = {
  food: { 'O': '#000', '1': C64.GREEN },
  energy: { 'O': '#000', 'Y': C64.YELLOW },
  smithore: { 'O': '#000', 'B': C64.ORANGE },
  crystite: { 'O': '#000', 'C': C64.CYAN },
};

export function getResourceIcon(resource: string, scale: number): HTMLCanvasElement {
  const key = `icon_${resource}_${scale}`;
  const data = ICON_DATA[resource as keyof typeof ICON_DATA];
  const colors = ICON_COLORS[resource as keyof typeof ICON_COLORS];
  return createSprite(key, data, colors, scale);
}
