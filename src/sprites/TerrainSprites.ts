import { Terrain } from '../config/TerrainTypes';
import { C64 } from '../config/C64Palette';
import { createSprite } from './SpriteRenderer';

// 16x16 terrain tiles
const RIVER_SPRITE = [
  '................',
  '..bbbbbbbbbbbb..',
  '.bBBBBBBBBBBBBb.',
  'bBBBBbBBBBBBBBBb',
  'bBBBBBBBbBBBBBBb',
  'bBBbBBBBBBBbBBBb',
  'bBBBBBBBBBBBBBBb',
  'bBBBBBbBBBBBBBBb',
  'bBBBBBBBBBbBBBBb',
  'bBBBBBBBBBBBBBBb',
  'bBBbBBBBBBBBbBBb',
  'bBBBBBBbBBBBBBBb',
  'bBBBBBBBBBBBBBBb',
  '.bBBBBBBBBBBBBb.',
  '..bbbbbbbbbbbb..',
  '................',
];

const PLAINS_SPRITE = [
  '................',
  '..gggggggggggg..',
  '.gGGGGGGGGGGGGg.',
  'gGGGGGGGGGGGGGGg',
  'gGGGgGGGGGGGGGGg',
  'gGGGGGGGGGGgGGGg',
  'gGGGGGGGGGGGGGGg',
  'gGGGGGGgGGGGGGGg',
  'gGGGGGGGGGGGGGGg',
  'gGGgGGGGGGGGGGGg',
  'gGGGGGGGGGGGgGGg',
  'gGGGGGGGGGGGGGGg',
  'gGGGGGgGGGGGGGGg',
  '.gGGGGGGGGGGGGg.',
  '..gggggggggggg..',
  '................',
];

const MOUNTAIN1_SPRITE = [
  '................',
  '................',
  '........O.......',
  '.......OOO......',
  '......OOBOO.....',
  '.....OOBBBOO....',
  '....OOBBBBBOO...',
  '...OOBBWBBBBOO..',
  '..OOBBBBBBBBOO..',
  '.OOBBBBBBBBBOO..',
  'gggggggggggggggg',
  'gGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGg',
  '..gggggggggggg..',
  '................',
];

const MOUNTAIN2_SPRITE = [
  '................',
  '.......O...O....',
  '......OOO.OOO...',
  '.....OOBOOOBOO..',
  '....OOBBBOBBBOO.',
  '...OOBBBBBBBBBOO',
  '..OOBWBBBBBWBBOO',
  '.OOBBBBBBBBBBBOO',
  'OOBBBBBBBBBBBOO.',
  'gggggggggggggggg',
  'gGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGg',
  '..gggggggggggg..',
  '................',
];

const MOUNTAIN3_SPRITE = [
  '...O.....O...O..',
  '..OOO...OOO.OOO.',
  '.OOBOO.OOBOOOBOO',
  'OOBBBOOOBBBOBBBOO',
  'OBBBBBBBBBBBBBBOO',
  'OBWBBBBBWBBBBWBOO',
  'OBBBBBBBBBBBBBOO.',
  'gggggggggggggggg.',
  'gGGGGGGGGGGGGGg.',
  'gGGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGGg',
  'gGGGGGGGGGGGGGGg',
  '.gGGGGGGGGGGGGg.',
  '..gggggggggggg..',
  '................',
];

const TOWN_SPRITE = [
  '....OOOOOOOO....',
  '...O11111111O...',
  '..O1111111111O..',
  '..O11OO11OO11O..',
  '..O11OO11OO11O..',
  '..O1111111111O..',
  '..O1111OO1111O..',
  '..O1111OO1111O..',
  '..OOOOOOOOOOOO..',
  '.O222222222222O.',
  '.O222222222222O.',
  '.O22OO2222OO2O.',
  '.O22OO2222OO2O.',
  '.O222222222222O.',
  '.OOOOOOOOOOOOOO.',
  '................',
];

const TERRAIN_COLORS: Record<string, string> = {
  'b': C64.BLUE,
  'B': C64.LIGHT_BLUE,
  'g': C64.BROWN,
  'G': C64.GREEN,
  'O': C64.DARK_GREY,
  'W': C64.WHITE,
  '1': C64.LIGHT_GREY,
  '2': C64.ORANGE,
};

const TERRAIN_DATA: Record<string, string[]> = {
  [Terrain.River]: RIVER_SPRITE,
  [Terrain.Plains]: PLAINS_SPRITE,
  [Terrain.Mountain1]: MOUNTAIN1_SPRITE,
  [Terrain.Mountain2]: MOUNTAIN2_SPRITE,
  [Terrain.Mountain3]: MOUNTAIN3_SPRITE,
  [Terrain.Town]: TOWN_SPRITE,
};

export function getTerrainSprite(terrain: Terrain, scale: number): HTMLCanvasElement {
  const key = `terrain_${terrain}_${scale}`;
  return createSprite(key, TERRAIN_DATA[terrain], TERRAIN_COLORS, scale);
}
