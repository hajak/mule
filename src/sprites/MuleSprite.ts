import { createSprite } from './SpriteRenderer';
import { Resource } from '../config/ResourceTypes';
import { RESOURCE_COLORS } from '../config/C64Palette';

const MULE_SPRITE = [
  '................',
  '..OO............',
  '.O11O...........',
  '.O111OOOOOOO....',
  '.O11111111111O..',
  '..O1111111111O..',
  '..O1111111111O..',
  '..O1111111111O..',
  '...O11111111O...',
  '...O1..1..1.O...',
  '...O1..1..1.O...',
  '..O1...1..1..O..',
  '..OO...OO.OO.O..',
  '................',
  '................',
  '................',
];

const EQUIPMENT_MARKER: Record<Resource, string> = {
  food: 'F',
  energy: 'E',
  smithore: 'S',
  crystite: 'C',
};

export function getMuleSprite(equipment: Resource | null, scale: number): HTMLCanvasElement {
  const eqKey = equipment ?? 'none';
  const key = `mule_${eqKey}_${scale}`;
  const bodyColor = equipment ? RESOURCE_COLORS[equipment] : '#BBBBBB';
  const colors: Record<string, string> = {
    '1': bodyColor,
    'O': '#000000',
  };
  return createSprite(key, MULE_SPRITE, colors, scale);
}

export function getMuleEquipmentLabel(equipment: Resource): string {
  return EQUIPMENT_MARKER[equipment];
}
