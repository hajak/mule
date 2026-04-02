import { createSprite } from './SpriteRenderer';
import { C64 } from '../config/C64Palette';

// Town buildings rendered as larger sprites for the zoomed town view

const STORE_SPRITE = [
  'OOOOOOOOOOOOOOOO',
  'O11111111111111O',
  'O1OOOO1111OOOO1O',
  'O1OOOO1111OOOO1O',
  'O11111111111111O',
  'O11111OOOO11111O',
  'O11111O..O11111O',
  'OOOOOOOOOOOOOOOO',
];

const PUB_SPRITE = [
  'OOOOOOOOOOOOOOOO',
  'O22222222222222O',
  'O2OOOO2222OOOO2O',
  'O2OOOO2222OOOO2O',
  'O22222222222222O',
  'O22222OOOO22222O',
  'O22222O..O22222O',
  'OOOOOOOOOOOOOOOO',
];

const COLORS = {
  'O': C64.DARK_GREY,
  '1': C64.LIGHT_GREY,
  '2': C64.ORANGE,
  '.': C64.BLACK,
};

export function getStoreSprite(scale: number): HTMLCanvasElement {
  return createSprite(`store_${scale}`, STORE_SPRITE, COLORS, scale);
}

export function getPubSprite(scale: number): HTMLCanvasElement {
  return createSprite(`pub_${scale}`, PUB_SPRITE, COLORS, scale);
}
