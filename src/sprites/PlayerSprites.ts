import { createSprite } from './SpriteRenderer';

// Generic settler sprite - colored by player color
const SETTLER_SPRITE = [
  '......OO........',
  '.....O11O.......',
  '.....O11O.......',
  '....O1111O......',
  '....O1111O......',
  '.....OOOO.......',
  '....O1111O......',
  '...O111111O.....',
  '...O111111O.....',
  '...O111111O.....',
  '....O1111O......',
  '....O1..1O......',
  '...O1....1O.....',
  '...O1....1O.....',
  '...OO....OO.....',
  '................',
];

const SETTLER_WALK = [
  '......OO........',
  '.....O11O.......',
  '.....O11O.......',
  '....O1111O......',
  '....O1111O......',
  '.....OOOO.......',
  '....O1111O......',
  '...O111111O.....',
  '...O111111O.....',
  '...O111111O.....',
  '....O1111O......',
  '....O1..1O......',
  '...O1...O1O.....',
  '..O1.....1O.....',
  '..OO.....OO.....',
  '................',
];

export function getSettlerSprite(playerColor: string, scale: number, frame: number = 0): HTMLCanvasElement {
  const data = frame === 0 ? SETTLER_SPRITE : SETTLER_WALK;
  const key = `settler_${playerColor}_${scale}_${frame}`;
  const colors: Record<string, string> = {
    '1': playerColor,
    'O': '#000000',
  };
  return createSprite(key, data, colors, scale);
}
